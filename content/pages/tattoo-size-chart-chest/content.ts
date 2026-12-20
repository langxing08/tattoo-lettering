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
  title: "Chest Tattoo Size Chart: How Big Should a Chest Tattoo Be?",
  description:
    "A practical chest tattoo size chart: typical chest tattoo width and height ranges for single words, names, dates and collarbone script, how to measure the sternum and collarbone line, and how to preview your exact wording at true size before booking.",
};

export const lastModified = "2026-12-20";

export const hero = {
  heading: "Chest Tattoo Size Chart: How Big Should a Chest Tattoo Be?",
  subheading:
    "Real chest tattoo size ranges in centimeters and inches for words over the sternum, collarbone script and full chest lettering — plus how to measure your own chest, what fits at each spot, and how to preview the exact wording at true size before you book.",
  cta: {
    label: "Preview your chest wording in 20+ font styles",
    href: "/tattoo-design-generator",
  },
};

export const sections: ContentSection[] = [
  {
    heading: "The Short Answer: How Big Should a Chest Tattoo Be?",
    paragraphs: [
      "The chest is the largest flat lettering canvas near the torso, so it tolerates sizes that would smudge on a wrist or finger. A single word or a name centered over the sternum reads best at 8 to 15 cm (3–6 in) long and 3 to 5 cm (1.2–2 in) tall. A script line tucked just under the collarbone usually runs 6 to 12 cm (2.4–4.7 in) at 2 to 3 cm (0.8–1.2 in) tall. A date or roman numerals sit comfortably at 4 to 7 cm (1.6–2.8 in) wide. A full chest piece built around lettering — two symmetric words flanking the sternum, or a banner line across both pectorals — spans 25 to 40 cm (10–16 in) of total width.",
      "Because chest lettering sits at 3 cm of height or more, nearly every font family stays legible: fine script, serif, blackletter and condensed caps all hold detail at chest scale. The constraint is not ink spread but anatomy — the sternum, the collarbone line and the curve toward the armpit decide where the text can run, so use the table as the quick reference and confirm the numbers against your own chest in the next section.",
    ],
    table: {
      columns: ["Placement", "Typical lettering height", "Typical width / length", "What fits comfortably"],
      rows: [
        ["Centered over the sternum", "3–5 cm (1.2–2 in)", "8–15 cm (3–6 in) long", "One name, one word, or a date in any sturdy style"],
        ["Under the collarbone line", "2–3 cm (0.8–1.2 in)", "6–12 cm (2.4–4.7 in) long", "A short script phrase following the bone"],
        ["Date or roman numerals", "2–3 cm (0.8–1.2 in)", "4–7 cm (1.6–2.8 in) wide", "A four-digit year; roman numerals at the wider end"],
        ["Full chest banner line", "3–6 cm (1.2–2.4 in)", "25–40 cm (10–16 in) across", "One phrase of three to six words, straight or arced"],
        ["Side of chest toward armpit", "2–4 cm (0.8–1.6 in)", "10–15 cm (4–6 in) long", "A vertical word or short line along the rib line"],
      ],
    },
  },
  {
    heading: "How to Measure: Chest Width, Sternum Length, and Collarbone Line",
    paragraphs: [
      "Charts give ranges; your chest gives the real numbers, and it takes two minutes with a soft tailor's tape or a strip of paper plus a ruler. Measure in centimeters if your tape is metric and convert to inches by dividing by 2.54 (so 20 cm ≈ 7.9 in), or work in inches and multiply by 2.54 to get centimeters.",
      "First, sternum length: measure vertically from the notch at the base of your throat down to the point where the sternum ends — on most adults this is 15 to 20 cm (6–8 in), and a centered word should stay within the middle two thirds of it. Second, collarbone line: follow the bone from the throat notch out toward the shoulder; the flatter inner half, roughly 8 to 12 cm (3–4.7 in) per side, is where under-collarbone script stays straight, while the outer half curves down toward the shoulder. Third, full width across both pectorals: measure horizontally at the widest point, typically 30 to 45 cm (12–18 in); a banner line should use no more than about three quarters of it so the ends do not wrap into the armpit curve.",
      "If you are using a paper strip, mark the start and end points with a pen, lay the strip flat against a ruler, and read the distance. Write all three numbers down — sternum length, collarbone line and full width — because they are exactly what you will enter into the true-size preview below.",
    ],
  },
  {
    heading: "Right Numbers for Names, Dates, and Script on the Chest",
    paragraphs: [
      "Chest lettering is sized by the same per-letter math as anywhere else, with generous room to spare. A five-letter name in script needs roughly 1.3 cm (0.5 in) of line per letter, so about 6.5 to 8 cm (2.5–3 in) of total length — at chest scale you can raise that to 3 to 4 cm of height and the name still fits the sternum with margin on both sides. Longer names of eight to ten letters fit a single centered line here, which is exactly where they fail on a wrist or finger.",
      "Dates are straightforward: a four-digit year runs 4 to 6 cm (1.6–2.4 in) wide at 2 to 3 cm tall in clean serif or light caps, and the same year in roman numerals runs 5 to 7 cm (2–2.8 in). Script with long connectors works well under the collarbone when it follows the bone; blackletter and ornamental caps hold their detail best at 3 cm of height or more, centered on the sternum where the skin is flattest. For paired wording — two names flanking the sternum, or a name over the heart on one side — keep each block under 10 cm (4 in) wide so the chest stays visually balanced.",
    ],
  },
  {
    heading: "Take Your Numbers Back to the Generator and Preview",
    paragraphs: [
      "Once you have your measured chest dimensions, do not guess the look — prove it. Type the exact name or phrase into the site's tattoo design generator: enter your wording, preview it in 20+ font styles side by side, and download a transparent PNG for free. Set the export size to your measured dimensions, print at 100% scale, and tape the paper to your chest in front of a mirror before booking.",
      "The paper test catches what a phone screen hides: whether a banner line crowds toward the armpit when you raise your arm, whether the script still reads while you look down at it, and whether a paired layout stays balanced on both sides. Two print iterations usually land on the right size — and because the generator exports a clean transparent PNG, what you print is exactly what your artist will stencil.",
    ],
    cta: {
      text:
        "Enter your name or phrase, compare 20+ font styles, and download a free transparent PNG from the",
      label:
        "tattoo design generator — set it to your measured chest size and preview the design at true scale before you book",
      href: "/tattoo-design-generator",
    },
  },
];

