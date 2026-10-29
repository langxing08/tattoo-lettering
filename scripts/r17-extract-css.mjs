// r17-extract-css.mjs — extract the R17 CSS truth block verbatim from
// design-mockups/mockup-r17-nav.html (marker: "R17 — THE ONLY NEW CSS") and
// emit it as a build.mjs-ready JS string constant. One-off codegen; output is
// pasted into build.mjs so the shipped CSS is byte-identical to the mockup block.
import { readFileSync, writeFileSync } from 'node:fs';

const html = readFileSync(new URL('../../design-mockups/mockup-r17-nav.html', import.meta.url), 'utf8');
const m = html.match(/\/\* ===== ===== R17 — THE ONLY NEW CSS IN THIS FILE \(moying\) ===== ===== \*\/([\s\S]*?)(?=<\/style>)/);
if (!m) { console.error('R17 block not found'); process.exit(1); }
writeFileSync(new URL('./r17-css.generated.txt', import.meta.url), m[1].trim());
console.log(`extracted ${m[1].trim().length} chars`);
