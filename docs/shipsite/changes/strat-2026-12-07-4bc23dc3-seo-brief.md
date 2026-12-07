# SEO 契约：gothic font generator（strat-2026-12-07-4bc23dc3）

- Change：增长策划 · 2026-12-07
- 策略记录：strat-2026-12-07-4bc23dc3
- 目标关键词：gothic font generator
- 关键词数据：月搜索量约 8100，难度 38；现有页面均不覆盖该需求
- 页面类型：tool_variant（风格工具变体页）
- 页面路径：`/gothic-font-generator/`
- 验收：`/gothic-font-generator/` 上线，标题/正文围绕 gothic font generator，含生成工具与站内互链

## 1. 页面元信息

- URL（canonical）：`https://tattooletter.site/gothic-font-generator/`
- Title（≤60 字符）：
  `Gothic Font Generator – Free Blackletter Tattoo Lettering`
- Meta description（≤155 字符）：
  `Generate gothic font tattoo lettering free. Type your text, pick a blackletter style, copy the result, and explore more tattoo font styles.`
- OG/Twitter：复用上述 title 与 description。
- robots：index, follow；canonical 指向自身；不与首页或其它风格页互相 canonical。

## 2. 正文结构（H1/H2）

- H1：`Gothic Font Generator`
  - H1 下紧跟一段引导语（50–80 词），自然出现主关键词 1–2 次，说明这是免费的哥特字体/黑体字（blackletter）纹身字生成工具。
  - 工具区紧随 H1 之后置于首屏（见第 3 节）。
- H2：`How to Use the Gothic Font Generator`
  - 三步说明：输入文字 → 生成/挑选哥特字体样式 → 复制结果；与工具区实际交互一致。
- H2：`Popular Gothic Font Styles`
  - 简述 blackletter 家族：Textura、Fraktur、Old English 等，各配一句适用场景（纹身、Logo、签名）。
- H2：`Gothic Tattoo Ideas and Placement`
  - 短段落 + 要点列表：前臂、锁骨、胸口等位置，哥特字体的可读性与线条粗细建议。
- H2：`FAQ`
  - 3–5 个问答，围绕主关键词长尾：Is this gothic font generator free? / Can I copy the generated gothic font? / Which gothic styles work best for tattoos?

## 3. 工具区文案与转化路径

工具区行为与其它风格工具页保持一致：**生成 → 复制 → 引导浏览其它字体/风格页**。

- 输入框 label：`Your text`
- 生成按钮：`Generate Gothic Fonts`
- 结果区提示：`Tap a style to preview, then copy your favorite.`
- 复制按钮：`Copy`
- 复制成功 toast：`Copied! Explore more tattoo font styles below.`
- 工具区下方引导模块标题：`Explore More Font Styles`
  - 以卡片/链接形式列出内链清单中的其它风格页（见第 4 节）。

## 4. 内链清单

### 从本页（/gothic-font-generator/）链出

| 锚文本 | 目标路径 | 位置 |
| --- | --- | --- |
| Tattoo Lettering Generator | `/` | 页头 logo/面包屑 + 正文首段 |
| Explore More Font Styles（各风格页） | 见下方风格页清单 | 工具区下方引导模块 |
| 页脚导航 | `/` 及全部风格页 | 页脚 |

风格页清单（以内链模块与页脚链接形式实现；slugs 以实现时仓库中已存在的风格工具页路由为准，未上线的按同款命名约定补齐）：

- `/old-english-font-generator/`
- `/gothic-font-generator/`（本页，供其它风格页回链）
- 其它在 `app/**` 中已存在的风格工具页路由（前端实现时逐一列入，保持全站风格页互链网完整）

### 链入本页（/gothic-font-generator/）

| 来源路径 | 锚文本 | 位置 |
| --- | --- | --- |
| `/`（首页） | Gothic Font Generator | 风格/工具导航区或字体风格列表 |
| 全部其它风格工具页 | Gothic Font Generator | 各风格页的「Explore More Font Styles」互链模块 |
| 页脚导航 | Gothic Font Generator | 全站页脚 |

## 5. 关键词密度与内容要求

- 主关键词 `gothic font generator` 出现于：Title、meta description、H1、正文首段、至少一个 H2、工具区按钮/文案；全文自然分布 4–6 次，不堆砌。
- 辅助词：blackletter font、gothic tattoo font、old english font、tattoo lettering generator。
- 正文总长建议 ≥500 词（不含工具区 UI 文案）。

## 6. 前端实现注意（供后续 Task 引用）

- 路由：`/gothic-font-generator/`，保持全站 auto-trailing-slash 行为（见 wrangler.toml `html_handling`）。
- 页面模板复用既有风格工具页结构，工具交互（生成 → 复制 → 引导浏览其它风格页）与现有实现一致。
- 本页为 tool_variant，需从首页与其它风格页获得入链，避免孤儿页。
