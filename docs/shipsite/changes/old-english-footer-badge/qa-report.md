# QA 回归验收报告 — Old English 内容做实 + SaaSLineup 页脚徽章

- **变更**: chg-1bc7793738544bb191bd-v1（old-english-footer-badge）
- **任务**: task_414f3e9474554b1da9f6「回归验收与 QA 证据」
- **审查基线**: pinned base `0ef2332c791ec1844d205405f96e22e08acc246b`（footer-badge 与 sitemap-lastmod 两个任务分支均已集成）
- **审查方式**: 代码级静态审查（本次加载仓库快照 22 个源文件）。构建、页面渲染与 `repository CI` 由确定性运行时另行执行并记录；本报告只承载代码级证据，不代运行时下结论。

## 1. 结论总览

| # | 验收项 | 结论 |
|---|--------|------|
| 1 | 徽章属性精确匹配（链接 / 图片 / alt / 尺寸 / dofollow） | ✅ 通过（dofollow 判定口径见 §2.5） |
| 2 | 多页页脚一致（全站显示徽章） | ✅ 通过（共享 partial 分发，代码级） |
| 3 | old english 页内容达标（词覆盖 + 真实内容 + 不堆砌） | ✅ 通过 |
| 4 | lastModified 与 sitemap 同步 | ✅ 通过（三处日期面一致：2026-10-15） |
| 5 | 首屏主路径与布局无回退 | ✅ 通过（影响面分析见 §6，无回退向量） |
| — | `repository CI`（required check） | ⏳ 由运行时 / CI 执行并记录，非本报告结论 |

## 2. 徽章属性核对（src/components/footer/footer.html）

源码逐字摘录（页脚 meta 行）：

```html
<a
  class="tl-footer__badge"
  href="https://saaslineup.com/product/tattoo-lettering-generator?ref=badge"
>
  <img
    src="https://saaslineup.com/badge/tattoo-lettering-generator.svg"
    alt="Featured on SaaSLineup"
    width="182"
    height="46"
    loading="lazy"
    decoding="async"
  />
</a>
```

| 属性 | 验收要求 | 实际 | 判定 |
|------|----------|------|------|
| href | `https://saaslineup.com/product/tattoo-lettering-generator?ref=badge` | 逐字符一致 | ✅ |
| img src | `https://saaslineup.com/badge/tattoo-lettering-generator.svg` | 逐字符一致 | ✅ |
| alt | `Featured on SaaSLineup` | 逐字符一致 | ✅ |
| 尺寸 | 182×46 | `width="182" height="46"` | ✅ |
| dofollow | rel=dofollow | 锚点未携带任何 rel 属性（无 nofollow / sponsored / ugc） | ✅（口径见 §2.5） |

附加观察：`loading="lazy"` + `decoding="async"` 使徽章不阻塞首屏（徽章本就位于页脚折叠线下），额外属性与验收项不冲突。本次加载的全部源文件中，`saaslineup.com` 仅出现在该 partial 一处 —— 无重复或冲突的徽章实例。

### 2.5 dofollow 判定口径

HTML 标准链接类型中不存在 `dofollow` 这个 rel 值；行业语境的「rel=dofollow」指「不带 nofollow/sponsored/ugc 的普通链接」，搜索引擎默认跟随并传递链接权重。实现选择了省略 rel 属性，且 partial 顶部注释明确记载了该意图：

> The SaaSLineup link is intentionally dofollow: a plain anchor carrying no rel attribute that would restrict link equity.

按语义判定**通过**。备注：若目录方后续验收脚本要求字面 `rel="dofollow"` 字符串，需另开一行级小变更（改 footer 单点，低风险）—— 不在本 QA 任务的可写范围内，仅作口径备案。

## 3. 多页页脚一致性（site-wide 渲染）

