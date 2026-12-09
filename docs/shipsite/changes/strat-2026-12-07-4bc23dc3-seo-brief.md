# SEO 契约 — gothic font generator 工具变体页（strat-2026-12-07-4bc23dc3）

- 变更：增长策划 2026-12-07（新做 tool_variant 页 /gothic-font-generator/）
- 服务记录：strat-2026-12-07-4bc23dc3（主关键词 gothic font generator，月量约 8100，难度 38）
- 生产域名：https://tattooletter.site
- 目标路径：/gothic-font-generator/
- 文档性质：SEO 契约（brief），供页面实现任务按此落地；本文件不声称页面已上线。

## 1. 背景与缺口判定

现有页面（首页、/cursive-tattoo-lettering/、/old-english-tattoo-lettering/、/tattoo-font-generator-copy-and-paste/、/lettering-styles/、/writing-systems/、/rune-tattoo-meanings/ 等）均不覆盖 "gothic font generator" 这一搜索需求：没有一页以 gothic 为主题关键词做实。本页为 tool_variant 类型——与其他风格工具页同构（生成 → 复制 → 引导浏览），但关键词定位为 gothic font generator，同时承接 gothic tattoo lettering / gothic letters copy and paste 等近义长尾。

## 2. 关键词定位

| 层级 | 关键词 | 说明 |
|---|---|---|
| 主关键词 | gothic font generator | 页面主题，进 title、H1、首段、URL |
| 次级 | gothic tattoo lettering generator | 正文与 H2 覆盖 |
| 次级 | gothic letters copy and paste | 工具区卖点（复制即用） |
| 长尾 | gothic font generator free / old english gothic font | FAQ 与正文自然覆盖 |

关键词密度要求：主关键词自然出现于 title、meta description、H1、首段（前 100 词内）与至少一个 H2；不做堆砌，正文以真实有用内容为主。

## 3. 页面元信息契约

- **URL**：`/gothic-font-generator/`（尾斜杠，与站内 auto-trailing-slash 一致；进 sitemap.xml）
- **Title（≤60 字符）**：`Gothic Font Generator — Free Tattoo Lettering Preview`
- **Meta description（≤155 字符）**：`Type your text and preview it in gothic font styles for free. Copy the lettering instantly and explore more tattoo lettering styles on Tattoo Lettering.`
- **H1（唯一）**：`Gothic Font Generator`
- **首段摘要（meta description 同题同义，供 fallback 与 OG）**：`A free gothic font generator: type a name, a word or a date and preview it in gothic lettering styles right in your browser. Copy the styled text with one click — no account, no sign-up.`

## 4. H1/H2 正文结构契约

页面骨架（H1 唯一，H2 若干；与既有风格页的 prose 结构一致，含 FAQ 明细条目，不做占位空壳）：

- H1: `Gothic Font Generator`
- 首段：一句话定义 + 工具区（见 §5）
- H2: `How to use the gothic font generator` — 三步：输入字样 → 选择 gothic 风格 → 复制/下载；强调免费、浏览器内渲染、无需注册
- H2: `Gothic tattoo lettering styles` — 简述 gothic / old english / blackletter 的视觉特征（尖角、垂直应力、密集笔画），并指向 /old-english-tattoo-lettering/ 做深入阅读
- H2: `Copying your gothic letters` — 一键复制为 Unicode 文本，可粘贴到社交简介、消息、设计稿；明确导出为个人使用（链接 /terms/）
- H2: `What is a gothic font?` — 答句式定义（FAQ 做实口径：答句 + 展开段）
- H2: `FAQ` — 至少 3 条明细条目：
  1. `Is this gothic font generator free?` — 免费、无账号
  2. `Can I copy and paste the gothic letters?` — 可以，逐字说明复制行为
  3. `Is gothic the same as Old English lettering?` — 说明重叠与差异，内链 /old-english-tattoo-lettering/
  4. `Can I use the preview for a real tattoo?` — 定位为方向参考而非 stencil，引导与纹身师确认（口径同 /about/）

