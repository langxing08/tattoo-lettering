# build-fallback-fix — notes

Task: task_defa1fb018af45789637 · Base: cb9cc4a5574a

## 根因
scripts/build.mjs 无条件读取两个从未提交进仓库的目录，CI/正式构建必然抛错：
- `../design-mockups/mockup-home.html` — 整站 `<style>` 样式底稿（墨影真源）
- `../legal-pages/{about,privacy,terms,contact}.md` — 4 个独立路由正文

## 修复（仅 scripts/build.mjs）
1. 样式底稿：`existsSync` 先行。mockup 存在 → 与旧行为逐字节一致；缺失 →
   `console.warn('[build] warning: …')` 并改用脚本内嵌 `FALLBACK_BASE_CSS`
   （按下方追加覆盖块所依赖的 flash-sheet token 重建），构建继续产出带样式页面。
2. 法律/独立页：`md()` 改为 `legalSource()` 可选读取。存在 → `legalInner(m)`
   原样渲染；缺失 → warn 并写入极简中性 fallback 页（说明正文未随仓库提交 +
   站点联系邮箱），/about/ /privacy/ /terms/ /contact/ 路由、页脚与 sitemap
   链接保持 200，不产生 404。

## 与最近一次成功上线版本的差异（诚实边界）
两份源文件在任何分支都找不到，无法逐字恢复。有源环境输出不变；无源环境（CI）
必然落到 fallback：CSS 为重建稿（接近但非逐字节一致），4 个独立路由正文为
占位说明页。恢复逐字一致的唯一途径是把两份源提交进仓库（fallback 随即自动让位）。

## 判定 fallback 是否被触发
构建日志出现 `[build] warning: ../design-mockups/mockup-home.html not found`
或 `[build] warning: ../legal-pages/<name>.md not found`。
