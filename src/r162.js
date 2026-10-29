// r162.js — R16.2 batch-2 content data (size chart 9 + aggregates 2 = 11 pages).
// Truth sources: moyin-batch2-seo-v1.md (SEO 终稿 — all ranges/copy verbatim,
// §4.1 tables, §4.3 per-page Title/Meta/FAQ/style links) + moying-batch2-visual-v0.md
// (视觉规范 — section order, hubcard/crumbs/safety/sizebar components, wrist as
// the fully-written subpage template, §5 诚实纪律: every table carries sources,
// neck flagged thin-sourcing inline).
// price calculator 6 页已砍 (moshuai R16.2 派工口径) — not built, not in sitemap.
// Numbers are copied cell-by-cell; no new facts, no invented precision.

// ---- standard size ladder (moyin §4.1 主表, 5-source cross-check) ----
export const LADDER = [
  // name, inches, cm, sizebar %, what fits, common placements, reference object
  ['Tiny', '1 in', '2.5 cm', 12, 'A single simple symbol, an initial, very thin outlines', 'Finger, behind ear, wrist, ankle', 'Postage stamp'],
  ['Very small', '2 in', '5.1 cm', 20, 'A short word, moon phases, small linework, one simplified flower', 'Wrist, ankle, behind ear, nape, forearm', 'Matchbox'],
  ['Small', '3 in', '7.6 cm', 28, 'A readable subject plus some inner detail, short script phrases', 'Forearm, wrist, shoulder, upper back, hip', 'Bank card (short edge)'],
  ['Medium', '4 in', '10.2 cm', 36, 'A formed single subject (rose, animal head), two-line short quotes', 'Forearm, upper arm, calf, shoulder blade, thigh, chest', 'Playing card'],
  ['Medium-large', '6 in', '15.2 cm', 50, 'Subject plus background — a composed combination piece', 'Forearm, upper arm, thigh, calf, chest, ribs', 'Banknote'],
  ['Large', '8 in', '20.3 cm', 66, 'Big panels, half-sleeve sections, portraits with background', 'Upper back, chest, thigh, full forearm, ribs', 'A4 sheet (short edge)'],
  ['Extra large', '12 in', '30.5 cm', 95, 'Back statements, full sleeve wraps, hip-to-knee thigh pieces', 'Back, full sleeve, thigh', 'Ruler'],
];

// ---- session ladder (moyin §4.1 通用决策内容: minhpham/hyperinkers) ----
export const SESSION = [
  ['1 in', '15–45 min', 'Often lands on the shop minimum charge'],
  ['2–3 in', '30–90 min', 'One sitting, done'],
  ['4–6 in', '2–4 h', 'One long sitting or two short ones'],
  ['8–12 in', '8 h+', 'Multiple sessions, plan deposits accordingly'],
];

// ---- hub page (moyin §4.2) ----
export const HUB = {
  slug: 'tattoo-size-chart',
  title: 'Tattoo Size Chart by Placement – Inches & CM Guide',
  h1: 'Tattoo Size Chart',
  meta: 'How big is a 2-inch tattoo really? Size charts for wrist, chest, arm, back and more — inches and centimetres, what fits at each size.',
  sub: 'How big is a 2-inch tattoo really? Inches and centimetres for every placement — what fits at each size.',
};

