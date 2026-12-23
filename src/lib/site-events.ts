// site-events.ts — 站点事件客户端（t_6f352767 前端埋点）。
// 契约（events-outage 修复 task_951a6caf621b4d26a58b）: POST /api/_site/events，JSON 体
//   { name, path, props? }——现行 Worker 路由（functions/api/_site/events/index.js，d1-events-fix
//   存储层）要求 name（^[a-z][a-z0-9_]{1,39}$）并把 props 原样落库；旧实现按
//   { type, path, ts, style?, format?, where? } 发送，自该路由收紧起每条请求都被 400
//   "name required" 拒收，叠加下方 fail-silent 即 2026-12-13 起事件断流的根因（证据与复核：
//   docs/shipsite/changes/events-outage-report.md）。
//   name: 'page_view' | 'copy' | 'download' | 'save' | 'signup_prompt'；path: location.pathname；
//   occurred_at 由服务端时钟生成（接口不读客户端 ts，故不再发送）；style / format / where
//   作为短代码折入 props。
//   save / signup_prompt（保存换注册漏斗）: 保存动作与注册提示展示/提交时由保存按钮与提示代码
//   调用 window.siteEvents.track(...) 触发，走同一通道；where 为短代码（如 'tool' / 'gallery' /
//   'saved_shelf'），描述动作发生处，绝不携带访客输入或邮箱。
// 验收红线:
//   - 上报失败完全静默（try/catch + promise catch），永不影响复制/下载主功能；
//   - 零 DOM 写入、零布局/样式改动——只做只读事件委托，不建任何 UI；
//   - page_view 页面加载自举一次；window 旗标去重，双入口加载安全。
// 加载方式无关: 本文件无 import/export——classic script、ES module、bundle 内联
// 任一方式执行即自举；手动入口暴露在 window.siteEvents（track / pageView）。
// Clarity 可选调用类型: window.clarity 由统计组件在生产页注入 clarity.js 后才
// 存在。本文件无 import/export（script 形态），顶层 interface 与全局 Window
// 合并，仅为下方 window.clarity?.(...) 提供类型；构建若不做类型检查则无影响。
interface Window {
  clarity?: (...args: unknown[]) => void;
}

(function () {
  'use strict';

  type EventType = 'page_view' | 'copy' | 'download' | 'save' | 'signup_prompt';
  interface EventBody {
    name: EventType;
    path: string;
    props?: TrackDetail;
  }
  interface TrackDetail {
    style?: string;
    format?: string;
    where?: string;
  }
  interface SiteEventsApi {
    track: (type: EventType, detail?: TrackDetail) => void;
    pageView: () => void;
  }
  type Win = Window & { __tlgSiteEvents?: 1; siteEvents?: SiteEventsApi };

  var ENDPOINT = '/api/_site/events';
  var w = (typeof window !== 'undefined' ? window : null) as Win | null;
  if (!w || typeof document === 'undefined' || typeof fetch !== 'function') return;
  if (w.__tlgSiteEvents) return; // 双入口去重：instrumentation 入口与直接加载只生效一次
  w.__tlgSiteEvents = 1;

  function eventBody(type: EventType, detail?: TrackDetail): EventBody {
    var b: EventBody = { name: type, path: location.pathname };
    // style / format / where 短代码折入 props（现行接口把 props 原样落库）；无 detail 时
    // 省略 props，与旧实现的字段省略语义一致。
    var props: TrackDetail = {};
    if (detail && detail.style) props.style = detail.style;
    if (detail && detail.format) props.format = detail.format;
    if (detail && detail.where) props.where = detail.where;
    if (props.style !== undefined || props.format !== undefined || props.where !== undefined) {
      b.props = props;
    }
    return b;
  }

  function send(b: EventBody): void {
    try {
      var opts: RequestInit = {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(b),
        keepalive: true,
        credentials: 'omit',
      };
      // 失败静默、不重试：埋点缺失可容忍，主功能受影响不可容忍。
      void fetch(ENDPOINT, opts).catch(function () { /* ignore */ });
    } catch (_e) { /* ignore */ }
  }

  // change「统计装到正式站」第 3 条: 每个事件在站点记录之外，依次补 Clarity
  // 漏斗标注——先 clarity("event", name)，再 clarity("set", "funnel_step", name)。
  // page_view / copy / download 全部经 track() 这一个出口发出，故只需在此补充；
  // Clarity 未加载（预览或未配置）时 optional chaining 短路为 no-op，try/catch
  // 静默——既有上报语义、路径与主功能完全不变。
  function track(name: EventType, detail?: TrackDetail): void {
    send(eventBody(name, detail));
    try {
      window.clarity?.("event", name);
      window.clarity?.("set", "funnel_step", name);
    } catch (_e) { /* ignore */ }
  }

  var pageViewSent = false;
  function pageView(): void {
    if (pageViewSent) return;
    pageViewSent = true;
    track('page_view');
  }

  // 动作样式名: 工具卡 data-name / 复制粘贴行 data-label；取不到则省略字段。
  function styleLabel(el: Element): string | undefined {
    var card = el.closest('.card');
    var row = el.closest('.cprow');
    var name = (card && card.getAttribute('data-name')) || (row && row.getAttribute('data-label')) || '';
    return name || undefined;
  }

  // 复制控件全集（首页/风格页 .copy、样式弹层 data-act="copy"、罗马数字页
  // #rnCopy/.rn-rowcopy、随机放置页 #plCopy）——tool.js/cp.js/r23.js/r201.js 的
  // clipboard 成功与 execCommand 降级路径都从这些控件发起，委托到这里统一上报，
  // 不改任何既有脚本一行。
  var COPY_SELECTOR = '.copy, [data-act="copy"], #rnCopy, #plCopy, .rn-rowcopy';

  document.addEventListener('click', function (ev: MouseEvent) {
    var target = ev.target;
    if (!(target instanceof Element)) return;
    try {
      // 下载完成事件: tool.js downloadBlob 用程序化 a[download] click 触发，该
      // click 在 blob 就绪之后才发生——天然对应「下载完成后上报」；渲染失败
      // （toBlob 为空）不会走到这里，天然不误报。格式取自下载文件名扩展。
      var anchor = target.closest('a[download]') as HTMLAnchorElement | null;
      if (anchor) {
        var filename = anchor.getAttribute('download') || '';
        var format = /\.svg$/i.test(filename) ? 'svg' : /\.png$/i.test(filename) ? 'png' : 'file';
        track('download', { format: format });
        return;
      }
      var copyBtn = target.closest(COPY_SELECTOR);
      if (copyBtn) track('copy', { style: styleLabel(copyBtn) });
    } catch (_e) { /* 委托钩子自身异常也不得影响页面 */ }
  });

  w.siteEvents = {
    track: track,
    pageView: pageView,
    // 保存换注册漏斗便捷入口：保存成功后 track('save', { style, where: 'tool' })，
    // 注册提示展示/提交后 track('signup_prompt', { where: 'saved_shelf' })。
    save: function (detail?: TrackDetail): void { track('save', detail); },
    signupPrompt: function (detail?: TrackDetail): void { track('signup_prompt', detail); },
  };

  // 自举: 页面加载即上报一条 page_view（含路径与时间戳，契约见文件头）。
  pageView();
})();
