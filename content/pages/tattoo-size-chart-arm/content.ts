export type ContentSection = {
  heading: string;
  paragraphs: string[];
  table?: { columns: string[]; rows: string[][] };
  // Optional per-section callout: rendered as its own paragraph ending in an
  // on-site link, used to send readers to the font generator with the width
  // they measured.
  cta?: { text: string; label: string; href: string };
};

export const meta = {
  title: "Arm Tattoo Size Chart: Forearm and Upper Arm Lettering Sizes",
  description:
    "A practical arm tattoo size chart in centimeters and inches: forearm tattoo size for single words and full wraps, upper arm tattoo size and how curvature affects wide lettering, how to measure arm length and circumference, everyday reference objects like coins and banknotes, pain and healing notes for each spot, and how to print a true-size preview before you commit.",
};

export const lastModified = "2026-12-15";

export const hero = {
  heading: "Arm Tattoo Size Chart: How Big Should Your Forearm or Upper Arm Lettering Be?",
  subheading:
    "Real forearm tattoo size and upper arm tattoo size ranges in centimeters and inches for single words, dates, phrases and full wraps — plus how to measure length and circumference on your own arm, gauge size with coins and banknotes, and print a true-size preview you can tape on before booking.",
  cta: {
    label: "Print your wording at true size and try it on your arm",
    href: "/tattoo-design-generator",
  },
};

export const intro = {
  heading: "Using This Arm Tattoo Size Chart",
  paragraphs: [
    "The arm is the most common placement for lettering, and it is also the placement where size guesses go wrong most often. A word that reads perfectly on a phone screen can be a blurred smudge at one inch (2.5 cm) on the inner forearm, or a stretched, warped line when it wraps a curved upper arm. This arm tattoo size chart gives you the numbers that matter: how wide and how tall your lettering can be at each spot on the arm, how much text each width actually fits, and where the long-term legibility limits sit.\n\nEvery measurement on this page is given in both centimeters and inches, so you can work in whichever unit your tape measure, your printer dialog, and your artist use. Everything here is written for text tattoos — names, dates, short phrases, script lines — rather than illustrative pieces. If you are sizing a single word on the forearm, start with the forearm chart. If you are planning a wrap or half-sleeve built around lettering, the upper arm chart and the circumference measuring method cover both.\n\nAnd before you commit to any number, use the tools further down the page: the measuring section takes two minutes and removes almost all of the guesswork, the everyday reference objects table lets you sanity-check sizes with nothing more than a coin or a bank card, and the true-size print preview proves the final number on your actual arm before you book.",
  ],
};

