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
  title: "Wrist Tattoo Size Chart: How Big Should a Wrist Tattoo Be?",
  description:
    "A practical wrist tattoo size chart: common wrist tattoo width ranges for single words, names, dates and wrap-around bands, how to measure wrist circumference and usable tattoo size for wrist lettering, safe numbers for fine-line script, how small wrist tattoos heal, and how to preview your exact wording before booking.",
};

export const lastModified = "2026-12-20";

export const hero = {
  heading: "Wrist Tattoo Size Chart: How Big Should a Wrist Tattoo Be?",
  subheading:
    "Real wrist tattoo width ranges in centimeters and inches for single words, names, dates, fine-line script and wrap-around bands — plus how to measure your own wrist, how big should a wrist tattoo be for long-term legibility, and how to preview your exact wording at true size before you book.",
  cta: {
    label: "Preview your wrist wording in 20+ font styles",
    href: "/tattoo-design-generator",
  },
};

export const sections: ContentSection[] = [
  {
    heading: "The Short Answer: How Big Should a Wrist Tattoo Be?",
    paragraphs: [
      "Here is the direct answer this wrist tattoo size chart is built around, before any measuring. Most adult wrists measure 14 to 18 cm (5.5–7 in) in circumference, and that single number caps everything else. A wrap-around wrist band — text circling the whole wrist — has roughly 12 to 16 cm (4.75–6.3 in) of usable line after leaving a 1 to 1.5 cm gap at each end, and the wrist tattoo width for that band should stay between 1 and 2.5 cm (0.4–1 in) tall. A single word or short name running across the inner wrist fits comfortably in 4 to 8 cm (1.5–3 in) of length at 1 to 2 cm (0.4–0.8 in) tall. A small date or a tiny script word usually lands at 2.5 to 5 cm (1–2 in) wide.
\nSo when people ask how big should a wrist tattoo be, the working range is narrow: nearly everything that reads well on a wrist lives between 1 cm and 2.5 cm of lettering height, and between 2.5 cm and 8 cm of total width — with the wrap band as the one layout that uses the full circumference. Use the table as the quick reference, then confirm the numbers against your own wrist in the next section.",
    ],
    table: {
      columns: ["Placement", "Typical lettering height", "Typical wrist tattoo width", "What fits comfortably"],
      rows: [
        ["Inner wrist, single word", "1–2 cm (0.4–0.8 in)", "4–8 cm (1.5–3 in) long", "One short name or one word in script or clean serif"],
        ["Wrap-around wrist band", "1–2.5 cm (0.4–1 in)", "12–16 cm (4.75–6.3 in) around", "One short phrase, evenly spaced, simple letterforms"],
        ["Script phrase, two short words", "1–1.5 cm (0.4–0.6 in)", "6–10 cm (2.4–4 in) long", "A name plus a small word in connected script"],
        ["Date or roman numerals", "1–1.5 cm (0.4–0.6 in)", "2.5–5 cm (1–2 in); roman numerals 4–7 cm (1.6–2.8 in)", "A four-digit year or a short numeral date"],
        ["Tiny script word", "0.8–1 cm (0.3–0.4 in)", "2.5–4 cm (1–1.6 in) long", "Bold, simplified script only — see the healing limits below"],
      ],
    },
  },
  {
    heading: "How to Measure: Wrist Circumference and Usable Tattoo Width",
    paragraphs: [
      "Charts give ranges; your wrist gives the real numbers, and it takes two minutes with a soft tailor's tape or a strip of paper plus a ruler. Measure in centimeters if your tape is metric and convert to inches by dividing by 2.54 (so 16 cm ≈ 6.3 in), or work in inches and multiply by 2.54 to get centimeters.",
      "First, circumference — the number that decides whether a wrap band is possible: pass the tape all the way around your wrist at the exact spot where the text will sit. Most wrists land between 14 and 18 cm (5.5–7 in). Subtract about 1 to 1.5 cm (0.4–0.6 in) of breathing room at each end of the line, and what remains — roughly 12 to 16 cm (4.75–6.3 in) — is your maximum band length. Second, flat width: measure straight across the inner wrist where the text will sit, from one tendon edge to the other; on most adults this is only 3 to 5 cm (1.2–2 in). Your lettering height should stay within about 60% of that flat width so the line does not curl over the tendons — that flat width is the usable wrist tattoo width, and it caps most wrist words at 1 to 2 cm tall even before the healing limits below are considered.",
      "If you are using a paper strip, mark the start and end points with a pen, lay the strip flat against a ruler, and read the distance. Write both numbers down — circumference and flat width — because they are exactly what you will enter into the true-size preview at the bottom of this page.",
    ],
  },
  {
    heading: "Right Numbers for Names, Dates, and Fine-Line Script",
    paragraphs: [
      "Names and dates are the most common tattoo size for wrist placements, and both follow the same per-letter math at wrist scale. A five-letter name in fine script needs roughly 1 cm (0.4 in) of line per letter — about 5 to 7 cm (2–2.8 in) of total length at 1 to 1.5 cm (0.4–0.6 in) tall — which is why a single name fits the inner wrist but a name plus a second word usually needs to run up the forearm or split into a wrap. Longer names of eight letters or more rarely work as a small single line on the wrist; give them 8 to 10 cm (3–4 in) of length or move up the arm.",
      "Dates are easier. A four-digit year in a clean serif or light caps runs 2.5 to 4 cm (1–1.6 in) wide at 1 to 1.5 cm tall; the same year in roman numerals is wider, typically 4 to 7 cm (1.6–2.8 in), because roman letterforms are dense and spacing-hungry. Fine-line script sits at the delicate end of this chart: keep connected script at 1 cm (0.4 in) tall or more with generous letter spacing, and place each letter on at least 0.8 cm (0.3 in) of line. Below those minimums the connectors fuse first — the healing section explains why that happens on a wrist faster than anywhere else. For a wrap band, center a name or short phrase inside your measured 12 to 16 cm of line, flanked by spacing rather than more words, so the ring stays readable from every angle.",
    ],
  },
  {
    heading: "Too Thin, Too Dense: How Wrist Tattoos Hold Detail After Healing",
    paragraphs: [
      "The wrist is the least forgiving placement for tiny lettering on the arm, and it is not the artist's fault. Skin here is thin, flexes constantly with every hand movement, and spends years rubbing against watch straps, sleeves and desk edges. Ink particles sit under the skin and disperse slightly over time, so fine lines thicken and hairline connectors fill in — and on a wrist that spread runs faster than on the forearm.",
      "In practice: lettering under 1 cm (0.4 in) tall can look crisp for the first year and read as a soft dark smudge within a few years, especially connected script, where the fusing letters merge into one mark. Between 1 and 1.5 cm (0.4–0.6 in), simplified script and clean serif stay legible but need wide letter spacing and no ornament. At 1.5 to 2.5 cm (0.6–1 in) and above, most sturdy styles hold their detail for the long term. The rule that saves wrist tattoos: simplify the style before you shrink the size. A bold, widely spaced word at 1.5 cm survives; an ornate script at 0.8 cm does not — and no touch-up schedule changes the physics of ink spread on thin, flexing skin.",
    ],
  },
  {
    heading: "Take Your Numbers Back to the Generator and Preview",
    paragraphs: [
      "Once you have your measured wrist tattoo width in hand, do not guess the look — prove it. Type the exact name or phrase into the site's tattoo design generator: enter your wording, preview it in 20+ font styles side by side, and download a transparent PNG for free. Set the export size to your measured dimensions, print at 100% scale, and tape the paper onto your wrist before booking.",
      "The paper test catches what a phone screen hides: whether the script stays readable at 1 cm tall, whether the wrap band gaps or crowds around your circumference, and whether the date you picked still reads from arm's length. Two print iterations usually land on the right size — and because the generator exports a clean transparent PNG, what you print is exactly what your artist will stencil.",
    ],
    cta: {
      text:
        "Enter your name or phrase, compare 20+ font styles, and download a free transparent PNG from the",
      label:
        "tattoo design generator — set it to your measured wrist size and preview the design at true scale before you book",
      href: "/tattoo-design-generator",
    },
  },
];