// ---- 8 placement subpages (moyin §4.1 rows + §4.3 per-page specs) ----
// zones rows: [zone, size-in + cm, what works (+ sub note), sources]
export const PLACEMENTS = [
  {
    slug: 'wrist',
    name: 'Wrist',
    title: 'Wrist Tattoo Size Chart – Inches & CM Guide',
    h1: 'Wrist Tattoo Size Chart',
    meta: 'Wrist tattoos run 1–3 in (2.5–7.5 cm). Zones, word sizes and what blurs — before you ink small.',
    sub: 'Wrist tattoos run 1–3 in (2.5–7.5 cm). Zones, word sizes and what blurs — before you ink small.',
    lede: 'The wrist takes small, deliberate pieces. Typical overall range <b>1–3 in (2.5–7.5 cm)</b> — sources: tattoosai.com, hyperinkers.com, aifortattoo.com, sortra.com.',
    hcRange: 'Typical',
    inch: '1–3 in', cm: '2.5–7.5 cm',
    point: 'Inner wrist fits 1–2 in single pieces; lengthwise flows better than wide.',
    zones: [
      ['Inner wrist, single piece', '1–2 in (2.5–5 cm)', 'One word, a date, a small symbol. The flattest, most readable zone.|Lengthwise pieces flow with the arm; wide designs fight the curvature.'],
      ['Wrap (around the wrist)', '2–3 in (5–7.5 cm)', 'Quotes or bands that circle the wrist. Needs a longer, simpler design.|Past 3 in you are designing a bracelet, not a wrist tattoo.'],
      ['Side of the wrist', '1–2 in (2.5–5 cm)', 'Vertical scripts sit here best — follows the line of the tendon.'],
    ],
    decisions: [
      '<strong>Measure the flat of your wrist</strong> with a paper strip — not from a phone photo. Most people overestimate by half an inch.',
      '<strong>A word fits at 1.5–2.5 in</strong> — short first names and dates land in this band (sortra.com).',
      '<strong>Under 1 in blurs</strong> — fine strokes on the wrist are a known aging risk; keep tiny pieces to bold simple lines (aifortattoo.com).',
      '<strong>Styles that hold up small</strong> — <a href="/fine-line-tattoo-lettering/">fine-line lettering</a> for names and <a href="/numbers-tattoo-lettering/">number styles</a> for dates stay readable at wrist scale.',
    ],
    related: [
      ['ankle', 'Similar scale', 'Ankle', '1–3 in · 2.5–7.5 cm — same small-piece logic on a bonier surface.'],
      ['hand', 'Also fades fast', 'Hand', '0.5–3 in · 1–7.5 cm — bold simple linework only.'],
      [null, 'All placements', 'Size chart hub', 'The full ladder from 1-inch tiny to 12-inch statement pieces.'],
    ],
    faq: [
      ['Is it free to preview text at wrist size?', 'Yes. The lettering generator previews and copies text free, no sign-up. Print the result at real size to check it against your wrist.'],
      ['What size word fits on a wrist?', 'A short word or name fits at 1.5–2.5 inches along the inner wrist. Longer quotes need a wrap-style design at 2–3 inches.'],
      ['Will a small wrist tattoo blur over time?', 'Pieces under 1 inch with fine detail can blur as the ink settles. Bold, simple linework ages better at tiny sizes (aifortattoo.com).'],
      ['Wrist or ankle for a first small tattoo?', 'Both sit in the 1–3 in range. The wrist shows more and heals easy; the ankle is bonier but easier to hide. Compare the ankle size chart before deciding.'],
    ],
    faqLinks: [0, 3], // wrist FAQ answers allowed internal links (index → href map below)
  },
  {
    slug: 'arm',
    name: 'Arm',
    title: 'Arm Tattoo Size Chart: Forearm & Upper Arm (Inches/CM)',
    h1: 'Arm Tattoo Size Chart',
    meta: 'Forearm 3–7 in (full panel 8–12), upper arm 4–8 in — how arm curvature shapes size, plus what fits at each width.',
    sub: 'Forearm 3–7 in, upper arm 4–8 in — the most forgiving canvas, if you respect the curve.',
    lede: 'Forearm 3–7 in for single pieces (full panels 8–12 in); upper arm 4–8 in. Sources: hyperinkers.com, inkedvice.com.',
    hcRange: 'Forearm / upper arm',
    inch: '3–12 in', cm: '7.5–30 cm',
    point: 'Forearm is the most forgiving mid-size canvas; upper-arm curves distort wide designs.',
    zones: [
      ['Forearm, single piece', '3–7 in (7.5–18 cm)', 'The most forgiving mid-size canvas — flat enough for detail, long enough for scripts and quotes.'],
      ['Forearm, full panel', '8–12 in (20–30 cm)', 'Wrist-to-elbow coverage. Plan the flow around the arm, not just across it.|Wide designs fight the forearm rotation; vertical flow reads better.'],
      ['Upper arm', '4–8 in (10–20 cm)', 'Classic band and portrait territory.|The arm curves here — wide flat designs distort; wrap-around designs shine.'],
    ],
    decisions: [
      '<strong>Measure along the flat you actually have</strong> — a soft tape or paper strip along the forearm/upper-arm surface, not from a screen image (inkedvice.com).',
      '<strong>Curvature costs width</strong> — on the upper arm, a design that reads flat on paper will wrap; budget an extra inch or go vertical.',
      '<strong>Scripts run lengthwise</strong> — <a href="/ambigram-tattoo-generator/">ambigrams</a> preview both readings for forearm pieces and <a href="/cursive-tattoo-lettering/">cursive lettering</a> flows best along the arm line.',
      '<strong>Under 1 in blurs</strong> — keep tiny inner-forearm pieces to bold simple lines (aifortattoo.com).',
    ],
    related: [
      ['chest', 'Bigger canvas', 'Chest', '3–15 in · 7.5–38 cm — single pieces through full panels.'],
      ['hand', 'Also on the arm chain', 'Hand', '0.5–3 in · 1–7.5 cm — bold simple linework only.'],
      [null, 'All placements', 'Size chart hub', 'The full ladder from 1-inch tiny to 12-inch statement pieces.'],
    ],
    faq: [
      ['Is it free to preview text at arm size?', 'Yes. The lettering generator previews and copies text free, no sign-up. Print the result at real size to check it against your arm.'],
      ['What size tattoo fits on a forearm?', 'Single forearm pieces run 3–7 inches (7.5–18 cm); wrist-to-elbow panels 8–12 inches. Vertical scripts flow better than wide flat designs.'],
      ['Do upper-arm tattoos distort?', 'The upper arm is a curve: wide flat designs wrap and lose their proportions. Wrap-around or vertical designs hold their shape better there.'],
      ['How big is a full forearm panel?', 'A full forearm panel runs 8–12 inches (20–30 cm) — typically more than one sitting. Plan deposits accordingly.'],
    ],
    faqLinks: [],
  },
  {
    slug: 'chest',
    name: 'Chest',
    title: 'Chest Tattoo Size Chart – Inches & CM Guide',
    h1: 'Chest Tattoo Size Chart',
    meta: 'Chest pieces run 3–6 in single, 6–10 typical, 12–15 full panel. What fits, sternum caveats, and lettering sizes.',
    sub: 'Single pieces 3–6 in, full panels 12–15 in — with the sternum caveats.',
    lede: 'Single pieces 3–6 in, typical chest work 6–10 in, full panels 12–15 in. Sources: hyperinkers.com, savedtattoo.com, tattoodesignpro.com.',
    hcRange: 'Single → full panel',
    inch: '3–15 in', cm: '7.5–38 cm',
    point: 'Single pieces 3–6 in, full panels 12–15 in; sternum area hurts more and holds less detail.',
    zones: [
      ['Single chest piece', '3–6 in (7.5–15 cm)', 'One formed subject or a short word — sits clean on the upper-pectoral flat.'],
      ['Typical chest work', '6–10 in (15–25 cm)', 'Quote bars, symmetrical chest pieces, subject-plus-detail compositions.'],
      ['Full chest panel', '12–15 in (30–38 cm)', 'Collarbone-to-ribcage coverage.|The sternum area hurts more and holds less detail — big panels get planned around it.'],
    ],
    decisions: [
      '<strong>Measure across both flats</strong> — chest pieces span two differently-shaped planes; a paper strip template beats a rectangle.',
      '<strong>Sternum costs detail</strong> — over the sternum the skin is thin and tender: big bold elements survive there, fine detail does not.',
      '<strong>Big words want big letters</strong> — <a href="/old-english-tattoo-lettering/">Old English lettering</a> keeps single words readable at chest scale.',
      '<strong>Bigger means longer means pricier</strong> — full panels take multiple sessions; plan deposits accordingly.'],
    related: [
      ['back', 'Bigger canvas', 'Back', '8–24 in · 20–60 cm — half coverage through full back pieces.'],
      ['arm', 'Same session planning', 'Arm', '3–12 in · 7.5–30 cm — forearm panels and upper-arm wraps.'],
      [null, 'All placements', 'Size chart hub', 'The full ladder from 1-inch tiny to 12-inch statement pieces.'],
    ],
    faq: [
      ['Is it free to preview text at chest size?', 'Yes. The lettering generator previews and copies text free, no sign-up. Print the result at real size to check it against your chest.'],
      ['What size tattoo fits on a chest?', 'Single chest pieces fit at 3–6 inches, typical chest work runs 6–10 inches, and full panels span 12–15 inches (30–38 cm).'],
      ['Why is sternum tattoo detail limited?', 'The skin over the sternum is thin and the area is more painful — fine detail holds worse there, so big bold elements work better.'],
      ['How long does a full chest panel take?', 'Full chest panels (12–15 in) almost always take multiple sessions. Budget deposits and healing time between sittings.'],
    ],
    faqLinks: [],
  },
  {
    slug: 'neck',
    name: 'Neck',
    title: 'Neck Tattoo Size Chart – Inches & CM Guide',
    h1: 'Neck Tattoo Size Chart',
    meta: 'Side of neck 2–4 in, back 1–3 in, behind ear 0.5–2 in. Thin public sourcing — honest ranges before you ink the neck.',
    sub: 'Side of neck 2–4 in, back 1–3 in, behind ear 0.5–2 in — honest ranges, thin sourcing flagged.',
    lede: 'Side of neck 2–4 in, back of neck 1–3 in, behind ear 0.5–2 in — from three sources (tattoosai.com, savedtattoo.com, dermdude.com); treat as guidance, not hard limits.',
    hcRange: 'Side / back / ear',
    inch: '0.5–4 in', cm: '1–10 cm',
    point: 'Side of neck 2–4 in, back 1–3 in, behind ear 0.5–2 in. Fewer public sources — treat as guidance.',
    zones: [
      ['Side of the neck', '2–4 in (5–10 cm)', 'The largest neck zone — vertical scripts and small subjects sit along it.'],
      ['Back of the neck', '1–3 in (2.5–7.5 cm)', 'Flat and hideable under hair or a collar; a classic first-spot for small pieces.'],
      ['Behind the ear', '0.5–2 in (1–5 cm)', 'Tiny symbols and initials only.|Fewer public sources for neck sizing — treat these ranges as guidance, not hard limits.'],
    ],
    decisions: [
      '<strong>Fewer public sources</strong> — neck ranges come from three guides (tattoosai, savedtattoo, dermdude); treat them as guidance, not hard limits.',
      '<strong>Behind the ear goes tiny or not at all</strong> — under 1 in, fine detail blurs within a few years (aifortattoo.com).',
      '<strong>Thin lines read best small</strong> — <a href="/fine-line-tattoo-lettering/">fine-line lettering</a> keeps names and dates delicate at neck scale.',
      '<strong>Measure with head posture</strong> — neck skin moves with head turns; check the design sitting, not just standing.'],
    related: [
      ['hand', 'Also fades fast', 'Hand', '0.5–3 in · 1–7.5 cm — bold simple linework only.'],
      ['back', 'Bigger canvas', 'Back', '8–24 in · 20–60 cm — half coverage through full back pieces.'],
      [null, 'All placements', 'Size chart hub', 'The full ladder from 1-inch tiny to 12-inch statement pieces.'],
    ],
    faq: [
      ['Is it free to preview text at neck size?', 'Yes. The lettering generator previews and copies text free, no sign-up. Print the result at real size to check it against your neck.'],
      ['What size tattoo fits on the side of a neck?', 'Side-of-neck pieces run 2–4 inches (5–10 cm); the back of the neck fits 1–3 inches and behind the ear 0.5–2 inches.'],
      ['Are these neck ranges exact?', 'Fewer public guides cover neck sizing — these ranges come from three sources and are guidance, not hard limits.'],
      ['What size works behind the ear?', 'Behind the ear fits 0.5–2 inches (1–5 cm): tiny symbols and initials. Fine detail under 1 inch blurs over time, so keep it bold and simple.'],
    ],
    faqLinks: [],
  },
  {
    slug: 'back',
    name: 'Back',
    title: 'Back Tattoo Size Chart – Inches & CM Guide',
    h1: 'Back Tattoo Size Chart',
    sub: 'Half coverage 8–12 in, a full back piece 18×24 in — plan multiple sessions.',
    meta: 'Half-back coverage runs 8–12 in; a full back piece 18×24 in. Session math and bold styles that hold at scale.',
    lede: 'Half coverage 8–12 in (20–30 cm); a full back piece 18×24 in (45×60 cm). Source: hyperinkers.com.',
    hcRange: 'Half → full',
    inch: '8–24 in', cm: '20–60 cm',
    point: 'Half coverage 8–12 in; a full back piece at 18×24 in almost always takes multiple sessions.',
    zones: [
      ['Half coverage (upper or lower)', '8–12 in (20–30 cm)', 'Big single subjects with background — shoulder blades or lower-back flats.'],
      ['Full back piece', '18×24 in (45×60 cm)', 'Statement scale, edge to edge.|Almost always multiple sessions — plan deposits and healing weeks, not days.'],
    ],
    decisions: [
      '<strong>Multiple sessions are the norm</strong> — a full back at 18×24 in is an 8h+ total commitment across sittings (minhphamtattoo.com / hyperinkers.com).',
      '<strong>Map the spine</strong> — center designs follow the spine line; measure both halves symmetric from it, not from the edge of a ruler photo.',
      '<strong>Bold styles hold at scale</strong> — <a href="/chicano-tattoo-lettering/">Chicano script</a> and <a href="/tribal-tattoo-lettering/">tribal lettering</a> carry big boards without going noisy.',
      '<strong>Preview real-size before committing</strong> — print your text at final scale and tape it up before session one.'],
    related: [
      ['chest', 'Same big-canvas planning', 'Chest', '3–15 in · 7.5–38 cm — single pieces through full panels.'],
      ['leg', 'Also carries long pieces', 'Leg', '4–12 in · 10–30 cm — thigh 6–12, calf 4–8.'],
      [null, 'All placements', 'Size chart hub', 'The full ladder from 1-inch tiny to 12-inch statement pieces.'],
    ],
    faq: [
      ['Is it free to preview text at back size?', 'Yes. The lettering generator previews and copies text free, no sign-up. Print the result at real size to check it against your back.'],
      ['How big is a half-coverage back piece?', 'Half-back coverage runs 8–12 inches (20–30 cm) — big single subjects with background across the shoulder blades or lower back.'],
      ['How many sessions does a full back piece take?', 'A full back piece at 18×24 in (45×60 cm) almost always takes multiple sessions of 8 hours or more in total.'],
      ['What lettering styles work on a big back piece?', 'Bold scripts like Chicano and tribal-style lettering carry large boards without losing readability — thin lines vanish at statement scale.'],
    ],
    faqLinks: [],
  },
  {
    slug: 'leg',
    name: 'Leg',
    title: 'Leg Tattoo Size Chart: Thigh & Calf (Inches/CM)',
    h1: 'Leg Tattoo Size Chart',
    meta: 'Thigh 6–12 in carries long compositions; calf 4–8 in suits vertical pieces. Ranges, curves and session math.',
    sub: 'Thigh 6–12 in, calf 4–8 in — long compositions live here.',
    lede: 'Thigh 6–12 in (15–30 cm) carries long compositions; calf 4–8 in (10–20 cm) suits vertical pieces. Source: hyperinkers.com.',
    hcRange: 'Thigh / calf',
    inch: '4–12 in', cm: '10–30 cm',
    point: 'Thigh 6–12 in carries long compositions; calf 4–8 in suits vertical pieces.',
    zones: [
      ['Thigh', '6–12 in (15–30 cm)', 'The body&rsquo;s best canvas for long compositions — hip-to-knee pieces live here.'],
      ['Calf', '4–8 in (10–20 cm)', 'Vertical pieces follow the muscle line.|Wide designs wrap the curve — plan the wrap, not just the front face.'],
    ],
    decisions: [
      '<strong>Thigh is the long-form canvas</strong> — 10-inch-class quote bars and hip-to-knee compositions fit here (hyperinkers.com).',
      '<strong>Calf curves like the upper arm</strong> — vertical flows; wide flat designs wrap and distort.',
      '<strong>Wrap styles for cylinders</strong> — <a href="/celtic-tattoo-lettering/">Celtic lettering</a> and <a href="/tribal-tattoo-lettering/">tribal lettering</a> read well circling the leg line.',
      '<strong>Measure seated and standing</strong> — leg muscle changes shape with posture; check both.'],
    related: [
      ['ankle', 'Small-piece end of the leg', 'Ankle', '1–3 in · 2.5–7.5 cm — bone-close and detail-limited.'],
      ['back', 'Also carries long pieces', 'Back', '8–24 in · 20–60 cm — half coverage through full back pieces.'],
      [null, 'All placements', 'Size chart hub', 'The full ladder from 1-inch tiny to 12-inch statement pieces.'],
    ],
    faq: [
      ['Is it free to preview text at leg size?', 'Yes. The lettering generator previews and copies text free, no sign-up. Print the result at real size to check it against your leg.'],
      ['What size tattoo fits on a thigh?', 'Thigh pieces run 6–12 inches (15–30 cm) — long compositions and hip-to-knee statement pieces fit the thigh.'],
      ['What about the calf?', 'Calf pieces run 4–8 inches (10–20 cm) and suit vertical designs that follow the muscle line.'],
      ['Do leg tattoos distort?', 'Wide flat designs wrap the calf curve and lose proportions. Vertical or wrap-around designs hold their shape better.'],
    ],
    faqLinks: [],
  },
  {
    slug: 'hand',
    name: 'Hand',
    title: 'Hand & Finger Tattoo Size Chart – Inches & CM',
    h1: 'Hand &amp; Finger Tattoo Size Chart',
    meta: 'Back of hand 1–3 in, fingers 0.5–1.5 in. The fastest-fading spot on the body — bold simple lines only.',
    sub: 'Back of hand 1–3 in, fingers 0.5–1.5 in — fastest-fading spot, bold lines only.',
    lede: 'Back of hand 1–3 in (2.5–7.5 cm), fingers 0.5–1.5 in (1–4 cm) — the fastest-fading placement on the body. Sources: tattoosai.com, aifortattoo.com, dermdude.com.',
    hcRange: 'Hand / finger',
    inch: '0.5–3 in', cm: '1–7.5 cm',
    point: 'Back of hand 1–3 in, fingers 0.5–1.5 in. Fastest-fading spot — simple bold lines only.',
    zones: [
      ['Back of the hand', '1–3 in (2.5–7.5 cm)', 'Small flat-ish zone; visible always — design for public reading.'],
      ['Fingers', '0.5–1.5 in (1–4 cm)', 'Initials and tiny symbols only.|Fastest-fading skin on the body — expect touch-ups and go bold.'],
    ],
    decisions: [
      '<strong>Fades fastest, everywhere</strong> — hands shed ink sooner than any other spot (tattoosai / aifortattoo / dermdude); plan for touch-ups.',
      '<strong>Bold beats fine, always</strong> — at these sizes fine detail is gone within a few years; <a href="/tribal-tattoo-lettering/">tribal-style bold lettering</a> holds best.',
      '<strong>Knuckles are letter slots</strong> — one letter per knuckle reads as a word; that is the whole budget.',
      '<strong>Measure around motion</strong> — fingers bend; check the design on a closed fist too.'],
    related: [
      ['wrist', 'Also small-scale', 'Wrist', '1–3 in · 2.5–7.5 cm — the classic small-piece placement.'],
      ['neck', 'Also fades fast', 'Neck', '0.5–4 in · 1–10 cm — side, back and behind-ear zones.'],
      [null, 'All placements', 'Size chart hub', 'The full ladder from 1-inch tiny to 12-inch statement pieces.'],
    ],
    faq: [
      ['Is it free to preview text at hand size?', 'Yes. The lettering generator previews and copies text free, no sign-up. Print the result at real size to check it against your hand.'],
      ['What size tattoo fits on the back of a hand?', 'Back-of-hand pieces run 1–3 inches (2.5–7.5 cm); fingers fit 0.5–1.5 inches (1–4 cm).'],
      ['Do hand tattoos fade faster?', 'Yes — hands are the fastest-fading placement on the body. Bold simple linework ages best; expect touch-ups.'],
      ['What works on fingers?', 'Initials and tiny symbols at 0.5–1.5 inches. One letter per knuckle reads as a word; fine detail fades within a few years.'],
    ],
    faqLinks: [],
  },
  {
    slug: 'ankle',
    name: 'Ankle',
    title: 'Ankle Tattoo Size Chart – Inches & CM Guide',
    h1: 'Ankle Tattoo Size Chart',
    meta: 'Ankle tattoos run 1–3 in (2.5–7.5 cm). Bone sits close to the skin — size and fine detail are both limited.',
    sub: '1–3 in, bone-close and detail-limited — before you ink the ankle.',
    lede: 'Typical ankle range <b>1–3 in (2.5–7.5 cm)</b>. Sources: tattoosai.com, hyperinkers.com.',
    hcRange: 'Typical',
    inch: '1–3 in', cm: '2.5–7.5 cm',
    point: 'Bone sits close to the skin: both size and fine detail are limited.',
    zones: [
      ['Ankle band (around)', '1–3 in (2.5–7.5 cm)', 'Thin bands circle the ankle bone — the classic ankle piece.|Bone sits close to the skin: both size and fine detail are limited.'],
      ['Ankle flat (inner/outer)', '1–2 in (2.5–5 cm)', 'Small symbols, initials, tiny scripts sit on the flats either side of the bone.'],
    ],
    decisions: [
      '<strong>Bone limits both size and detail</strong> — the ankle has little flesh; big or fine-detailed pieces both fight the surface (tattoosai / hyperinkers).',
      '<strong>Small means bold</strong> — under 1 in, fine detail blurs within a few years (aifortattoo.com); keep it simple.',
      '<strong>Numbers live well here</strong> — <a href="/numbers-tattoo-lettering/">number styles</a> for dates and <a href="/celtic-tattoo-lettering/">Celtic lettering</a> bands read well at ankle scale.',
      '<strong>Wrist comparison</strong> — same 1–3 in class as the wrist, but bonier and easier to hide.'],
    related: [
      ['wrist', 'Same scale class', 'Wrist', '1–3 in · 2.5–7.5 cm — the classic small-piece placement.'],
      ['leg', 'Bigger leg canvas', 'Leg', '4–12 in · 10–30 cm — thigh 6–12, calf 4–8.'],
      [null, 'All placements', 'Size chart hub', 'The full ladder from 1-inch tiny to 12-inch statement pieces.'],
    ],
    faq: [
      ['Is it free to preview text at ankle size?', 'Yes. The lettering generator previews and copies text free, no sign-up. Print the result at real size to check it against your ankle.'],
      ['What size tattoo fits on an ankle?', 'Ankle pieces run 1–3 inches (2.5–7.5 cm) — thin bands around the bone or small symbols on the flats either side.'],
      ['Why is ankle detail limited?', 'The bone sits close to the skin — there is little flesh to work with, so both size and fine detail are limited.'],
      ['Wrist or ankle for a first small tattoo?', 'Both sit in the 1–3 in range. The wrist shows more and heals easy; the ankle is bonier but easier to hide. Compare the wrist size chart before deciding.'],
    ],
    faqLinks: [3],
  },
];