export const sections: ContentSection[] = [
  {
    heading: "Forearm Tattoo Size Chart: Centimeters and Inches Side by Side",
    paragraphs: [
      "The forearm is a long, relatively flat canvas, which is why it suits horizontal lettering better than almost any other spot. A single word or date usually sits between 2.5 and 5 cm (1–2 in) tall and runs 5 to 10 cm (2–4 in) long along the forearm. A short phrase in script can run 13 to 18 cm (5–7 in). A full forearm wrap — text that circles the whole limb — needs 20 to 25 cm (8–10 in) of continuous line and only works with short, evenly spaced wording.\n\nA half-sleeve built from stacked text bands follows different rules: each band is typically 5 to 8 cm (2–3 in) tall with 2.5 to 5 cm (1–2 in) gaps between bands, wrapping 15 to 23 cm (6–9 in) around the limb. Use the table below as the quick reference, then confirm against your own arm with the measuring method in the next section.",
    ],
    table: {
      columns: ["Placement", "Typical lettering height", "Typical width / length", "What fits comfortably"],
      rows: [
        ["Inner forearm, single word", "1–2 in (2.5–5 cm)", "2–4 in (5–10 cm) long", "One word or a date in script or serif"],
        ["Outer forearm, single line", "1.5–2.5 in (4–6 cm)", "3–5 in (8–13 cm) long", "A word, or two short words in one line"],
        ["Forearm wrap (full circle)", "1.5–3 in (4–8 cm)", "8–10 in (20–25 cm) around", "One short phrase, evenly spaced, simple letterforms"],
        ["Half-sleeve text band", "2–3 in (5–8 cm) per band", "6–9 in (15–23 cm) around", "One line per band; 1–2 in (2.5–5 cm) between bands"],
        ["Inner forearm near wrist", "0.5–1 in (1.3–2.5 cm)", "1.5–3 in (4–8 cm) long", "A single small bold word only — see the small-text limit below"],
      ],
    },
  },
  {
    heading: "Upper Arm Size Chart: Bicep and Shoulder Lettering in Centimeters and Inches",
    paragraphs: [
      "Upper arm tattoo size works by different rules than forearm size. The upper arm is shorter and noticeably rounder: roughly 25 to 36 cm (10–14 in) of circumference on most adults, but only 13 to 18 cm (5–7 in) of usable flat length between shoulder and elbow. That combination — less length, more curve — means wide lettering degrades faster here than anywhere else on the arm.\n\nWhen a line of text wraps a curved surface, the letters at the edges compress and the letters in the middle stretch, so a phrase that looks even on paper reads wavy on skin. As a working rule: keep upper arm lines to 15 cm (6 in) or less of total width if you want them to read flat, and keep the height at 5 cm (2 in) or more so the curvature distortion stays proportionally small. Anything wider should either break into two stacked lines or be curved deliberately by the artist as a designed arc — a planned arc holds its shape; an accidental wrap just looks bent.\n\nUpper arms also change over time. Muscle gain and loss stretch and shrink the canvas, which favors lettering with even stroke weights and a little extra letter spacing: those designs tolerate small dimensional shifts without fusing or cracking.",
    ],
    table: {
      columns: ["Placement", "Typical lettering height", "Typical width / length", "What fits comfortably"],
      rows: [
        ["Outer upper arm, statement line", "2–4 in (5–10 cm)", "4–7 in (10–18 cm) long", "A phrase in bold script, gothic or roman caps"],
        ["Inner upper arm", "2–3 in (5–8 cm)", "3–5 in (8–13 cm) long", "A word or two-word line; shaded spot that ages well"],
        ["Bicep wrap band", "2–3 in (5–8 cm)", "10–14 in (25–36 cm) around", "One short line, evenly spaced, circling the limb"],
        ["Shoulder cap arc", "3–4 in (8–10 cm)", "6–8 in (15–20 cm) arc", "A single word or name curved over the deltoid"],
        ["Just above the elbow", "1–2 in (2.5–5 cm)", "2–4 in (5–10 cm) long", "One word; expect more distortion as the joint bends"],
      ],
    },
  },
  {
    heading: "How to Measure Your Arm: Length, Flat Width, and Circumference",
    paragraphs: [
      "Charts give ranges; your arm gives the real numbers. You need three measurements, and a soft tailor's tape or a strip of paper plus a ruler both work. Measure in centimeters if your tape is metric and convert to inches by dividing by 2.54 (so 10 cm ≈ 3.9 in), or work in inches and multiply by 2.54 to get centimeters.\n\nFirst, length: sit with your arm relaxed and measure along the limb — not around it — from where you want the text to start to where you want it to end. For a forearm word this is usually 8 to 13 cm (3–5 in); note the exact number. Second, flat width: measure across the flat face of the forearm or upper arm where the text will sit, from one edge of the muscle to the other. Your lettering height should stay within roughly 60% of this width, or the line will curl over the edges. Third, circumference — the number that decides whether a wrap is possible: pass the tape all the way around the limb at the widest point of the text's path. Most forearms measure 23 to 30 cm (9–12 in) around and most upper arms 25 to 36 cm (10–14 in). That circumference, minus about 2.5 cm (1 in) of breathing room at each end, is the maximum total length of your wrap line.\n\nIf you are using a paper strip, mark the start and end points with a pen, lay the strip flat against a ruler, and read the distance. Write all three numbers down — they are exactly what you will enter into the true-size preview at the bottom of this page.",
    ],
  },
  {
    heading: "Which Width Fits Which Wording — and Which Direction It Should Run",
    paragraphs: [
      "Once you know your available length, match the wording to it. As a rough capacity guide per line: up to 5 cm (2 in) fits a single short word (one to five letters) or initials; 8 to 13 cm (3–5 in) fits most single words, a date, or two short words; 13 to 18 cm (5–7 in) fits a short phrase of three to five words in script or condensed serif; 20 cm (8 in) or more — wrap or sleeve band territory — fits a full short sentence, but only in sturdy, evenly spaced letterforms.\n\nDirection matters as much as width. On the forearm, text reads best running lengthwise along the limb, oriented so you can read it when your arm hangs naturally — think about who the tattoo is for when choosing that orientation. On the upper arm, a single line under 15 cm (6 in) runs straight across the outer face; anything longer becomes a deliberate arc or a two-line stack. Script with long connectors and cursive tails handles a gentle arc well; angular gothic and geometric sans-serif do not, so keep those styles to straight, shorter lines.\n\nA simple test before you commit: count the letters, divide your available length by the letter count, and check that each letter gets at least 0.9 cm (0.35 in) of width for clean serif or minimalist styles, at least 1.3 cm (0.5 in) for script, and at least 1.5 cm (0.6 in) for gothic or ornamental caps. Below those per-letter minimums, letters start touching — and touching letters are the first step to a blurred tattoo.",
    ],
  },
  {
    heading: "Everyday Reference Objects: Coins, Banknotes, and Cards at True Size",
    paragraphs: [
      "No ruler within reach? Everyday objects have fixed, standardized dimensions, which makes them reliable size gauges you can hold directly against your arm. A coin gives you a height check for a single word; a bank card or a banknote gives you a length check for a phrase. Hold the object flat against the spot where the tattoo will go and picture your lettering inside or beside it.\n\nTwo cautions when using this table. First, banknote sizes differ by country and denomination — a US bill is 15.6 × 6.6 cm, a €5 note is 12 × 6.2 cm, a £5 note is 13 × 6.9 cm — so measure the actual note you are holding rather than assuming. Second, coins are diameter gauges, not height targets for script: a quarter-sized 2.4 cm (just under 1 in) word is only survivable in bold, simple letterforms, as the small-text limit below explains.",
    ],
    table: {
      columns: ["Everyday object", "Metric size", "Imperial size", "Good for estimating"],
      rows: [
        ["US quarter (25¢ coin)", "2.4 cm across", "0.96 in across", "The minimum height for simple, bold single-word lettering"],
        ["€1 or £1 coin", "2.3 cm across", "0.9 in across", "The same minimum-height check on metric-first coins"],
        ["1-cent / 1p coin", "1.9 cm across", "0.75 in across", "The height below which most lettering starts to blur within a few years"],
        ["Credit or bank card", "8.6 × 5.4 cm", "3.4 × 2.1 in", "Short edge ≈ 5 cm (2 in): an ideal word-height gauge; long edge for short-phrase length"],
        ["US dollar bill", "15.6 × 6.6 cm", "6.1 × 2.6 in", "Whole note for phrase length; folded lengthwise, a 3.3 cm (1.3 in) strip for word height"],
        ["AA battery", "5 cm long, 1.4 cm thick", "2 in long, 0.55 in thick", "A quick 5 cm (2 in) length check in any drawer"],
      ],
    },
  },
  {
    heading: "The Under-1-Inch Limit: Where Small Arm Lettering Stops Being Legible",
    paragraphs: [
      "There is a hard boundary on this chart, and it sits at about 2.5 cm (1 in). Lettering under that height can look crisp for the first year, but skin is not paper: ink particles sit under the skin and disperse slightly over time, so fine lines thicken and hairline connectors fill in. On a 1.3 cm (half-inch) script word, that spread is enough to fuse the letters into a soft dark mark within a few years. This is not a technique problem — every artist's small work softens the same way.\n\nThe limits in practice: below 2.5 cm (1 in), only bold, simple, widely spaced letterforms survive — think a clean sans-serif word or block initials, no script, no fine serifs, no ornament. Between 2.5 and 4 cm (1–1.5 in), simplified script and clean serif become workable but still need generous letter spacing. Above 4 cm (1.5 in), most styles open up, with ornate gothic and decorative script wanting 5 cm (2 in) or more to keep their detail.\n\nThe inner forearm near the wrist and the inner elbow are the least forgiving spots on the arm: skin there is thinner and moves more, so treat those zones as half-size territory — if the chart says a word works at 4 cm (1.5 in) elsewhere on the forearm, give it 5 cm (2 in) near the wrist or elbow crease.",
    ],
  },
  {
    heading: "Pain and Healing on the Arm: What Each Spot Means Before and After",
    paragraphs: [
      "Size and placement decisions are easier when you know what each spot feels like, both during the session and while it heals. On the pain scale for lettering placements: the outer forearm is one of the gentlest spots on the body — mostly muscle and fat, low pain. The inner forearm steps up mildly: thinner skin, more nerve endings, but still very manageable for a 10–15 minute word. The inner elbow crease is the sharp spike on the arm — thin skin over nerves plus constant joint movement makes it genuinely uncomfortable, so keep text just above or below the crease rather than on it. The outer upper arm is low to moderate pain, and the inner upper arm rises toward the armpit, where skin is thinner and more sensitive.\n\nHealing follows the same map. Surface healing takes about 2 to 4 weeks everywhere on the arm, but the outer forearm — easy to keep uncovered, rarely rubbed — heals fastest and most predictably. The inner elbow and wrist-adjacent zones heal slower because the skin flexes constantly; expect more scabbing and cracking there, and wear loose sleeves for the first two weeks. Standard aftercare applies everywhere: wash gently, moisturize with a fragrance-free product, avoid soaking and direct sun, and skip gym sessions that stretch the fresh lines for the first few days.\n\nOne long-term note that connects back to sizing: inner-arm tattoos see more friction from sleeves and more sun exposure cycles, so they soften slightly faster than outer-arm work. If you are choosing between two sizes for an inner placement, take the larger one — the extra 0.5 cm (0.2 in) of stroke width is what keeps the lettering readable in year ten.",
    ],
  },
  {
    heading: "What Fits on the Forearm: Forearm Tattoo Size by Word Count",
    paragraphs: [
      "Count the words first, then read the chart. The forearm tattoo size that fits a single word — one name, one date, one short motto — runs 5 to 10 cm (2–4 in) long and 2.5 to 5 cm (1–2 in) tall on most adults. Two short words, or a name plus a date on one line, need 8 to 13 cm (3–5 in) of length. A three-to-five-word phrase in script or condensed serif runs 13 to 18 cm (5–7 in). Beyond five words you are into wrap or band territory, where spacing and curvature start to matter more than raw length.\n\nWord count is only half the check — letter count is the other half. Divide your available length by the number of letters and confirm each letter gets at least 0.9 cm (0.35 in) for serif or minimalist styles, 1.3 cm (0.5 in) for script, and 1.5 cm (0.6 in) for gothic or ornamental caps. A nine-letter word in script, for example, needs about 12 cm (4.7 in) just for the letters before any spacing — which is why long names rarely work as a single small line on the inner forearm.",
    ],
    cta: {
      text:
        "When the wording and the width are both settled, stop guessing the look: compare the exact phrase across script, serif and gothic cuts side by side in the",
      label: "tattoo font generator",
      href: "/tattoo-font-generator-copy-and-paste/",
    },
  },
  {
    heading: "Inner Arm and Bicep Widths: Inner Arm Tattoo Size and Bicep Tattoo Size",
    paragraphs: [
      "The inner forearm is the narrower face of the limb: on most adults the flat width across it is only 4 to 6 cm (1.5–2.5 in). That caps the inner arm tattoo size at roughly 2.5 to 4 cm (1–1.5 in) of lettering height — remember the 60% rule from the measuring section, which keeps the line from curling over the muscle edge. Inner-arm skin is also thinner and moves more, so treat the inner arm as half-size territory: whatever the chart allows on the outer forearm, subtract about a centimeter (0.4 in) of height near the wrist or the elbow crease.\n\nThe bicep runs the opposite way: shorter usable length, more circumference. A bicep tattoo size that works as a statement line is 5 to 8 cm (2–3 in) tall and up to 15 cm (6 in) wide on the outer face; a bicep wrap band circles 25 to 36 cm (10–14 in). Because the upper arm curves in every direction, keep straight bicep lines under 15 cm (6 in) of total width and let anything longer become a designed arc or a two-line stack — an accidental wrap reads wavy within months.",
    ],
  },
  {
    heading: "Wraparound and Band Tattoos",
    paragraphs: [
      "A wrap lives or dies on one number: your arm's circumference at the exact spot of the text. Subtract about 2.5 cm (1 in) of gap at each end, and what remains is your maximum line length — roughly 18 to 25 cm (7–10 in) on a forearm and 20 to 31 cm (8–12 in) on a bicep for most adults. Band-style tattoos — a text ring circling the limb — usually sit 2 to 3 cm (0.8–1.2 in) tall for forearm bands and 5 to 8 cm (2–3 in) for a bicep band, with the words evenly spaced so the ring stays balanced from every angle.\n\nWraps punish dense fonts, angular letterforms and uneven word lengths, because the eye travels around the limb and any crowding breaks the circle. Choose script or clean serif with generous, even letter spacing, and write down your measured circumference before you design: it, not the dictionary, decides how many words fit. To preview a band, wrap a paper strip of the exact line length around your arm, tape it, and read it while turning your wrist and shoulder — the strip test catches crowding that a flat print never shows.",
    ],
  },
  {
    heading: "Name and Date Sizing on the Arm",
    paragraphs: [
      "Names and dates are the most common arm lettering, and both size by the same per-letter math. A five-letter name like Maria in script needs about 1.3 cm (0.5 in) per letter, so around 6.5 to 8 cm (2.5–3 in) of line — comfortable on the inner forearm at 2.5 to 4 cm (1–1.5 in) tall. A nine-letter name roughly doubles that. Dates are easier: a four-digit year in bold runs 4 to 6 cm (1.5–2.5 in) long at 1.5 to 2.5 cm (0.6–1 in) tall, and pairs well stacked above or below a name. These numbers, checked against your own measured length and width and the per-letter minimums above, decide your arm tattoo size more than any chart row does.",
    ],
    cta: {
      text:
        "Once you have your measured width in hand, do not guess the look: type the exact name or phrase into the",
      label:
        "tattoo font generator, set the size to your measurement, and preview the name or phrase at true scale before you print",
      href: "/tattoo-design-generator",
    },
  },
  {
    heading: "How to Test the Size at Home",
    paragraphs: [
      "You need three things, all free: a soft tape or paper strip for length, a string or the same strip for circumference, and a printer. Mark the start and end of the text path on your arm with a pen, lay the paper strip along it, and read the length against a ruler. For a wrap, pass the strip or string all the way around and note the circumference. Sanity-check height with a coin or a bank card's short edge — the reference table above gives the exact dimensions. Then bend the joint with the strip taped on: if the text path crosses the elbow crease or wraps the bicep, watch where the paper puckers, because the ink will pucker there too.",
    ],
    cta: {
      text:
        "The final check is a life-size print — the step-by-step preview below covers printing at 100% scale — but settle the style first: compare script against gothic against bold in the",
      label: "tattoo font generator – copy & paste",
      href: "/tattoo-font-generator-copy-and-paste",
    },
  },
  {
    heading: "Sizing Mistakes to Avoid",
    paragraphs: [
      "Most arm lettering regrets trace back to five avoidable mistakes. First, shrinking below the legibility floor: script under 2.5 cm (1 in) tall looks delicate on day one and reads as a smudge by year five — simplify the style before you shrink the size. Second, ignoring curvature: a straight line wider than 15 cm (6 in) across a round bicep will look bent, so break it into two lines or design the arc deliberately. Third, wrapping without measuring circumference — the chart range is not your arm, and a wrap that comes up 3 cm short either gaps awkwardly or squeezes the last word into a crowd.\n\nFourth, trusting a screen: a word that fills a phone at arm's length is not a size, and screen zoom lies about proportions. Fifth, testing only once — the people who land the right size almost always print, adjust and reprint at least twice. Avoid all five and the remaining decisions are taste, not repair: pick the placement, take the measured width to the generator, prove it in paper on your own arm, and book the appointment with the size already settled.",
    ],
  },
];

