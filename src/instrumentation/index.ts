// instrumentation/index.ts — 站点事件埋点的页面级入口（t_6f352767）。
// 职责单一: 保证页面加载 site-events 客户端——自举 page_view 上报，并委托上报
// 复制/下载动作。site-events.ts 自带 window 旗标去重，重复加载安全；它在任何
// 环境守卫自身（非浏览器上下文直接返回），误打包进服务端也无副作用。
import '../lib/site-events';
