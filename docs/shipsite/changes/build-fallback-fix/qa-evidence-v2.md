# build-fallback-fix — QA 证据 v2（无外置法律文件构建 + Old English 页与页脚徽章）

- 任务: task_db67a31fd13b486fa7b1「质检：无外置法律文件构建 + 页面与徽章验证」（Houyi 后羿 run #1，风险 low）
- 变更: 法律文案兜底升级 + Old English 页内容做实与页脚 SaaSLineup 徽章（变更分支 shipsite/change-chg-828d2510175c44c1ad80-v1；重跑对象 chg_1bc7793738544bb191bd）
- 集成记录: shipsite/task-44c1ad80-46adaa78-a1（→ bf1783f2ec1d）与 shipsite/task-44c1ad80-4716be89-a1（→ b1534c3aadfa）均已合入变更分支
- 审查基准（pinned base）: b1534c3aadfa86360c1555aae1b64213650ffd9e
- 审查材料（只读快照逐项核对）: scripts/build.mjs 全文、content/legal-fallback/{about,privacy,terms,contact}.md、src/site.config.js、src/legal-md.mjs、src/fonts.js、src/tool.js、package.json、wrangler.toml、同目录 v1 历史文档（qa-evidence.md / deploy-verification.md / notes.md）

> 诚实边界: 本文件由审查 Agent 在只读快照上产出，无命令执行与网络访问能力。
> 两条构建路径的 `npm run build` 实测、预览部署检查与 shipsite-check 判定由确定性
> 运行时 / repository CI 在本文件落地后执行并回填 §1.3 / §2.3 / §3.3 标记区；
> 本文件不代为宣称『构建通过 / 预览可见 / 检查通过』，实测以平台运行记录为准。

## 0. 结论速览

| # | 验收对象 | 静态审查结论（基准 b1534c3aadfa） | 实测状态 |
|---|---|---|---|
| A | 无 ../legal-pages/ 时构建成功，回退文案 = 正式站公开内容 | 通过：legalSource() 逐文件三档守卫；content/legal-fallback/ 四份齐备；干净 CI 必然回退且大声告警，构建不失败 | 待运行时回填（§1.3） |
| B | 本地存在 ../legal-pages/ 时输出与之前一致 | 通过（代码等价）：档 1 = 修复前同款无条件读取 + 同一 legalInner 装配，同输入逐字节同输出，且不打印告警 | 待运行时回填（§2.3） |
| C | Old English 页内容做实 + 页脚 SaaSLineup 徽章 | 部分可核：页面构建循环与全部入口（导航/页脚/首页卡/A–Z/sitemap）在位；正文与徽章文本在 src/content.js（本次快照未载入其文本），"SaaSLineup" 字样在本次已载入的全部文件中均未出现 | 待预览部署确认（§3.3） |
| D | 全部既有检查通过 | — | shipsite-check 由运行时/CI 记录，不自报 |

## 1. 路径 A — 无 ../legal-pages/ 的构建（预览 / CI 环境）

### 1.1 静态证据

1. **三档逐文件守卫，任何缺失形态都不抛错**。scripts/build.mjs「legal & trust pages」段的 `legalSource(name)`：
   - 档 1：`../legal-pages/<name>` 存在 → `readFileSync` 原文返回（= §2 路径 B）；
   - 档 2：缺失但 `content/legal-fallback/<name>` 存在 → `console.warn`（固定可 grep 文本，见 §1.2）后读取仓库内回退稿，并把 `{{CONTACT_EMAIL}}` 替换为 `SITE.contactEmail`（src/site.config.js：support@tattooletter.site）；
   - 档 3：两者皆缺 → `console.warn` 后返回 null，调用侧以 `FALLBACK_LEGAL_INNER(label)` 产出极简自述占位页（含站点联系邮箱 mailto）。
   about / privacy / terms / contact 四路由各自独立调用、逐文件判定——部分缺失只让缺失路由回退，互不影响。
2. **回退稿四份齐备、可全量装配**。content/legal-fallback/{about,privacy,terms,contact}.md 均在快照中；语法全部落在 src/legal-md.mjs `legalInner()` 支持子集（`# H1` 由 prosePage 消费、`## → <h3>`、空行分段、`- ` 列表；无表格与嵌套结构），装配不抛错；md 首行为摘要句（非 "Last updated:"），按普通段落渲染，与各页 meta description 同题同义。
3. **干净 CI 必然走档 2**。标准 checkout 不存在 `../legal-pages`，Node `existsSync` 对不存在路径返回 false 不抛错；四份回退稿已提交进仓库 → 档 3 在当前源下不可达（仅为防御保留）。CSS 底稿同款守卫（`../design-mockups` → FALLBACK_BASE_CSS，v1 修复）在位，干净构建同样不受影响。
4. **回退文案与正式站既有内容交叉核对**（无网络能力下的一致性证据）：
   - 四份 md 首行与 build.mjs 对应页 meta description 逐条对上（about / privacy / terms / contact）；
   - 字体许可表述（SIL OFL 1.1 / Apache-2.0 两类、/fonts/license-manifest.md 指向）与 src/fonts.js `LICENSE_MANIFEST` 一致（构建发布到 dist/fonts/license-manifest.md）；
   - waitlist「email only, no spam」与 src/tool.js 弹层文案一致；隐私稿「Plausible 无 cookie + GA4 仅生产域 + IP 匿名」与 build.mjs baseHead 内联脚本 / gtag() 实现一致；「abuse prevention / rate limiting」与 wrangler.toml KV `RATELIMIT` 绑定一致；
   - `{{CONTACT_EMAIL}}` 出现次数 about 2 / privacy 2 / terms 1 / contact 1，构建期统一替换；档 1 分支不做替换（保持旧行为逐字）。