// wrist/ankle cross FAQ links: [pageIndex, url] — applied by build on faqLinks indexes
export const FAQ_LINK_MAP = {
  wrist: { 0: ['/', 'lettering generator'], 3: ['/tattoo-size-chart/ankle/', 'ankle size chart'] },
  ankle: { 0: ['/', 'lettering generator'], 3: ['/tattoo-size-chart/wrist/', 'wrist size chart'] },
};

// ---- /lettering-styles/ (moyin §2 + moying §2.3) ----
export const STYLES_HUB = {
  slug: 'lettering-styles',
  // R23a: 8→11 — hub table gains typewriter/graffiti/handwriting rows (moyin §1/§2 入链)
  title: 'Tattoo Lettering Styles: 11 Types, Fonts & Free Preview',
  h1: 'Tattoo Lettering Styles',
  meta: 'Compare 11 tattoo lettering styles — cursive, Old English, Chicano, Celtic, tribal and more — and preview your own text in each one, free.',
  sub: 'Compare 11 lettering styles — cursive, Old English, Chicano, Celtic, tribal and more — and preview your own text in each, free.',
};
export const STYLES8 = [ // R23a: name kept for reference compat; now 11 rows
  // name, href, pitch, fonts (moying placeholder, whitelist pending), best-for, look
  ['Cursive', '/cursive-tattoo-lettering/', 'Flowing connected strokes — the most-asked-for name script.', 'From the site cursive set', 'Names, dates, short phrases', 'Flowing, connected, rounded'],
  ['Calligraphy', '/calligraphy-tattoo-lettering/', 'Formal weighted strokes with flourishes for quotes and memorials.', 'From the site calligraphy set', 'Quotes, memorial text', 'Formal, weighted, flourished'],
  ['Old English', '/old-english-tattoo-lettering/', 'Heavy blackletter with real impact on single words.', 'Unifraktur family', 'Bold single words, names', 'Heavy blackletter, dense'],
  ['Fine Line', '/fine-line-tattoo-lettering/', 'Thin single-needle minimalism for small names and dates.', 'Single-line script set', 'Small names, dates, minimal text', 'Thin, minimal, precise'],
  ['Chicano', '/chicano-tattoo-lettering/', 'Bold West-Coast script with deep cultural roots.', 'From the site chicano set', 'Names, homage phrases', 'Bold script, strong shading'],
  ['Celtic', '/celtic-tattoo-lettering/', 'Rounded uncial and insular forms from the Irish tradition.', 'From the site celtic set', 'Words with heritage character', 'Rounded, classical, insular'],
  ['Numbers', '/numbers-tattoo-lettering/', 'Dedicated numeral shapes — blackletter, roman, script digits.', 'Number subsets', 'Dates, years, jersey numbers', 'Per-style digit forms'],
  ['Tribal', '/tribal-tattoo-lettering/', 'Heavy black band-like strokes that stay readable as short words.', 'Bold display set (named as-is)', 'Short bold words', 'Bold, banded, graphic'],
  // R23a rows (moyin §1/§2 — fonts named from the verified whitelist, §7 license evidence)
  ['Typewriter', '/typewriter-tattoo-lettering/', 'Monospaced, machine-set letters — dates and quotes that line up.', 'Courier Prime, Special Elite', 'Dates, quotes, initials', 'Monospaced, vintage, literary'],
  ['Graffiti', '/graffiti-tattoo-lettering/', 'Street-writing energy — tags, bubbles and wildstyle shapes.', 'Sedgwick Ave, Bungee', 'Big words, names, forearms', 'Thick, bold, interlocking'],
  ['Handwriting', '/handwriting-tattoo-lettering/', 'Everyday personal writing — or a loved one\u2019s real hand.', 'Caveat, Kalam', 'Signatures, short notes', 'Loose, personal, print-like'],
];
export const STYLES_FAQ = [
  ['Which tattoo lettering style is most popular?', 'Cursive and Old English are the most searched and most requested styles year after year — one for names, the other for bold words.'],
  ['Which style works best for a small tattoo?', 'Fine-line and single-line scripts stay readable at small sizes. Under one inch even they blur — see the wrist size chart.'],
  ['What is the difference between cursive and calligraphy lettering?', 'Cursive is everyday connected handwriting; calligraphy uses weighted, deliberately formed strokes with flourishes. Cursive for names, calligraphy for formal quotes.'],
  ['Can I preview all 11 styles with my own text?', 'Yes — every card above links to the generator preset to that style. Previewing, copying and downloading are free, no sign-up.'],
  ['Are these fonts free to use?', 'Previewing and copying text on this site is free. Check each style page for what the free exports include.'],
];