export const printPreview = {
  heading: "True-Size Print Preview: Test the Size on Your Own Arm",
  steps: [
    "Open the tattoo design generator and type your exact wording — real spelling, real lettercase.",
    "Pick a font style and generate the design.",
    "Set the export or print size to the dimensions from your measurements — in centimeters or inches, whichever your printer dialog uses (for example, 10 × 4 cm, or 4 × 1.5 in).",
    "Print at 100% scale — make sure the printer dialog is not set to “fit to page” or “shrink to fit”. Then calibrate the printout: hold a credit or bank card against the paper; its short edge must measure 5.4 cm (2.1 in). If it does not, the printer scaled your file — reprint with scaling off.",
    "Cut out the printed design, tape it to your arm at the exact spot, and check it three ways: read it from arm's length, look at it in a mirror, and watch it move as you bend the joint.",
    "If it feels too small or too wide, adjust the dimensions, reprint, and repeat. Two iterations usually land on the right size.",
  ],
  cta: {
    label: "Enter your text → generate → print at actual size",
    href: "/tattoo-design-generator",
  },
  note:
    "The generator renders your wording in real tattoo fonts and exports a clean file, so what you print is what your artist will stencil — same design, same proportions, at the size you proved on your arm.",
};

export const faqHeading = "Arm Tattoo Size FAQ";

