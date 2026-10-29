#!/usr/bin/env python3
"""R13.9 watermark implementation self-test part 2 — OCR + pixel checks.

Input: build-evidence/r139/r139-{dark,light}-ink-render.png + r139-meta.json
(rendered by r139-watermark-render.mjs through the REAL window.tlgWatermark unit).

Method = 墨影 R13.3 verify_watermark.py 的 10/10 验证法:
crop + 3x upscale OCR (right-bottom upright, top-left twin rotated 180),
corner-band ink pixel counts, glyph/watermark gap-strip separation,
composited contrast vs surface. Criteria from moying-watermark-spec-v0.md §1/§4/§6.
"""
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image

OUT = Path(__file__).resolve().parent.parent.parent / "build-evidence" / "r139"
meta = json.loads((OUT / "r139-meta.json").read_text())

results, fail = [], []


def ok(cond, msg):
    (results if cond else fail).append(("PASS " if cond else "FAIL ") + msg)


# C1 unit entries exposed
ok(meta["hasDraw"] and meta["hasSvg"] and meta["hasInkFor"],
   "C1 unit entry: draw/svgGroup/inkFor all exposed on window.tlgWatermark")

# C2-C4 params regression (spec D1-D5, draft A)
P = meta["params"]
ok(P["text"] == "tattooletter.site", f"C2 text = tattooletter.site (got {P['text']!r})")
ok(P["opacity"] == 0.45, f"C3 fill-opacity = 0.45 (got {P['opacity']})")
ok(abs(P["sizeRatio"] - 0.03) < 1e-9 and abs(P["minSizeRatio"] - 0.025) < 1e-9,
   f"C4 size = short side x3% (got {P['sizeRatio']}) with 2.5% arbitration floor (got {P['minSizeRatio']})")

# C5 auto light/dark ink direction (threshold 0.5)
ok(meta["inkLightSurf"] == "#14120E" and meta["inkDarkSurf"] == "#F3EEE4",
   f"C5 auto ink: light surf -> {meta['inkLightSurf']}, dark surf -> {meta['inkDarkSurf']} (threshold {P['lumThreshold']})")

# C6 SVG group shape (spec §3 template)
g = meta["svgG"]
ok(g.startswith('<g id="tlg-watermark"') and g.count("<text") == 2
   and "rotate(180 600 600)" in g and 'fill-opacity="0.45"' in g and "tattooletter.site" in g,
   "C6 svgGroup = spec §3 shape (g#tlg-watermark, 2 <text>, rotate(180 cx cy), fill-opacity 0.45)")


def rel_lum(rgb):
    def ch(c):
        c = c / 255
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * ch(rgb[0]) + 0.7152 * ch(rgb[1]) + 0.0722 * ch(rgb[2])


def contrast(c1, c2):
    l1, l2 = rel_lum(c1), rel_lum(c2)
    hi, lo = max(l1, l2), min(l1, l2)
    return (hi + 0.05) / (lo + 0.05)


def ocr(img, box, invert, rotate=0):
    crop = img.crop(box).resize(((box[2] - box[0]) * 3, (box[3] - box[1]) * 3), Image.LANCZOS)
    if rotate:
        crop = crop.rotate(180)
    crop = crop.convert("L")
    crop = crop.point(lambda p: 255 - p if invert else p)  # bias ink-on-white like R13.3
    p = OUT / f"ocr_{'inv' if invert else 'n'}_{box[0]}_{box[1]}_{rotate}.png"
    crop.save(p)
    r = subprocess.run(["tesseract", str(p), "-", "--psm", "7"], capture_output=True, text=True, timeout=60)
    return " ".join(r.stdout.split()).lower()


for name in ["dark", "light"]:
    img = Image.open(OUT / f"r139-{name}-ink-render.png").convert("RGB")
    invert = (name == "light")  # light ink on dark surface → invert for OCR bias

    # C7 OCR readability, both corners (R13.3 method)
    br = ocr(img, (640, 1100, 1190, 1200), invert)
    tl = ocr(img, (10, 0, 560, 100), invert, rotate=180)
    ok("tattooletter" in br and "tattooletter" in tl,
       f"C7 {name}-ink OCR: bottom-right='{br}' rotated-twin='{tl}'")

    # C8 watermark ink present in both corner bands
    bg = (243, 238, 228) if name == "dark" else (20, 18, 14)

    def ink_count(box):
        cnt = 0
        for p_ in img.crop(box).getdata():
            if abs(p_[0] - bg[0]) + abs(p_[1] - bg[1]) + abs(p_[2] - bg[2]) > 90:
                cnt += 1
        return cnt

    br_cnt = ink_count((700, 1120, 1190, 1195))
    tl_cnt = ink_count((10, 5, 500, 80))
    ok(br_cnt > 200 and tl_cnt > 200, f"C8 {name}-ink corner band ink px: br={br_cnt} tl={tl_cnt} (>200)")

    # C9 glyph zone / watermark band separation (不遮字形主体 red line)
    gap_br = ink_count((700, 1080, 1190, 1112))
    gap_tl = ink_count((10, 85, 500, 115))
    ok(gap_br < 60 and gap_tl < 60, f"C9 {name}-ink gap strips clean: br={gap_br} tl={gap_tl} (<60)")

    # C10 composited watermark contrast ≥ 1.6 (spec §6 measured floor)
    band = img.crop((700, 1125, 1190, 1193))
    pxs = list(band.getdata())
    stroke = min(pxs, key=rel_lum) if name == "dark" else max(pxs, key=rel_lum)
    cr = contrast(stroke, bg)
    ok(cr >= 1.6, f"C10 {name}-ink composited contrast = {cr:.2f} (>=1.6)")

print("\n".join(results))
if fail:
    print("\nFAILURES:\n" + "\n".join(fail))
    print(f"\n{len(results)} PASS / {len(fail)} FAIL")
    sys.exit(1)
print(f"\nR13.9 WATERMARK SELF-TEST PASSED ({len(results)}/{len(results)})")
json.dump({"results": results, "fail": fail, "params": P,
           "inkLightSurf": meta["inkLightSurf"], "inkDarkSurf": meta["inkDarkSurf"]},
          open(OUT / "r139-selftest.json", "w"), indent=2)
