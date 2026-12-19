# /rune-tattoo-meanings 正文补链 celtic/chicano — 发现结果与实施方案

Change: 增长策划 2026-12-19 · /rune-tattoo-meanings 正文补链 celtic/chicano  
Task: task_2d76e105edea469798c4  
Base: 9dab798b95a6  
状态: 内容源已定位、插入方案已固化；**实施被 Writable 范围阻断**（见 §3），本轮未改任何页面代码。

## 1. 内容源定位（只读检索结论）

`/rune-tattoo-meanings/` 由纯静态构建生成（`npm run build` → `scripts/build.mjs` → `dist/rune-tattoo-meanings/index.html`），渲染入口是 build.mjs 中的 R25 专属构建块，内容真源为 **`src/r25.js` 导出的 `RUNE_PAGE`**（含 intro/geo/cta/safety/bind/versions/choosing/faq 全部正文字段）。

链接注入通道（与 docs/shipsite/changes/rune-meanings-old-english-link.md 先例一致）：

- 正文段（`choosing.steps` 等）经 `escProse` 渲染，白名单允许 `href="/<内部路径>/"` 形式的站内链接（无 scheme、无 query；带尾斜杠精确命中）；
- FAQ 答案经 `faqBlockR162` 原样注入，同样可携带该形式链接。

锚文本硬约束：两条链接的锚文本必须恰为 `celtic tattoo lettering` 与 `chicano tattoo lettering`，href 分别为 `/celtic-tattoo-lettering/` 与 `/chicano-tattoo-lettering/`（目标路由已存在，构建后 200，无新增 404）。

## 2. 精确插入点（首选：choosing 第 4 步描述尾部）

`src/r25.js` 中 `RUNE_PAGE.choosing.steps` 第 4 条（`Render at final size and bring it to your artist.`）的描述字符串尾部已有一条 `/old-english-tattoo-lettering/` 内链先例，语义上「与符文搭配的字形风格」正好承接 celtic（圆体稿本风）与 chicano（手写流线体）两个相邻风格页。在该字符串尾部追加：

```
 For rounded manuscript lettering beside runic work, the <a href="/celtic-tattoo-lettering/">celtic tattoo lettering</a> page covers uncial and insular styles; for hand-lettered script names, <a href="/chicano-tattoo-lettering/">chicano tattoo lettering</a> is the flowing West Coast counterpart.
```

可直接执行的一次性替换（oldText 在 r25.js 内唯一）：

- **oldText**
  ```
  If you want a gothic counterpart to your rune piece, the <a href="/old-english-tattoo-lettering/">Old English tattoo lettering</a> guide covers the blackletter styles that pair with runic work.'
  ```
- **newText**
  ```
  If you want a gothic counterpart to your rune piece, the <a href="/old-english-tattoo-lettering/">Old English tattoo lettering</a> guide covers the blackletter styles that pair with runic work. For rounded manuscript lettering beside runic work, the <a href="/celtic-tattoo-lettering/">celtic tattoo lettering</a> page covers uncial and insular styles; for hand-lettered script names, <a href="/chicano-tattoo-lettering/">chicano tattoo lettering</a> is the flowing West Coast counterpart.'
  ```

备选位置（若首选不便承载）：`RUNE_PAGE.faq` 最后一条答案尾部（FAQ 原样注入，同样满足「正文（非导航）」）。注意 `/` 首页的两条出链属并行任务（首页正文补链），不在本文件范围；两任务互不重叠。

## 3. Blocker（本轮未实施代码改动的原因）

- `src/r25.js` 在本任务 Readable globs 内，但**不在 Writable claims**（Writable 仅 `src/content.js`、`src/culture.js`、`docs/shipsite/changes/**`）；对它的 scope 扩展请求已被运行时以 `agent_scope_request_not_readable:src/r25.js` 拒绝，按恢复指令不得重复同一请求。
- 可写文件中没有任何该页正文渲染入口：`src/content.js` 仅经 `SHARED_FREE`（= `FAQ_FULL[0]`，r25.js 明注的全站冻结共享题）出现在该页 FAQ，同时它也被首页与全部风格页复用——改它会把两条链接注入全站多页 FAQ，既破坏冻结共享文案约定，又超出「仅 /rune-tattoo-meanings 正文」的任务边界；`src/culture.js` 与该页渲染链无关。
- `src/runes.js` 尾部的旧运行时注入块已在前序变更移除、旧英文链接已改为 SSR 写入 r25.js，无客户端注入通道可复用，且该文件同样不可写。

## 4. 解除动作

由持有 `src/r25.js` 写权限的任务按 §2 执行一次字符串替换即可满足验收：

1. `/rune-tattoo-meanings/` 渲染后正文包含两条指定锚文本链接（escProse 白名单精确命中，SSR 静态存在，不依赖 JS）；
2. 路由、语言与统计代码零改动（仅 RUNE_PAGE 一个数据字符串追加一句）。

本轮交付为本发现文档，纯文档变更不影响 `repository CI build`；未运行、未声称任何构建、部署、提交或合并。