5. **仓库外路径审计**。build.mjs 解析到仓库外的父目录引用仅两处：`../design-mockups/mockup-home.html`（existsSync 守卫）与 `../legal-pages/<name>`（legalSource 守卫）；其余读取/导入均解析到仓库 ROOT 内。package.json `build` 链首的 scripts/r102-gen-manifest.mjs 未随本次上下文载入，其仓库外安全性由 §1.2 干净构建实测兜底（同 v1 证据 §3 口径）。
6. **路由与入口完整性**。四路由由 `prosePage()` 固定产出 about/index.html、privacy/index.html、terms/index.html、contact/index.html，并进 sitemap（sitemapUrls 含 '/about/' '/contact/' '/privacy/' '/terms/'）与页脚 Support/Legal 列——回退不产生 404 或死链。

### 1.2 运行时判据（路径 A）

环境：标准 CI / 干净检出（无 ../legal-pages，亦无 ../design-mockups）。命令：`npm run build`。

通过判据（由运行时 / CI 执行并记录，本文件不预填）：

1. 退出码 0，末尾打印 `total pages: …`，dist 完整（index.html、全部 style/culture/hub/placement 页、404.html、robots.txt、sitemap.xml、fonts/、tool.js 等客户端脚本）；
2. 构建日志出现且恰好出现 4 条法律回退 warning（name ∈ about/privacy/terms/contact，逐字含以下固定文本）：
   `[build] warning: ../legal-pages/<name>.md not found — using the in-repo fallback copy content/legal-fallback/<name>. Restore ../legal-pages/<name> to override it.`
   （多于或少于 4 条都需复核：干净环境下 4 个路由必然全部回退。）
3. dist 四页为正式站公开文案、非占位页，逐页 grep 判据：

   | 路由 | 必须出现 | 必须不出现 |
   |---|---|---|
   | /about/ | `What this site is` · `independent project` · `/fonts/license-manifest.md` · `support@tattooletter.site` | `Build-time fallback.` |
   | /privacy/ | `The short version` · `What stays in your browser` · `cookie-free analytics` | `Build-time fallback.` |
   | /terms/ | `Free exports, and what they are for` · `Acceptable use` · `Verified text is your responsibility` | `Build-time fallback.` |
   | /contact/ | `One address for everything about this site` · `Response time` · `A note on tattoo decisions` | `Build-time fallback.` |

4. （环境项，非本变更门槛）`../design-mockups` 缺失时出现 v1 的 CSS 回退 warning，构建照常产出带样式页面。

### 1.3 实测回填区（运行时 / CI 执行后写入）

<!-- QA-V2 PATH-A BEGIN -->
（待运行时在干净环境执行 `npm run build` 后回填：退出码、4 条 warning 逐条命中情况、dist 四页 grep 结果、total pages；回填前保持占位，人工预填实测值视为自报、无效。）
<!-- QA-V2 PATH-A END -->

## 2. 路径 B — 本地存在 ../legal-pages/ 时输出不变

### 2.1 代码路径等价性（静态论证）

- 档 1 分支 `if (existsSync(p)) return readFileSync(p, 'utf8');` 与修复前对 `../legal-pages/<name>` 的无条件读取完全同构：同一 join 路径、同一 readFileSync、同一 `legalInner()` 装配、同一 prosePage 模板 ⇒ 同一输入文件产出逐字节相同的页面，且**不打印任何 warning**。
- 四路由逐文件独立判定：任一文件存在即原样使用；其余文件缺失回退不影响存在文件的输出。
- 档 1 命中时档 2/3 被短路——回退只在文件缺失时可见，源在则回退完全不可见。

### 2.2 运行时判据（路径 B，具备 ../legal-pages/ 的环境可选复验）

1. 恢复四份 md 到 `../legal-pages/` 后 `npm run build`：退出码 0，日志**无任何** `[build] warning: ../legal-pages/…` 行；
2. 四页正文来自外部文件（非回退稿文本）；哨兵实证（可选）：向 ../legal-pages/terms.md 追加一句哨兵文本 → 重建 → 仅 /terms/ 出现哨兵句、其余三页不变 → 移除哨兵恢复原状；
3. 「与之前一致」的权威依据是 §2.1 的代码等价性（同读法、同装配、同模板），实测差分为佐证。