export const faqHeading = "Chest Tattoo Size FAQ";

export const faqs = [
  {
    question: "How big should a chest tattoo be for a single name?",
    answer:
      "For most adults, a single name or word centered over the sternum reads best at 8 to 15 cm (3–6 in) long and 3 to 5 cm (1.2–2 in) tall. That height keeps every style legible, from fine script to blackletter. Measure your sternum first and keep the word within the middle two thirds of it so the letters do not curve onto the rib line.",
  },
  {
    question: "Is a small word on the chest a good idea?",
    answer:
      "A chest word under 2 cm (0.8 in) tall is smaller than the placement needs: the chest is flat, low-friction skin that holds fine detail well, so there is no reason to shrink below the legibility of the style you chose. If you want a discreet tattoo, under-collarbone script at 2 to 3 cm tall reads quietly without sacrificing long-term clarity.",
  },
  {
    question: "Does chest lettering distort over time?",
    answer:
      "Far less than wrist or finger lettering. Chest skin is relatively flat and low-movement, so ink spread is slower and 3 cm-plus lettering keeps its detail for decades. The main distortion risks are anatomical: a line that runs too far out toward the armpit follows the curve, and a banner that ignores the collarbone reads crooked — both are placement problems, solved at the measuring step.",
  },
  {
    question: "How do I check the chest tattoo size before booking?",
    answer:
      "Type your exact wording into the tattoo design generator, set the size to your measured dimensions, download the transparent PNG, and print it at 100% scale — make sure the printer dialog is not set to shrink to fit. Tape the paper to your chest, check it in a mirror with your arms relaxed and raised, and adjust once. Ten minutes of paper preview beats any chart, including this one.",
  },
];

export const outro = {
  heading: "Measure Your Chest, Preview the Design, Then Book",
  body:
    "Pick the row that matches your placement, measure your own sternum, collarbone line and full width to confirm it, and prove the size with a true-size paper preview before any ink. Chest lettering fails from anatomy guesses, not ink spread — and ten minutes of measuring removes the guess.",
  ctaHref: "/tattoo-design-generator",
  ctaLabel: "Open the tattoo design generator — 20+ font styles, free transparent PNG",
};
