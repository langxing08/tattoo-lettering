# build-fallback-fix — QA 证据（修复审查 + 干净构建判据）

- 审查任务: task_2e36795e7fb54267af35（Houyi 后羿 run #1）
- 修复任务: task_defa1fb018af45789637（commit 121ac4ca2155，2 文件 / 6 编辑，基于 cb9cc4a5574a）
- 集成分支: shipsite/change-chg-fc1af59bc2734a85ba68-v1（本审查基准 350c83bf03c0）
- 审查材料: scripts/build.mjs 全文、package.json、docs/shipsite/changes/build-fallback-fix/notes.md（只读快照）

> 诚实边界：本文件由审查 Agent 在只读快照上产出；`npm run build` 的实际执行
> 与结果记录由 shipsite 运行时 / CI（shipsite-check）在补丁落地后完成。本文
> 固化审查结论与构建通过判据，不代为宣称『构建已通过』；实测退出码与日志
> 以平台运行记录为准。

## 1. 回退覆盖：目录整体缺失 vs 单文件缺失

两处仓库外读取均改为 `existsSync` 前置判断（Node 对父目录也不存在的路径返回
false 而不抛错），因此两种缺失形态走同一条回退路：

| 仓库外源 | 读取方式 | 目录整体缺失 | 单文件缺失 |
| --- | --- | --- | --- |
| ../design-mockups/mockup-home.html | existsSync(MOCK_HOME) 整体判断 | 命中回退（FALLBACK_BASE_CSS） | 命中回退 |
| ../legal-pages/{about,privacy,terms,contact}.md | legalSource() 逐文件 existsSync | 4 个全部回退为占位页 | 仅缺失文件回退，其余按真实 md 原样渲染 |

法律页为逐文件可选：如仅 terms.md 缺失，则只有 /terms/ 出占位页，
/about/ /privacy/ /contact/ 与修复前逐字节一致，四个分支互不影响。

源存在时行为与修复前一致：cssBase 仍用同一正则从 mockup 提取 <style>；
legalSource 返回原文后仍经 legalInner(m) 装配。页面模板、文案与功能代码
不随本次修复改动。

## 2. 非静默性：回退必然留下可检痕迹

- 每个回退分支都有固定可 grep 的 console.warn：
  - `[build] warning: ../design-mockups/mockup-home.html not found …`
  - `[build] warning: ../legal-pages/<name>.md not found …`
  构建日志出现任一条即证明回退被触发；一条都没有则说明全部走了真源。
- CSS 回退稿首行自带 `/* FALLBACK BASE STYLESHEET … */` 标记并随页面
  <style> 一起发布，部署产物本身可检出来源；页面保持有样式，不会产出坏页。
- 法律页占位正文自述 'Build-time fallback … not committed to the repository'
  并给出站点联系邮箱（SITE.contactEmail），不伪造任何政策条款；
  /about/ /privacy/ /terms/ /contact/ 路由、页脚与 sitemap 链接保持 200。
- 既有行为（修复前即存在、本次未改、大声失败而非静默错页）：若 mockup 存在
  但缺少 <style> 块，`match(...)[1]` 抛 TypeError 使构建失败。
- 审查发现的回退稿视觉缺口（非阻塞，详见 §6）：.wl（waitlist 弹层）样式只
  存在于已丢失的 mockup，FALLBACK_BASE_CSS 未重建；回退生效期间点击
  waitlist 链接时弹层为无样式渲染，静态页面本身不受影响。

## 3. 仓库外路径审计（scripts/build.mjs 全文扫描）

全文扫描父目录（..）引用，仅两处，均已改为可选读取：

1. join(ROOT, '..', 'design-mockups') → existsSync 守卫
2. join(ROOT, '..', 'legal-pages', name) → legalSource() 逐文件守卫

其余全部读取 / 导入均解析到仓库 ROOT 之内：src/site.config.js、src/fonts.js、
src/legal-md.mjs、src/culture.js、src/runic-map.js、src/r25.js、src/content.js、
src/unicode-map.js、src/r162.js，以及 public/（fonts、og-image.png、
favicon.ico、apple-touch-icon.png、BingSiteAuth.xml；IndexNow key 为可选，
本就带 `if (kf)` 守卫，缺失时跳过复制而非失败）与 fonts/license-manifest.md。
未发现其他仓库外依赖路径。

范围外说明：`npm run build` 先执行 scripts/r102-gen-manifest.mjs（见
package.json），该文件不在本任务可读范围（Readable 仅 scripts/build.mjs、
package.json 与 docs/shipsite/changes/build-fallback-fix/**），其仓库外安全
性由 §4 的干净构建实测兜底：若它也读取仓库外文件，构建会在该步失败并被
运行时记录。

## 4. 干净环境构建判据

环境定义：标准 CI / 干净检出（不含任何仓库外目录，即不存在
../design-mockups 与 ../legal-pages），回退路径必然被执行。

命令（package.json 定义）：`npm run build`
即 `node scripts/r102-gen-manifest.mjs && node scripts/build.mjs`。

通过判据（由运行时 / CI 执行并记录）：
1. 退出码 0；
2. 日志含 §2 所列 warning（干净环境下回退必然触发；一条 warning 都没有
   反而说明环境里混入了仓库外源，需复核）；
3. dist/ 完整产出：index.html、全部 style / culture / hub / placement 页、
   404.html、robots.txt、sitemap.xml、fonts/ 与 tool.js 等客户端脚本，
   末尾打印 `total pages: …`；
4. dist 内 4 个法律路由为 §2 所述自述占位页；其余页面样式来自
   FALLBACK_BASE_CSS 且携带标记注释。

实测结果由 shipsite-check 在本补丁之后执行并记录于平台，本文件不预写结论。

## 5. 验收对照

- 干净环境 `npm run build` 成功：判据见 §4，实测以运行时记录为准
- 无其余仓库外依赖路径：审查完成，见 §3
- 回退覆盖目录整体缺失与单文件缺失：审查完成，见 §1
- 非静默回退、不产出错误页面内容：审查完成，见 §2（含已知缺口披露）

## 6. 诚实边界（与 notes.md 一致）

两份源文件在任何分支均不存在，无法逐字恢复：干净构建产物与最近一次成功
上线版本存在两处已知差异——CSS 为按 flash-sheet token 重建的近似稿（非逐
字节一致，且未含 .wl 弹层样式）；4 个法律路由正文为占位说明页。恢复逐字
一致的唯一途径是把 ../design-mockups 与 ../legal-pages 提交进仓库，提交后
回退自动让位。其余页面（内容、文案、模板、功能）不依赖这两份源，不受影响。
