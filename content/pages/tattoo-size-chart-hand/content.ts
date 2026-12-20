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
  title: "Hand Tattoo Size Chart: How Big Should a Hand Tattoo Be?",
  description:
    "A practical hand tattoo size chart: safe lettering heights and widths for the back of the hand, fingers and side of the hand, how to measure the usable space, why hand skin fades fast, and how to preview your exact wording at true size before booking.",
};

export const lastModified = "2026-12-20";

export const hero = {
  heading: "Hand Tattoo Size Chart: How Big Should a Hand Tattoo Be?",
  subheading:
    "Real hand tattoo size ranges in centimeters and inches for words on the back of the hand, finger lettering and side-of-hand text — plus how to measure the small usable area, what survives on hand skin, and how to preview the exact wording at true size before you book.",
  cta: {
    label: "Preview your hand wording in 20+ font styles",
    href: "/tattoo-design-generator",
  },
};

export const sections: ContentSection[] = [
  {
    heading: "The Short Answer: How Big Should a Hand Tattoo Be?",
    paragraphs: [
      "The hand is the smallest and least forgiving lettering canvas on the body, and the honest answer is narrower than most people expect. A single word across the back of the hand fits 3 to 6 cm (1.2–2.4 in) of length at 0.8 to 1.5 cm (0.3–0.6 in) of lettering height — the flattest zone, between the knuckles and the wrist crease. A single finger takes a word of 2 to 4 cm (0.8–1.6 in) long at 0.3 to 0.8 cm (0.1–0.3 in) tall, and only in bold, simplified letterforms. A side-of-hand line along the ulnar edge runs 4 to 8 cm (1.6–3 in) long at 0.8 to 1.2 cm (0.3–0.5 in) tall.",
      "So when people ask how big should a hand tattoo be, the working ceiling is around 1.5 cm of lettering height on the back of the hand and under 1 cm on a finger. Anything larger crowds the knuckles or wraps the tendons. Use the table as the quick reference, then confirm the numbers against your own hand in the next section.",
    ],
    table: {
      columns: ["Placement", "Typical lettering height", "Typical width / length", "What fits comfortably"],
      rows: [
        ["Back of hand, single word", "0.8–1.5 cm (0.3–0.6 in)", "3–6 cm (1.2–2.4 in) long", "One short word in bold script or clean caps"],
        ["Single finger, one line", "0.3–0.8 cm (0.1–0.3 in)", "2–4 cm (0.8–1.6 in) long", "A tiny word or initials; bold, simplified forms only"],
        ["Side of hand, along the edge", "0.8–1.2 cm (0.3–0.5 in)", "4–8 cm (1.6–3 in) long", "One short word or a date reading along the ulnar edge"],
        ["Knuckle letters (one per knuckle)", "1–1.5 cm (0.4–0.6 in)", "1–1.5 cm (0.4–0.6 in) per letter", "Single letters only; folds blur detail fast"],
        ["Wrist-adjacent back of hand", "0.6–1 cm (0.2–0.4 in)", "2.5–4 cm (1–1.6 in) long", "A small word where the skin is flattest"],
      ],
    },
  },
  {
    heading: "How to Measure: Hand Width, Finger Length, and Usable Space",
    paragraphs: [
      "Charts give ranges; your hand gives the real numbers, and it takes two minutes with a ruler or a strip of paper. Measure in centimeters and convert to inches by dividing by 2.54 (so 4 cm ≈ 1.6 in), or work in inches and multiply by 2.54 to get centimeters.",
      "First, back-of-hand width: lay a ruler flat across the back of your hand from the base of the index knuckle to the base of the little finger knuckle — most adults measure 7 to 9 cm (2.8–3.5 in). Your lettering width should use the middle two thirds of that span, which caps a single word at 3 to 6 cm. Second, lettering height: measure the flat vertical space between the knuckle line and the wrist crease, typically 6 to 9 cm (2.4–3.5 in); a word taller than about 1.5 cm rides onto the tendon ridges that flex with every finger movement. Third, finger capacity: measure the flat face of a finger between the creases — usually 2.5 to 3.5 cm (1–1.4 in) of usable length and barely 0.8 to 1 cm (0.3–0.4 in) of flat width, which is why finger words must be tiny and bold.",
      "Write the three numbers down — back-of-hand width, usable height and finger capacity — because they are exactly what you will enter into the true-size preview at the bottom of this page.",
    ],
  },
  {
    heading: "Small-Text Limits: How Hand Tattoos Heal and Fade",
    paragraphs: [
      "Hand skin is thin, constantly flexed and washed more than any other placement, and it spends a lifetime in sun and friction. Ink particles disperse faster here than almost anywhere else, so fine lines thicken and small lettering softens within a couple of years — faster than the same size would on a forearm or even a wrist.",
      "In practice: finger lettering under 0.5 cm (0.2 in) tall frequently fades to a faint shadow that needs touch-ups within one to three years, and connected script on fingers almost always fuses. On the back of the hand, only bold, simplified, widely spaced letterforms survive at 0.8 to 1.5 cm; anything ornate or hairline-thin blurs noticeably by the second year. Side-of-hand text holds slightly better because the skin there is smoother, but keep it above 0.8 cm tall and expect one touch-up in the first five years. The rule that saves hand tattoos: simplify the style before you shrink the size, and pick a spot where a slightly larger word fits.",
    ],
  },
  {
    heading: "Take Your Numbers Back to the Generator and Preview",
    paragraphs: [
      "Once you have your measured hand dimensions, do not guess the look — prove it. Type the exact name or phrase into the site's tattoo design generator: enter your wording, preview it in 20+ font styles side by side, and download a transparent PNG for free. Set the export size to your measured dimensions, print at 100% scale, and tape the paper to the back of your hand before booking.",
      "The paper test catches what a phone screen hides: whether a finger word stays legible at half a centimeter, whether a back-of-hand word crowds the knuckle line when you make a fist, and whether the side-of-hand date reads when your hand hangs naturally. Two print iterations usually land on the right size — and because the generator exports a clean transparent PNG, what you print is exactly what your artist will stencil.",
    ],
    cta: {
      text:
        "Enter your name or phrase, compare 20+ font styles, and download a free transparent PNG from the",
      label:
        "tattoo design generator — set it to your measured hand size and preview the design at true scale before you book",
      href: "/tattoo-design-generator",
    },
  },
];