export const faqHeading = "Wrist Tattoo Size FAQ";

export const faqs = [
  {
    question: "How big should a wrist tattoo be?",
    answer:
      "For most adults, wrist lettering reads best between 1 and 2.5 cm (0.4–1 in) tall. A single word across the inner wrist fits in 4 to 8 cm (1.5–3 in) of length; a wrap-around band uses 12 to 16 cm (4.75–6.3 in) of line — your wrist circumference minus a gap at each end — at 1 to 2.5 cm tall. Stay within about 60% of the flat width across your inner wrist so the line does not curl over the tendons, and keep script at 1 cm tall or more so the connectors survive healing.",
  },
  {
    question: "How wide can a wrist wrap tattoo be?",
    answer:
      "A wrap's width is set by your wrist circumference, not the chart. Measure all the way around at the spot: most wrists are 14 to 18 cm (5.5–7 in) around, which leaves roughly 12 to 16 cm (4.75–6.3 in) of usable line after a 1 to 1.5 cm gap at each end. Keep the band 1 to 2.5 cm (0.4–1 in) tall, space the words evenly so the ring stays balanced, and preview the exact line length on a paper strip wrapped around your wrist before booking.",
  },
  {
    question: "Is a 1 cm wrist tattoo too small?",
    answer:
      "It is at the edge. At 1 cm (0.4 in) tall, only bold, simplified, widely spaced letterforms stay legible long-term; connected script and fine serifs at that height usually fuse into a soft mark within a few years because wrist skin is thin, flexes constantly, and lets ink spread faster than the forearm. If you want a tiny wrist tattoo, simplify the style before you shrink the size — or accept that the design will soften.",
  },
  {
    question: "What is the best tattoo size for wrist names and dates?",
    answer:
      "A five-letter name in fine script fits the inner wrist at about 5 to 7 cm (2–2.8 in) long and 1 to 1.5 cm (0.4–0.6 in) tall, with at least 0.8 cm (0.3 in) of line per letter. A four-digit year runs 2.5 to 4 cm (1–1.6 in) wide in clean serif or light caps; roman numerals need 4 to 7 cm (1.6–2.8 in). Names of eight letters or more rarely fit as a small single wrist line — give them 8 to 10 cm of length or move the placement up the forearm.",
  },
  {
    question: "How do I check the wrist tattoo size before booking?",
    answer:
      "Type your exact wording into the tattoo design generator, set the size to your measured dimensions, download the transparent PNG, and print it at 100% scale — make sure the printer dialog is not set to shrink to fit. Tape the paper to your wrist, read it from arm's length, and watch it move as you flex your hand. Five minutes of paper preview tells you more than any wrist tattoo size chart, including this one.",
  },
];

export const outro = {
  heading: "Measure Your Wrist, Preview the Design, Then Book",
  body:
    "Pick the row in this wrist tattoo size chart that matches your placement, measure your own circumference and flat width to confirm the tattoo size for wrist lettering you have in mind, and prove the size with a true-size paper preview before any ink. Ten minutes of testing prevents the two most common wrist lettering regrets: script too thin to survive healing, and a wrap that gaps or crowds around the wrist.",
  ctaHref: "/tattoo-design-generator",
  ctaLabel: "Open the tattoo design generator — 20+ font styles, free transparent PNG",
};