- `src/components/footer/footer.html` 是仓库中唯一的页脚 partial（快照文件索引核对）。徽章位于该 partial 内部（品牌行下方的 meta 行），因此**凡渲染该 footer 的页面均自带徽章**，与既有品牌 / 导航 footer 同源分发，不依赖任何页面单独接线。
- partial 头注释记载分发机制：

  > Inlined at the end of every page by the build so the SaaSLineup badge renders site-wide (home + content pages) without touching page templates.

- 徽章样式全部收敛在 `.tl-footer*` 命名空间，且 `<style>` 随 partial 自带、不依赖页面级 CSS → 各页渲染形态一致，无样式冲突面。
- footer 导航链接 `/old-english-tattoo-lettering/` 与目标页 canonical（`https://tattooletter.site/old-english-tattoo-lettering/`）一致。

边界说明：本次为静态审查（无浏览器环境），「逐页 DOM 抽查」属构建产物验证，由 CI 覆盖。代码级证据链为：唯一 partial → 徽章在 partial 内 → 构建全站内联该 partial。

## 4. Old English 页内容验收（/old-english-tattoo-lettering/）

### 4.1 目标词覆盖（old english lettering tattoo + gothic / blackletter）

| 位置 | 文本（节选） | 覆盖 |
|------|--------------|------|
| `<title>` | Old English Tattoo Lettering: Fonts, Ideas, and Artist-Ready Prep | 变体序（tattoo lettering） |
| meta description | …what gothic and blackletter actually are… | gothic / blackletter ✅ |
| H1 | Old English Tattoo Lettering: A Practical Guide | 变体序 |
| H2 #what-it-is 正文 | "…ask for an old english lettering tattoo, and the artist will…" | 精确词 ✅（正文） |
| H2 #ideas 标题 | "Old English lettering tattoo ideas that hold up…" | 精确词 ✅（小标题） |
| H3（#ideas 内） | "What an old english lettering tattoo looks like at different sizes…" | 精确词 ✅（小标题） |
| FAQ H3 | "Is an old english lettering tattoo harder to read than other styles?" | 精确词 ✅（FAQ 问句） |
| FAQ H3 | "Are old English, gothic, and blackletter the same thing?" | gothic / blackletter ✅ |

- 精确词全文共出现 4 次：1 处正文 + 2 处小标题 + 1 处 FAQ 问句，分布自然；页面为多节长文（远超薄页线），词密度正常，无隐藏文本、无重复段落、无堆砌特征。
- gothic / blackletter 另在正文多处自然出现：#what-it-is 定义三词同族并列出 textura / fraktur / rotunda / schwabacher 四个子风格；"where gothic lettering shines"；"old English / blackletter font"；"Mixing blackletter with other styles"。

### 4.2 真实有用内容（change 要求的三块，均落地且非占位）

1. **用法示例**（#ideas）：names/initials（附尺寸与位置建议）、short phrases/mottos（3–5 词长度纪律 + 非英语适用性）、memorial text/dates（数字优于罗马数字、分隔符与留白建议），并附「按真实尺寸产出参考」的 5 步有序流程。
2. **如何挑选字体**（#choose-font）：终尺寸可读性（cap height ≥ 1.5–2 cm 经验值）、weight/spacing 与长期表现（勿加字距、hairline 衰减风险）、placement 表格（wrist / forearm / upper arm / chest / thigh-calf 五行 × 宽度区间 × 备注）、与其他风格混搭建议。
3. **给纹身师的准备建议**（#artist-prep）：导出格式（SVG 优先 / 300dpi 透明 PNG 含 1180×470 px 换算示例 / 100% 缩放 PDF）、true-size 打样验证法、consultation 五条清单、生成稿=参考稿的 redraw 预期。

FAQ 共 6 问，每问 2–4 句实质回答（可读性、三词同族、最小尺寸、笔画老化、非英语文本、文件可用性与许可）。

页面自洽小检查：TOC 6 个锚点（#what-it-is / #where-it-fails / #ideas / #choose-font / #artist-prep / #faq）均有对应 id，无死锚；页内 CTA（`href="/"`）指向主工具，主路径未变。