export const faqHeading = "Hand Tattoo Size FAQ";

export const faqs = [
  {
    question: "How big should a hand tattoo be for a single word?",
    answer:
      "On the back of the hand, keep one word between 3 and 6 cm (1.2–2.4 in) long and 0.8 to 1.5 cm (0.3–0.6 in) tall, centered in the flat zone between the knuckles and the wrist crease. On a finger, 2 to 4 cm long at under 0.8 cm tall, in bold simplified letterforms only. Larger than that, the word wraps over tendons or knuckles and distorts with movement.",
  },
  {
    question: "Do small hand tattoos fade faster than other placements?",
    answer:
      "Yes. Hand skin is thin, washed constantly and flexed with every gesture, so ink disperses faster there than on the forearm or chest. Finger lettering under 0.5 cm tall often needs a touch-up within one to three years. Choosing bold, widely spaced letterforms at the tallest size the spot allows slows that fade more than any aftercare routine.",
  },
  {
    question: "What fits on one finger?",
    answer:
      "A tiny word of four to six letters, initials, or a short date: 2 to 4 cm (0.8–1.6 in) of line at 0.3 to 0.8 cm (0.1–0.3 in) of height, running along the flat face between the creases. Connected script and fine serifs at that scale fuse into a soft mark within a few years — block letters or heavy simplified script hold up best.",
  },
  {
    question: "How do I check the hand tattoo size before booking?",
    answer:
      "Type your exact wording into the tattoo design generator, set the size to your measured dimensions, download the transparent PNG, and print it at 100% scale — make sure the printer dialog is not set to shrink to fit. Tape the paper to your hand, make a fist, and watch whether the word crosses the knuckle line. Ten minutes of paper preview beats any chart, including this one.",
  },
];

export const outro = {
  heading: "Measure Your Hand, Preview the Design, Then Book",
  body:
    "Pick the row that matches your placement, measure your own usable width and height to confirm it, and prove the size with a true-size paper preview before any ink. Hand lettering fails from shrinking too far, not from choosing the wrong word — and ten minutes of measuring keeps the design legible for years.",
  ctaHref: "/tattoo-design-generator",
  ctaLabel: "Open the tattoo design generator — 20+ font styles, free transparent PNG",
};
