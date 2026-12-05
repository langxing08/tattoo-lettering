# events-api：`POST /api/_site/events` + D1 `shipsite_events`

## 为什么
生产站此前没有任何事件记录（`POST /api/_site/events` 返回 404）：访问与关键动作都没有落库。本变更新增事件路由、建表迁移与统一上报 helper，不改其他站点行为。

## 内容
- `migrations/0001_shipsite_events.sql` — 建表迁移（幂等，预览与生产可重复执行）：
  - 本地/预览：`npx wrangler d1 migrations apply DB --local`
  - 生产：`npx wrangler d1 migrations apply DB --remote`
- `worker/worker.js`：
  - `POST /api/_site/events`（绑定 DB）：校验 name/path/props/occurred_at/id，经唯一入口 `recordSiteEvent` 写入 `shipsite_events`；成功 200 `{ok:true,id}`，非法 400，超限 429（120 事件/小时/IP，复用 KV RATELIMIT），D1 失败 500。其余 `/api/*` 仍 404。
  - `GET /_site-events.js`：客户端唯一 helper（同源，无任何第三方地址），由 Worker 直接返回，并注入到所有 200 的 HTML 页面（`<script src="/_site-events.js" defer>`）。
  - `waitlist_submit` 关键动作在发生时刻经同一 `recordSiteEvent` 落库；测量失败绝不影响 waitlist 响应。

## 事件约定
| 字段 | 说明 |
| --- | --- |
| id | `evt_` + 16 hex（客户端生成；非法/缺省由服务端兜底重建） |
| name | `page_view` 及 read_plan 列出的关键事件 |
| path | 事件发生页面路径 |
| props | 事件属性（JSON 文本，≤4KB） |
| occurred_at | 事件发生时刻（ISO 8601，缺省由服务端补当前时刻） |

## 上报时机（绝不在页面加载时批量补发）
- `page_view`：页面被浏览的那一刻由注入的 helper 上报。
- 关键事件：页面代码在动作发生处调用 `window.siteEvent(name, props)`；服务端动作（waitlist 提交）在其处理成功的那一刻直接经 `recordSiteEvent` 落库。

## 不变式
- helper 不创建任何 `<script>` 元素、不引用任何第三方地址。
- 未上报时，除新增路由外站点行为不变。