## 5. 工具区契约（与其他风格工具页一致）

- 输入框 + gothic 风格实时预览（客户端渲染，输入不出浏览器——口径与 /privacy/ 一致，可在正文提及）
- Copy 按钮复制 styled text，成功后 toast（口径同 /tattoo-font-generator-copy-and-paste/：`Copied. Paste it anywhere.`）
- 下载 PNG（透明底）入口
- 转化路径：生成 → 复制 → 复制成功后/工具区下方展示「Explore more styles」内链块（见 §6），把流量导向其它风格/字体页
- 埋点：复用站点既有 site-events 埋点（copy/download 动作），不新增接口

## 6. 内链清单（互链目标）

### 6.1 指向本页 /gothic-font-generator/ 的入链（上线时随本变更同步加入）

| 位置 | 锚文本 | 说明 |
|---|---|---|
| 首页 `/` 风格卡/工具区附近 | `Gothic font generator` | 首页主推位，与其它风格卡同构 |
| /lettering-styles/ 列表 | `Gothic font generator` | 风格索引页条目 |
| /old-english-tattoo-lettering/ 正文相关段 | `gothic font generator` | 风格互链（OE 与 gothic 语义最近） |
| /tattoo-font-generator-copy-and-paste/ 正文或工具区附近 | `gothic letters copy and paste` | 同构工具页互链 |
| /cursive-tattoo-lettering/ 页脚 Guides 或相关段 | `Gothic font generator` | 风格互链 |
| /sitemap.xml | `<loc>` 条目 | 上线即入 sitemap |

### 6.2 本页出链（页面正文/页脚内链）

| 目标 | 锚文本 | 位置 |
|---|---|---|
| `/` | `Tattoo Lettering` | 页头/正文首段 |
| `/old-english-tattoo-lettering/` | `Old English tattoo lettering` | §Gothic styles 段 + FAQ 条目 3 |
| `/cursive-tattoo-lettering/` | `cursive tattoo lettering` | 「Explore more styles」块 |
| `/tattoo-font-generator-copy-and-paste/` | `tattoo font generator (copy and paste)` | 「Explore more styles」块 |
| `/lettering-styles/` | `all lettering styles` | 「Explore more styles」块 |
| `/rune-tattoo-meanings/` | `rune tattoo meanings` | 「Explore more styles」块（gothic 气质相邻需求） |
| `/tattoo-size-chart/` | `tattoo size chart` | 「Can I use the preview for a real tattoo?」相关引导（可选） |
| `/about/` `/terms/` `/contact/` | 站点页脚既有 Support/Legal 列 | 页脚（随整站 footer 渲染，无需单独实现） |

内链锚文本不得全部相同，按上表差异化；所有内链为本域相对路径，构建后为 200。

## 7. 验收对照（change acceptance 映射）

- `strat-2026-12-07-4bc23dc3: /gothic-font-generator/ 上线` → 由页面实现任务按本 brief §3–§6 落地；上线判据：GET /gothic-font-generator/ 200，title/H1/正文围绕 gothic font generator，含生成工具，§6.1 内链在位，/sitemap.xml 含该路径。
- 本文件（SEO 契约）存在且含标题、meta 描述、H1/H2 结构、内链清单（含 /gothic-font-generator/ 路径）→ 即本任务交付，见 §3/§4/§6。

## 8. 诚实边界

- 本文件为契约文档，不声称 /gothic-font-generator/ 已实现、构建、部署或上线；页面实现、构建结果与线上实测由后续任务与确定性运行时 / repository CI 执行并记录。
- 月量约 8100、难度 38 来自增长策划记录（strat-2026-12-07-4bc23dc3），本文件未独立核实。
- 页面实现时以既有风格页（如 /old-english-tattoo-lettering/）的真实构建模板与 src/content.js 数据结构为准，本 brief 的 H2 标题可按模板惯例微调，但 title / meta description / H1 / 主关键词覆盖为硬约束。