// page.tsx historically imported the FAQ heading under this name; keep it as an
// alias so either import resolves to the same heading string.
export const faqHeadingPlaceholder = faqHeading;

export const faqs = [
  {
    question: "How big should a forearm tattoo be for a single word?",
    answer:
      "For most adults, a single word reads best at 2.5 to 5 cm (1–2 in) tall and 5 to 10 cm (2–4 in) long on the forearm. Shorter words can sit at the lower end; longer words (eight letters or more) need the upper end, or a slightly condensed but sturdy font. Stay under about 60% of the flat width of your forearm so the line does not curl over the muscle edge, and keep any cursive at 4 cm (1.5 in) or taller so the connectors survive ink spread.",
  },
  {
    question: "What is a good upper arm tattoo size for a phrase?",
    answer:
      "Keep the line under 15 cm (6 in) wide and at least 5 cm (2 in) tall so curvature distortion stays minor, or split a longer phrase into two stacked lines of 5 to 8 cm (2–3 in) tall text. The upper arm is rounder than the forearm, so wide single lines read wavy — a deliberate arc designed by your artist holds up far better than a straight line that accidentally wraps.",
  },
  {
    question: "How many centimeters is a 2 inch tattoo?",
    answer:
      "2 inches is 5.08 cm — call it 5 cm. The conversion works both ways: multiply inches by 2.54 to get centimeters, and divide centimeters by 2.54 to get inches. So a 1 inch word is about 2.5 cm, a 3 inch phrase line is about 7.6 cm, and a 10 inch full wrap is about 25 cm. Pick one unit, use it for measuring, printing, and talking to your artist, and convert only when a tool speaks the other language.",
  },
  {
    question: "Can a forearm tattoo be too small?",
    answer:
      "Yes — below about 2.5 cm (1 in) tall, only bold, simple, widely spaced letterforms stay legible long-term. Fine script and detailed serifs at 1.3 cm (half an inch) usually fuse into an unreadable mark within a few years as ink spreads under the skin. If you want a tiny tattoo, simplify the style before you shrink the size.",
  },
  {
    question: "How much text fits in a full forearm wrap?",
    answer:
      "Measure your arm's circumference at the spot — most forearms are 23 to 30 cm (9–12 in) around. After leaving a 2.5 cm (1 in) gap at each end, you have roughly 18 to 25 cm (7–10 in) of line, which fits one short phrase of three to six words in simple, evenly spaced letterforms. Wraps punish dense or angular fonts, so script or clean serif works best.",
  },
  {
    question: "Where does an arm tattoo hurt the most?",
    answer:
      "The inner elbow crease — thin skin over nerves plus constant joint movement — is the most painful lettering spot on the arm, with the inner wrist-adjacent zone close behind. The outer forearm is among the least painful spots on the body, and the outer upper arm is mild, rising toward the armpit. If you are pain-sensitive, keep text off the crease itself: place it just above or below the elbow where the skin is thicker and healing is simpler.",
  },
  {
    question: "Should arm lettering follow the muscle or stay straight?",
    answer:
      "On the forearm, straight lines along the limb read cleanest. On the upper arm, a gentle designed arc that follows the muscle can look intentional and ages well, while a straight line wider than 15 cm (6 in) tends to look bent once it wraps the curve. Decide deliberately: planned arc or genuinely straight — never an in-between compromise.",
  },
  {
    question: "How do I check the size before booking?",
    answer:
      "Print your exact wording at true size and tape it to your arm — the step-by-step preview workflow at the bottom of this page walks through it, including a card-based check that your printer did not scale the file. Reading a life-size paper version from arm's length, in a mirror, while you bend the joint, tells you more in five minutes than any chart, including this one.",
  },
];

export const outro = {
  heading: "Measure, Print, Compare — Then Book",
  body:
    "Pick the row that matches your placement, sanity-check it against a coin or a bank card, measure your own arm to confirm it, and prove the size with a true-size print before any ink. Ten minutes of paper preview prevents the two most common arm lettering regrets: text that is too small to survive, and text that wraps where it should not.",
  ctaHref: "/tattoo-design-generator",
  ctaLabel: "Open the tattoo design font generator",
};