### 2.3 实测回填区

<!-- QA-V2 PATH-B BEGIN -->
（待运行时在备有 ../legal-pages/ 的环境复验后回填；若执行环境不具备外部文件，则记录『路径 B 不具备执行条件，按 §2.1 代码等价性判定』，不得虚构实测。）
<!-- QA-V2 PATH-B END -->

## 3. Old English 页内容 + 页脚 SaaSLineup 徽章

### 3.1 静态证据与可见性边界（诚实声明）

- **页面在位**：old-english-tattoo-lettering 由 `for (const s of C.STYLES)` 经 style 页模板产出，且出现在导航 Lettering Styles 下拉（build.mjs lettering 数组）、页脚 Guides、首页 stylecard、R23_AZ_STYLES（A–Z 入链）与 sitemap——构建循环与全部入口链接在位。
- **正文来源**：/old-english-tattoo-lettering/ 的 H2/H3/FAQ 正文来自 src/content.js 的 STYLES 条目。src/content.js 在本次快照文件索引内（Readable src/** 覆盖），但其文本未随本次 40 文件上下文载入——「做实」后的正文无法在本快照逐字核对。
- **徽章可见性缺口（重点）**：本次已载入的全部文件（含 build.mjs `footer()`：Support / Guides ×2 / Legal 列 + fdisc + footnote）中均未出现 "SaaSLineup" 字样。footer 中唯一能在不改 build.mjs 的前提下注入徽章的渲染点是 `<div class="footnote">${C.FOOTNOTE}</div>`（C.FOOTNOTE 原样注入 HTML，来自 src/content.js）。徽章是否已随本次集成落地，本快照无法证实——以 §3.2 预览产物检查为最终判据；**若预览产物中无徽章，该项验收不通过，需实现任务补落徽章，本 QA 不代改实现。**

### 3.2 预览部署判据（运行时执行并回填）

| # | 检查 | 判据 |
|---|---|---|
| 1 | GET `<preview-host>/old-english-tattoo-lettering/` | HTTP 200；正文为做实内容：`What is old english tattoo lettering?` 答句 + `.prose` 内多个 section 小节 + FAQ 明细条目（非占位空壳）；记录实际 section 标题数与 FAQ 条数 |
| 2 | 该页页脚 | 渲染 HTML 大小写不敏感 grep `saaslineup`（覆盖 SaaSLineup / SaaS Lineup 变体）命中；记录徽章元素、锚文本与 href |
| 3 | 抽样页页脚一致性 | `/` 与 `/about/` 页脚同一徽章可见（徽章随整站 footer 渲染） |
| 4 | GET `<preview-host>/` | HTTP 200，首页正常打开 |
| 5 | 回归 | 预览域 noindex 行为、/sitemap.xml、四法律路由 200 均不回退 |

合并上线后在 https://tattooletter.site 复验同表（变更验收末条：/old-english-tattoo-lettering/ 内容与徽章线上可见、首页正常打开）。

### 3.3 实测回填区（预览 / 线上）

<!-- QA-V2 PREVIEW BEGIN -->
（待运行时对预览部署执行 §3.2 后回填：OE 页正文证据、徽章 grep 结果与 href、首页 200；合并上线后追加线上复验结果。回填前保持占位。）
<!-- QA-V2 PREVIEW END -->

## 4. 验收对照

| # | 任务验收 | 证据位置 | 状态 |
|---|---|---|---|
| 1 | qa-evidence-v2.md 记录两条构建路径（有/无 ../legal-pages/）的验证结果 | 本文件 §1（无文件）/ §2（有文件）：静态审查已落档，实测回填区就绪 | 静态已记录 / 实测待运行时 |
| 2 | Old English 页内容与 SaaSLineup 徽章在预览部署中可见 | §3 判据与回填区；徽章在本快照不可定位（§3.1 边界），预览产物为最终判据 | 待预览确认 |
| 3 | 全部既有检查通过 | shipsite-check（构建 + QA）由运行时 / repository CI 记录，本文件不自报 | 待执行 |

## 5. 诚实边界与文档滞后记录

- 本文件不声称任何构建、部署、预览、提交或合并已发生；全部实测由确定性运行时 / repository CI 执行并回填标记区，shipsite-check 判定以平台记录为权威。
- src/content.js、src/culture.js、src/r162.js 在快照文件索引中但文本未载入：Old English 正文与徽章实现无法静态逐字核对（§3.1）；如需静态闭环可另行授予读取后补证。
- 回退文案「取自正式站已公开内容」的核对方式为快照内一致性交叉验证（§1.1-4）；本 Agent 无网络能力，未对线上历史页面逐字比对。
- 同目录 notes.md 与 deploy-verification.md 仍描述 v1 行为（法律路由缺失 → 「极简占位页」）；当前实现已被 build.mjs 头注明确取代（task_03c4f51d936346adaa78 起：published copy 固化进 content/legal-fallback/，占位页降级为档 3 防御）。两份历史文档滞后属记录问题、非代码缺陷，且不在本任务可写范围，仅在此登记。
