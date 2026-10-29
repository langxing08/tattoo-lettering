#!/usr/bin/env python3
"""R13.9 watermark implementation self-test (10 checks).

复用墨影 R13.3 verify_watermark.py 的 10/10 验证法（裁剪+3×放大 OCR、
像素带检测、隔离带零墨、对比度测量），对象从设计 SVG 换成墨界真实实现
（site-src/dist/tool.js 的 window.tlgWatermark 单元，Chrome 真渲染）：

1. 起静态服务器 serve dist/，Chrome headless 打开首页（tool.js 真实加载，含自托管 Space Mono）。
2. 页内调用 tlgWatermark.draw() 在 1200×1200 透明导出画布上绘制字形+水印
   （dark-ink / light-ink 两版 = 浅底/深底自动判定各一条）。
3. 截 PNG → OCR 右下正向 + 左上孪生旋转 180°；像素带墨量、字形-水印隔离带、对比度。
4. 断言单元入口 draw/svgGroup/inkFor/params 存在 + 亮度判定方向正确。

判据全部来自 moying-watermark-spec-v0.md（§1 D1-D6 / §4 / §6 实测口径）。
"""
import base64
import json
import subprocess
import sys
import time
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent          # site-src
DIST = ROOT / "dist"
CHROME = "/root/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome"
PORT = 8943
OUT = ROOT.parent / "build-evidence" / "r139"
OUT.mkdir(parents=True, exist_ok=True)

results, fail = [], []


def ok(cond, msg):
    (results if cond else fail).append(("PASS " if cond else "FAIL ") + msg)


# ---------------------------------------------------------------- 1. serve dist
import http.server
import socketserver


class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(DIST), **kw)

    def log_message(self, *a):
        pass


srv = socketserver.TCPServer(("127.0.0.1", PORT), H)
import threading

threading.Thread(target=srv.serve_forever, daemon=True).start()