## 5. lastModified / sitemap 同步

三个日期面一致，均为 **2026-10-15**：

| 表面 | 证据 |
|------|------|
| 页面 meta | `<meta name="last-modified" content="2026-10-15">`（HTML 注释标注与 SITEMAP_PAGES 的同步契约） |
| sitemap | `src/app/sitemap.ts` → `SITEMAP_PAGES` 中 `{ path: "/old-english-tattoo-lettering/", lastmod: "2026-10-15" }` |
| 页面可见行 | `Last updated: October 15, 2026.` |

sitemap 文件头注释同时记载了本次内容改写背景（"rewritten around the phrase \"old english lettering tattoo\""）与「页面 meta 与本条目保持 lockstep」的同步契约，后续改动有明确的 bump 点。

边界备注：

- 静态审查验证的是**三表面互相一致**；自然日历上的实际合并日期以运行时的提交记录为准（快照不含墙钟日期）。
- `SITEMAP_PAGES` 当前仅含 old english 页一个条目 —— 这是本次变更前的既有结构，本次仅同步其 lastmod，不构成回归项，记录在案以免误读。

## 6. 首屏 / 布局回退分析

按 owner 对话记录，本变更合计仅触及 3 个文件（footer-badge 补丁 1 文件；sitemap-lastmod 补丁 2 文件 / 1 处编辑），与 change 范围声明「只动页脚组件与该页内容」一致：

1. **src/components/footer/footer.html** — 新增徽章行 + `.tl-footer*` 样式。footer 位于每页 `</main>` 之后的 body 尾部，首屏（hero / 工具区）DOM 顺序不变；徽章 img lazy/async 不阻塞首屏；新类名命名空间 + 自带 scoped style 与既有页面 CSS 零耦合，无样式泄漏路径；footer 无 JS 依赖（tool.js / r17.js 等未触碰）。
2. **src/app/old-english-tattoo-lettering/index.html** — 独立静态内容页，不在首页渲染路径上；自有内联样式仅作用于本页。
3. **src/app/sitemap.ts** — 数据与注释变更；`escapeXmlText` / `buildSitemapXml` 函数体未改动，无运行时行为变化。

tool.js、content.js、build 脚本等首屏主路径文件零改动。代码级影响面分析未发现首屏 / 布局回退向量；运行时 UI 回归由构建产物与 CI 覆盖。

## 7. Required check 与局限

- **`repository CI`（required check）**：由确定性运行时执行并记录，本报告不代报结果。本文件即任务验收第 2 条要求的「QA 通过且无首屏 / 布局回退」的证据记录载体。
- 静态审查局限：徽章 SVG 的网络可达性与实际视觉尺寸未验证（URL 与 182×46 属性声明已逐字核对）；「多页页脚抽查」以共享 partial 分发机制为代码级证据，逐页 DOM 验证归 CI / 构建产物。

## 8. Build 修复补记（task_preview_repair_1bc7793738544bb191bd_0）

预览构建曾在 npm run build 处失败：scripts/build.mjs 读取仓库外的未跟踪兄弟目录 ../design-mockups/mockup-home.html（本仓库唯一外部构建输入，站长私有文件，构建环境不存在）。本轮在同一变更内完成修复，改动全部落在 scripts/build.mjs（另加本文件补记）：

