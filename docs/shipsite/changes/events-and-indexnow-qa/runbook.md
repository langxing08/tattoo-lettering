# 验证 Runbook — events-and-indexnow（task_0b179b85af3c4f98bc80）

可复现步骤，供运行时/CI 与人工复核执行。命令在仓库根目录、具备生产账号权限的 shell 中运行；
D1 查询必须 --remote 打生产库。每步实测值回填 qa-evidence.md §1 结果表。

## 1. 事件接口健康检查（A1）

```bash
curl -sS -i https://tattooletter.site/api/_site/events
```

预期：首行状态为 2xx（如 HTTP/2 200），无 4xx/5xx；响应体为 JSON（健康态应含 ok/success 类标志，字段以实现为准）。

## 2. 有效事件提交（A2）

事件字段以 src/lib/site-events.ts 与 functions/api/_site/events/index.js 的契约为准；下例为最小模板，先读源码确认必填字段再发：

```bash
curl -sS -i -X POST https://tattooletter.site/api/_site/events -H 'Content-Type: application/json' --data '{"type":"page_view","path":"/","ts":"<UTC ISO 8601>"}'
```

预期：HTTP 2xx，响应体可含生成的事件 id。
若返回 4xx：读响应体字段级错误信息，按契约修正后重发；4xx 只说明模板与契约不符，不构成验收失败。5xx/超时进 §6。

## 3. 复制/下载动作事件可观测（A3）

3.1 真实浏览器（桌面 Chrome 无痕窗口）：
1. 打开 https://tattooletter.site/ ，等页面完全加载，console 无新增错误。
2. 输入字样后点击 Copy 完成一次复制；可选再点 Download 完成一次下载。
3. DevTools → Network 过滤 events：应见 POST /api/_site/events 且状态 2xx；记录请求体中的动作字段（copy/download）值。

3.2 落库核对（表名/字段名先从 functions/api/_site/events/index.js 读取）：

```bash
npx wrangler d1 execute tattoo-lettering-db --remote --command "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;"
npx wrangler d1 execute tattoo-lettering-db --remote --command "SELECT * FROM <events_table> ORDER BY rowid DESC LIMIT 5;"
```

预期：3.1 动作后的短时间内，D1 可见对应 action 行；行内 path 等值与浏览器当时页面一致。

## 4. IndexNow 密钥文件（A4）

```bash
curl -sS -i https://tattooletter.site/indexnow-key.txt
```

预期：HTTP 200；响应体 trim 后恰等于基线 public/indexnow-key.txt 的密钥 `9f2c81d3e07b4a6c5de1b8a37f40c297`。

## 5. 三页回归 QA（A5，基线=改动前行为）

每页统一要求：HTTP 200；无新增 console error；无布局破版；埋点请求为 fire-and-forget（接口失败不阻塞页面功能）。
留存证据：每页记录 HTTP 状态、关键交互截图（或录屏）、console 检查结论，用于回填 A5。

| 页面 | 核心回归点 |
|---|---|
| /（首页） | 字样生成正常；Copy 成功（toast/剪贴板生效）；Download 产出文件；§3.1 动作埋点可见 |
| /cursive-tattoo-lettering/ | 输入→预览更新→复制链路可用；样式切换不报错；页面资源（字体/JS）加载无 4xx |
| /tattoo-font-generator-copy-and-paste/ | .cprow 各行随输入实时更新为 Unicode 变体；逐行 Copy 出「Copied. Paste it anywhere.」toast；SSR 行与实时行一致（判定细节出自 src/cp.js、src/unicode-map.js 现有实现） |

首页与花体页以改动前行为为准（本次变更只加埋点与密钥文件，不改页面逻辑）。

## 6. 失败定位顺序

1. /api/_site/events 出 404/5xx：先查 worker 入口（wrangler main = worker/worker.js，run_worker_first = true）到 functions/api/_site/events/index.js 的接线与 D1/KV 绑定；worker/ 不在本任务可读范围，接线修复需另行授权路径。
2. 事件未落库：先用 §2 模板单独 POST 验证接口侧，再核对浏览器请求体字段；仍无则查 D1 表名与写入语句。
3. indexnow-key.txt 非 200：确认构建产物 dist/ 含该文件（源在 public/，assets directory ./dist），并确认未被 worker 路由劫持。
4. 页面回退：与基线 8350067e7c4d 对比该页 HTML/JS 资源，仅回退修复，不夹带新改动；修复后重跑 §5 对应页。
