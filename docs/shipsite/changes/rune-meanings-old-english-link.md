# 符文含义页补老英文页内链 — 插入方案报告

Change: 符文含义页补老英文页收录内链（重建）  
Task: task_ef30f5ae3c564448907e（只读定位 + 方案，不改页面文件）  
Base: e05fa57f74ca1051d243aa90bc2c8677f46bca61

## 1. 渲染入口定位（只读检索结论）

`/rune-tattoo-meanings/` 不由 Next.js App Router 渲染。本仓库是纯静态构建（`npm run build` = `scripts/build.mjs` → `dist/`），该路由的产物是 `dist/rune-tattoo-meanings/index.html`，由以下两处共同生成：

1. **渲染块（唯一入口）**：`scripts/build.mjs` 中 `// ===== R25c (t_933178ec) — /rune-tattoo-meanings/ =====` 专属构建块。它从 `src/r25.js` 导入数据：
   ```js
   const { RUNES, RUNE_PAGE, CELTIC_PAGE } = await import(join(ROOT, 'src', 'r25.js'));
   ```
2. **内容数据源**：`src/r25.js` 导出的 `RUNE_PAGE`（含 title/meta/h1/sub/intro/geo/cta/safety/bind/versions/choosing/faq 全部正文）。页面选择指南节 `#choosing-runes` 渲染 `RUNE_PAGE.choosing.steps`（每条经 `escProse`），FAQ 节用 `faqBlockR162(P.faq)`（答案字符串原样注入，不转义）。

**为什么正式站 HTML 里没有这条链接**：`src/runes.js` 尾部（strat-2026-12-16-c9a7c20e）已有一段运行时注入——`window.location.pathname` 匹配 `rune-tattoo-meanings` 时用 `document.createElement` 追加一条指向 `/old-english-tattoo-lettering/` 的链接。该链接只出现在浏览器执行 JS 之后的 DOM 里，**服务端返回的 HTML 源码中不存在**（且依赖脚本成功加载）。验收要求「生产 HTML 可查」，因此必须在 SSR 数据里静态写入，而不是依赖这段运行时注入。

## 2. 推荐插入方案（最小改动，静态 SSR）

- **插入位置**：`src/r25.js` 中 `RUNE_PAGE.choosing`（页面 `#choosing-runes`「选择指南」节）**最后一条 step 的描述文字尾部**，追加一句自然衔接的内链句；如选择指南不便承载，备选位置为 `RUNE_PAGE.faq` 最后一条答案尾部（FAQ 走 `faqBlockR162` 原样注入，同样可携带链接）。
- **锚文本**：`Old English tattoo lettering`（含目标关键词）
- **href**：`/old-english-tattoo-lettering/`（站内绝对路径，带尾斜杠）
- **建议文案**（可直接采用，语义与符文页自然衔接）：
  ```
  If you want a gothic counterpart to your rune piece, the <a href="/old-english-tattoo-lettering/">Old English tattoo lettering</a> guide covers the blackletter styles that pair with runic work.
  ```
- **为何能被正确渲染**：`escProse`（build.mjs 内 escape-then-allowlist）的白名单正则允许 `href="/<内部路径>/"` 形式的内链（无 scheme、无 query、无必需 fragment），`/old-english-tattoo-lettering/` 精确命中；其他写法（如 `href="/"`、外链、带属性）会被保持转义为惰性文本，务必按上述形式书写。

## 3. 实施所需精确可写文件路径清单（不猜测）

1. **`src/r25.js` — 唯一必须修改的文件。** 在 `RUNE_PAGE.choosing.steps` 末条描述字符串（或备选：`RUNE_PAGE.faq` 末条答案字符串）内追加第 2 节的内链句。
2. **`src/runes.js` — 建议同步处理（推荐，非必须）。** 删除或关闭文件尾部 strat-2026-12-16-c9a7c20e 的运行时注入块，避免 SSR 新链接与 JS 注入链接在正文出现两条同 href 的重复内链。若保留该块，页面会渲染两条相同链接。
3. **`scripts/build.mjs` — 无需改动。** 渲染管线（escProse / faqBlockR162）已支持上述链接形式；仅当实施时发现 `RUNE_PAGE` 缺少可承载字段才考虑改此处，不推荐。

注意：`src/r25.js` 不在本轮只读清单内，本报告由 `scripts/build.mjs` 的 import 与渲染代码反推其结构；实施前需先读取该文件确认 `RUNE_PAGE.choosing.steps` / `RUNE_PAGE.faq` 的确切现文本，再做精准替换。

## 4. 验收对应与回归面

- `/rune-tattoo-meanings/` 正文含指向 `/old-english-tattoo-lettering/` 的内链：SSR 写入后链接直接存在于 `dist/rune-tattoo-meanings/index.html` 与生产 HTML 源码（不再依赖 JS）。
- 首页与 `/rune-tattoo-lettering-alphabet/` 不受影响：插入仅改 `RUNE_PAGE` 的数据字符串；首页模板块与 alphabet 页（build.mjs 的 AZ_GROUPS / C.STYLES 渲染路径）不被触碰。
- 构建期守卫不受影响：`ELDER_TABLE`/rune anchors 校验只涉及 `RUNES` 数组与 `runic-map.js`，与本插入无关。