// ---- /writing-systems/ (moyin §3 + moying §2.4) ----
export const SYSTEMS_HUB = {
  slug: 'writing-systems',
  title: 'Tattoo Writing Systems & Ambigrams – Verified Text Only',
  h1: 'Tattoo Writing Systems &amp; Ambigrams',
  // R27 W3 (t_74caf335): +Korean Hangul +Greek letters in the listing (148 chars, ≤175)
  meta: 'Chinese hanzi, kanji, Korean Hangul, Greek letters, Arabic calligraphy, runes and ambigrams — bring verified text; we render, we don\u2019t translate it.',
  sub: 'Chinese hanzi, kanji, Korean Hangul, Greek letters, Arabic calligraphy, runes and ambigrams — bring verified text; we render, we don&rsquo;t translate it.',
};
export const SYSTEMS5 = [ // R23a: +Morse code row (moyin §6) — 6 cards now
  ['Chinese hanzi', '/chinese-tattoo-generator/', 'Meaning-dense characters where one stroke changes the word.', 'Bring confirmed characters; we render them in Song, Kai, seal and script styles.'],
  ['Japanese kanji', '/kanji-tattoo-generator/', 'Shared-character script — character choice and stroke count matter.', 'Bring verified kanji; the tool renders them, it never converts English.'],
  // R27 W1 (t_74caf335): +Korean Hangul (after kanji) +Greek letters (before Arabic) — 8 cards
  ['Korean Hangul', '/korean-tattoo-generator/', 'A 1443 alphabet that stacks letters into syllable blocks.', 'Type Hangul or romanized Korean; transliteration suggestions stay suggestions — verify with a native speaker.'],
  ['Greek letters', '/greek-tattoo-generator/', 'The 24-letter alphabet behind ΑΩ and fraternity combinations.', 'A letter panel for verified combinations — letters, not translated phrases.'],
  ['Arabic calligraphy', '/arabic-tattoo-generator/', 'Right-to-left flowing script where dots carry meaning.', 'Bring verified text from a native reader; rendering handles the RTL joinery.'],
  ['Elder Futhark runes', '/viking-tattoo-generator/', 'The runic alphabet of the Viking Age.', 'Not a translation — the converter maps letters to runes and says so on the page.'],
  ['Morse code', '/morse-code-tattoo-generator/', 'Names and dates as dots and dashes — quiet, coded ink.', 'A modern encoding: every letter maps to one exact sequence, verifiable on the page.'],
  ['Ambigrams (bonus)', '/ambigram-tattoo-generator/', 'One design, two readings — flip it and a second name appears.', 'Not a writing system: a two-name typographic design, generated from your pair.'],
];
export const SYSTEMS_TABLE = [
  ['Chinese hanzi', 'Confirmed characters from a native speaker', 'Song / Kai / seal / script styles', 'A native reader or your artist'],
  ['Japanese kanji', 'Verified kanji selection', 'Rendered as-chosen, no conversion', 'A Japanese reader or your artist'],
  // R27 W2 (t_74caf335): +Korean +Greek rows
  ['Korean Hangul', 'Verified Hangul (romanization suggestions are candidates only)', 'Brush, pen and serif Hangul presets', 'A native Korean speaker'],
  ['Greek letters', 'Your own letter combination', 'Classical serif and display Greek presets', 'The letter panel — we preset no organization'],
  ['Arabic', 'Verified right-to-left text', 'Naskh, Kufi and other shipped styles', 'A native reader — dots change words'],
  ['Elder Futhark', 'Plain Latin letters', 'Letter-to-rune mapping (not translation)', 'The mapping table on the Viking page'],
  ['Morse code', 'Any name, date or word', 'Standard dot-and-dash encoding, letter by letter', 'The letter-to-code table on the Morse page'],
  ['Ambigram', 'Two names', 'One flippable design, two readings', 'Read it both ways before inking'],
];
export const SYSTEMS_FAQ = [
  ['Will this site translate my text into Chinese, Arabic or runes?', 'No. This site renders text you bring in those scripts — it does not translate English into them. Translation for a tattoo must be verified by a native speaker.'],
  ['How do I get verified text for my tattoo?', 'Ask a native speaker of the language, or work from a source you can confirm with your artist. Bring that exact text to the generator.'],
  ['Is the Viking rune conversion a translation?', 'No. It maps each Latin letter to a rune by sound-alike rules — an approximation, not a translation of meaning. The mapping is shown on the Viking page.'],
  ['Which writing system suits a name tattoo?', 'Two names read well as an ambigram. A single name in hanzi or kanji works only with verified characters — names do not transliterate automatically.'],
  ['Are these free to preview?', 'Yes — every system page previews your text free, no sign-up, like the rest of this site.'],
];

export const SIZE_FAQ = [
  ['How is tattoo size measured?', 'By the design&rsquo;s longest edge — height or width, whichever is greater. A 2-inch tattoo measures 2 inches at its longest side.'],
  ['How many cm is a 3-inch tattoo?', '7.6 cm. One inch equals 2.54 cm, so 3 × 2.54 = 7.62, rounded to 7.6 cm on charts.'],
  ['What size tattoo can fit on a wrist?', 'Most wrist pieces run 1–3 inches (2.5–7.5 cm). The wrist size chart breaks down inner wrist vs wrap sizes.'],
  ['Does tattoo size affect how much it costs?', 'Yes — size drives session time, and time drives price. Bigger pieces take longer sittings, and long sittings cost more.'],
  ['What happens if a tattoo is too small?', 'Fine detail under 1 inch can blur as the ink settles over the years. Artists recommend keeping tiny pieces to bold, simple linework.'],
];