# ---------------------------------------------------------------- 2. chrome + CDP
proc = subprocess.Popen(
    [CHROME, "--headless=new", "--no-sandbox", "--disable-gpu",
     "--remote-debugging-port=0", "--user-data-dir=/tmp/r139-chrome", "about:blank"],
    stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
ws = ""
t0 = time.time()
while time.time() - t0 < 10:
    line = proc.stderr.readline().decode("utf-8", "replace")
    if "ws://" in line:
        ws = line[line.index("ws://"):].split()[0].rstrip()
        # browser-level ws prints as ws://127.0.0.1:PORT/devtools/browser/UUID (trailing \x1b[J may glue)
        import re
        m = re.search(r"ws://[\w.:/-]+", ws)
        ws = m.group(0) if m else ws
        break
assert ws, "no chrome ws url"
sys.path.insert(0, str(ROOT / "scripts"))

import websocket  # pip: websocket-client (used by prior r1xx checks if present)

b = ws if "/devtools/browser/" in ws else ws
browser = websocket.create_connection(ws, timeout=30)
_id = 0


def bsend(method, **params):
    global _id
    _id += 1
    browser.send(json.dumps({"id": _id, "method": method, "params": params}))
    while True:
        msg = json.loads(browser.recv())
        if msg.get("id") == _id:
            return msg.get("result", msg)


tgt = bsend("Target.createTarget", url=f"http://127.0.0.1:{PORT}/")
pid = tgt["targetId"]
host = ws.split("/devtools/")[0]
page = websocket.create_connection(f"{host}/devtools/page/{pid}", timeout=60)
_pid = 0


def send(method, **params):
    global _pid
    _pid += 1
    page.send(json.dumps({"id": _pid, "method": method, "params": params}))
    while True:
        msg = json.loads(page.recv())
        if msg.get("id") == _pid:
            if "error" in msg:
                raise RuntimeError(f"{method}: {msg['error']}")
            return msg.get("result", {})


send("Runtime.enable")
send("Page.enable")
send("Network.enable")
send("Network.setBlockedURLs", urls=["*://googletagmanager.com/*", "*://google-analytics.com/*"])
send("Page.navigate", url=f"http://127.0.0.1:{PORT}/")
time.sleep(2.5)  # fonts + tool.js load


def ev(expr, await_promise=False):
    r = send("Runtime.evaluate", expression=expr, returnByValue=True, awaitPromise=await_promise)
    if r.get("exceptionDetails"):
        raise RuntimeError(r["exceptionDetails"]["text"])
    return r["result"].get("value")


# ---------------------------------------------------------------- 3. render both versions via real unit
meta = ev("""(async () => {
  const waitFont = document.fonts.load("16px 'Space Mono'").then(()=>{}).catch(()=>{});
  await waitFont;
  const WM = window.tlgWatermark;
  if (!WM) return { error: 'tlgWatermark missing' };
  const shots = {};
  for (const [name, surf] of [['dark', '#F3EEE4'], ['light', '#14120E']]) {
    const c = document.createElement('canvas'); c.width = 1200; c.height = 1200;
    const ctx = c.getContext('2d');
    ctx.fillStyle = surf; ctx.fillRect(0, 0, 1200, 1200);   // flat bg: same geometry as R13.3 spec samples
    // demo glyph block (same zone as R13.3 demo glyphs, y 230..830)
    ctx.fillStyle = surf === '#F3EEE4' ? '#14120E' : '#F3EEE4';
    ctx.font = "220px 'Cinzel Decorative', serif";
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Mia', 600, 440);
    ctx.font = "220px 'Cinzel Decorative', serif";
    ctx.save(); ctx.translate(600, 660); ctx.rotate(Math.PI); ctx.fillText('Mason', 0, 0); ctx.restore();
    const info = WM.draw(ctx, 1200, 1200, surf, null);
    shots[name] = { png: c.toDataURL('image/png'), ink: info.ink, fs: info.fontSize };
  }
  const svgG = WM.svgGroup(1200, 1200, '#F3EEE4', null);
  return {
    shots, svgG,
    hasDraw: typeof WM.draw === 'function', hasSvg: typeof WM.svgGroup === 'function',
    hasInkFor: typeof WM.inkFor === 'function',
    inkLightSurf: WM.inkFor('#F3EEE4'), inkDarkSurf: WM.inkFor('#14120E'),
    params: { text: WM.params.text, opacity: WM.params.opacity, sizeRatio: WM.params.sizeRatio,
              minSizeRatio: WM.params.minSizeRatio, lsRatio: WM.params.lsRatio,
              inkDark: WM.params.inkDark, inkLight: WM.params.inkLight, lumThreshold: WM.params.lumThreshold }
  };
})()""", await_promise=True)

if meta.get("error"):
    print("FAIL " + meta["error"]); sys.exit(1)

# save renders
paths = {}
for name, shot in meta["shots"].items():
    p = OUT / f"r139-{name}-ink-render.png"
    p.write_bytes(base64.b64decode(shot["png"].split(",", 1)[1]))
    paths[name] = p

# ---------------------------------------------------------------- 4. checks
# C1 unit entries exist
ok(meta["hasDraw"] and meta["hasSvg"] and meta["hasInkFor"], "C1 unit entry draw/svgGroup/inkFor all exposed on window.tlgWatermark")

# C2 params regression (spec D1-D5)
P = meta["params"]
ok(P["text"] == "tattooletter.site", f"C2 wm params: text={P['text']}")
ok(P["opacity"] == 0.45, f"C3 fill-opacity=0.45 (got {P['opacity']})")
ok(abs(P["sizeRatio"] - 0.03) < 1e-9 and abs(P["minSizeRatio"] - 0.025) < 1e-9,
   f"C4 size short-side 3% (got {P['sizeRatio']}) + arbitration floor 2.5% (got {P['minSizeRatio']})")

# C5 auto light/dark ink direction (threshold 0.5)
ok(meta["inkLightSurf"] == "#14120E" and meta["inkDarkSurf"] == "#F3EEE4",
   f"C5 auto ink: light surf→{meta['inkLightSurf']}, dark surf→{meta['inkDarkSurf']} (threshold {P['lumThreshold']})")

# C6 SVG group shape (spec §3 template)
g = meta["svgG"]
ok(g.startswith('<g id="tlg-watermark"') and g.count("<text") == 2 and "rotate(180 600 600)" in g
   and 'fill-opacity="0.45"' in g and "tattooletter.site" in g,
   "C6 svgGroup = spec §3 shape (g#tlg-watermark, 2 text, rotate(180 cx cy), 0.45)")


def rel_lum(rgb):
    def ch(c):
        c = c / 255
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * ch(rgb[0]) + 0.7152 * ch(rgb[1]) + 0.0722 * ch(rgb[2])


def contrast(c1, c2):
    l1, l2 = rel_lum(c1), rel_lum(c2)
    hi, lo = max(l1, l2), min(l1, l2)
    return (hi + 0.05) / (lo + 0.05)


def ocr(img, box, rotate=0):
    crop = img.crop(box)
    crop = crop.resize(((box[2] - box[0]) * 3, (box[3] - box[1]) * 3), Image.LANCZOS)
    if rotate:
        crop = crop.rotate(180)
    if crop.mode != "L":
        crop = crop.convert("L")
    # OCR bias: threshold toward ink-on-white like R13.3's invert trick
    crop = crop.point(lambda p: 255 - p if avg_dark else p)
    p = OUT / f"ocr_{box}_{rotate}.png"
    crop.save(p)
    r = subprocess.run(["tesseract", str(p), "-", "--psm", "7"], capture_output=True, text=True, timeout=60)
    return " ".join(r.stdout.split()).lower()


for name in ["dark", "light"]:
    img = Image.open(paths[name]).convert("RGB")
    avg_dark = (name == "light")

    # C7 OCR readability both corners (R13.3 method: crop + 3x + rotate)
    br = ocr(img, (640, 1100, 1190, 1200), rotate=0)
    tl = ocr(img, (10, 0, 560, 100), rotate=180)
    ok("tattooletter" in br and "tattooletter" in tl,
       f"C7 {name}-ink: OCR bottom-right='{br}' rotated-twin='{tl}'")

    # C8 watermark ink present in both corner bands
    def ink_count(box, bgc):
        cnt = 0
        for p_ in img.crop(box).getdata():
            if abs(p_[0] - bgc[0]) + abs(p_[1] - bgc[1]) + abs(p_[2] - bgc[2]) > 90:
                cnt += 1
        return cnt

    bg = (243, 238, 228) if name == "dark" else (20, 18, 14)
    wm_ink = (20, 18, 14) if name == "dark" else (243, 238, 228)
    br_cnt = ink_count((700, 1120, 1190, 1195), bg)
    tl_cnt = ink_count((10, 5, 500, 80), bg)
    ok(br_cnt > 200 and tl_cnt > 200, f"C8 {name}-ink: corner band ink px br={br_cnt} tl={tl_cnt} (>200)")

    # C9 glyph zone ∩ watermark band separation (gap strip clean = 不遮字形主体)
    gap_br = ink_count((700, 1080, 1190, 1112), bg)
    gap_tl = ink_count((10, 85, 500, 115), bg)
    ok(gap_br < 60 and gap_tl < 60, f"C9 {name}-ink: gap strips clean br={gap_br} tl={gap_tl} (<60)")

    # C10 composited contrast ≥1.6 (spec §6 measured floor)
    # sample the darkest (dark-ink) / lightest (light-ink) pixel inside the br band as the stroke px
    band = img.crop((700, 1125, 1190, 1193))
    pxs = list(band.getdata())
    if name == "dark":
        stroke = min(pxs, key=lambda p_: rel_lum(p_))
    else:
        stroke = max(pxs, key=lambda p_: rel_lum(p_))
    cr = contrast(stroke, bg)
    ok(cr >= 1.6, f"C10 {name}-ink: composited watermark contrast={cr:.2f} (≥1.6)")

print("\n".join(results))
if fail:
    print("\nFAILURES:\n" + "\n".join(fail))
    print(f"\n{len(results)} PASS / {len(fail)} FAIL")
    sys.exit(1)
print(f"\nR13.9 WATERMARK SELF-TEST PASSED ({len(results)}/{len(results)})")

json.dump({"results": results, "fail": fail,
           "params": P, "inkLightSurf": meta["inkLightSurf"], "inkDarkSurf": meta["inkDarkSurf"],
           "svgGroup": meta["svgG"]},
          open(OUT / "r139-selftest.json", "w"), indent=2, ensure_ascii=False)

proc.kill()
srv.shutdown()