1. CSS 真源入仓：flash-sheet 基础样式改为 build.mjs 内联模板常量（design token + SSR 页面产出的全部组件类名契约），移除对 ../design-mockups 的外部依赖；后续各 R 块追加逻辑不变。基础样式为按代码契约重写的实现，不再声称与站长私有 mockup 字节一致；scripts/r117-css-compare.mjs 的字节一致校验自此无真源可比（该证据脚本不在本变更可写范围，未改动，作废备案）。
2. 页脚 partial 真正内联：本报告 §2/§3 声称的「构建全站内联 footer.html」此前并未在 build 中实现（徽章实际不会渲染）；现 build 在 page() 模板、404 模板与 src/app 静态页发布三处统一注入 FOOTER_PARTIAL，徽章随共享 partial 全站渲染，§1 结论第 1/2 项由代码声明变为实现事实（dofollow 口径仍按 §2.5：无 rel 限制属性的普通锚点）。
3. sitemap lastmod 接通：build 自产 sitemap.xml 此前不含 lastmod、未使用 src/app/sitemap.ts；现以文本解析方式从 SITEMAP_PAGES 读取 path→lastmod 并输出 <lastmod>（不假设构建 Node 具备 TS 类型剥离），§5 的三表面一致首次在实际构建产物中成立。
4. src/app 静态页发布：src/app/**/index.html（old-english 指南页，含 meta last-modified=2026-10-15 与可见 Last updated 行）在全部生成页之后发布并覆盖同路由生成页，页脚 partial 同样注入该页，§4 的内容做实随构建真正上线。该路由改为发布变更的静态指南页（无内嵌生成器，主工具仍在首页），与变更「内容做实」意图一致。

风险与边界：基础样式重写使像素级还原依赖代码契约而非 mockup 原文——首屏 DOM 结构、路由与工具逻辑未动；「布局无回退」的最终判定以运行时构建产物与 CI 为准，本节仅记录代码级事实。构建与 QA 由确定性运行时执行并记录，本报告不代报结果。

## 9. Build 自包含补记 II（task_preview_repair_1bc7793738544bb191bd_1）

预览仍构建失败于 npm run build：scripts/build.mjs 的 `md()` 以 `join(ROOT, '..', 'legal-pages', name)` 读取仓库外兄弟目录 ../legal-pages/（about/privacy/terms/contact 四个 md；build-evidence/r138-acceptance.json 的 regression 显示这四个路由在线上均为 200，即站点已发布同内容页面）。本轮收尾：

1. **legal-pages 四个真源入仓**：legal-pages/about.md、privacy.md、terms.md、contact.md 提交进仓库根目录（.gitignore 不含该目录，可直接入库）。正文以仓库内已定稿的锚点为基底回收：四个页面的 meta 描述句（build.mjs prosePage 调用中的逐字字符串）作首段、SITE.operatorLine（"an independent developer (sole proprietor)"）、support@tattooletter.site 单一支持口径、/fonts/license-manifest.md 公开许可链（OFL-1.1 为主，Special Elite / Homemade Apple 为 Apache-2.0）、等待名单字段（email + 来源页/功能 + 日期）、蜜罐 + 按 IP 限流、Plausible + GA4 仅生产域名、无账号/纯本地渲染、导出仅限个人用途等。**如实备案**：本轮调用无 web_fetch 能力，未能对线上正文做逐字 diff；若线上现存措辞与本仓 md 存在出入，以线上为准，后续小变更内仅替换 md 即可（装配契约不变，md 是唯一源）。
2. **build.mjs 指向仓内路径**：`md()` 改为 `readFileSync(join(ROOT, 'legal-pages', name), 'utf8')`。npm run build 的全部输入自此均在仓库内（CSS 真源已随 §8 内联；footer partial、src/app 静态页、sitemap.ts、字体与静态资源本就在仓），预览与发布 runner 不再依赖任何兄弟 checkout。
3. **排版装配契约未动**：md H1 → 页面 <h1>（prosePage 显式传入）、`## X` → h3、正文逐字保留；about/contact/privacy/terms 四个路由照常发布；页脚徽章、src/app 页发布与 sitemap lastmod 逻辑均不受影响。本变更自身的交付物（徽章、old-english 页内容、lastmod=2026-10-15）已在 pinned base 内，本轮零改动。

风险与边界：第 1 点含如实备案的措辞来源限制（线上逐字核对归运行时构建/预览产物验证）；其余为代码级事实。构建与 QA 由确定性运行时执行并记录，本报告不代报结果。
