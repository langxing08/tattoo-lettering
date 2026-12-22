// Copy for /tattoo-price-calculator/.
// Content data only — the page component stays presentational and reads everything
// from this file, mirroring the convention of content/pages/tattoo-size-chart-arm.
// `lastModified` is the date the copy below actually changed — bump it on edits.

export const lastModified = "2026-12-22";

export const meta = {
  title: "Tattoo Price Calculator: How Much Will Your Lettering Tattoo Cost?",
  description:
    "Estimate how much a lettering tattoo costs before you book: a free tattoo price calculator with realistic size, placement, complexity and artist-rate ranges, plus what drives the final quote and how to preview the exact wording for free first.",
};

export type PriceFactor = {
  id: string;
  heading: string;
  paragraphs: string[];
};

export type FaqItem = {
  question: string;
  answer: string;
};

export type InternalLink = {
  href: string;
  anchorText: string;
  context: string;
};

export const hero = {
  heading: "Tattoo Price Calculator: Estimate Your Lettering Tattoo Cost",
  subheading:
    "How much does a tattoo cost? This free tattoo price calculator gives you a realistic cost range for a name, date or phrase — based on size, placement, style complexity and your artist's rates — before you walk into a shop. And the design itself costs nothing: the first generated design is free, no sign-up needed.",
  cta: {
    label: "Design your wording first — it's free",
    href: "/",
  },
};

export const intro = {
  heading: "Using This Tattoo Price Calculator",
  paragraphs: [
    "Tattoo pricing is not a flat rate. Shops quote lettering work from four things: how big the piece is, where it sits on the body, how intricate the letterforms are, and what the artist charges per hour or per session. A one-word wrist tattoo and a full forearm script wrap can differ by a factor of ten, even though both are \"just text\". This calculator walks through those four inputs in plain language and returns a cost range you can sanity-check against the quotes you collect.",
    "Two honesty notes before the numbers. First, every range here is an estimate: regional markets, shop minimums and artist demand move real prices a lot, so treat the output as a budgeting tool, not a quote. Second, the design stage costs nothing — generate and compare your exact wording in the free lettering generator, export a clean file, and only pay a human artist for the ink. Budgeting the tattoo is smart; paying for a preview of it is not.",
  ],
};

// ---- Price factors: the four inputs the calculator UI exposes ----

export const factorsHeading = "What Drives the Price: The Four Inputs Behind Every Quote";

export const priceFactors: PriceFactor[] = [
  {
    id: "size",
    heading: "Size",
    paragraphs: [
      "Size is the biggest single lever on price. Shops charge either by the piece (for small work, priced against their shop minimum) or by the hour (for anything that takes more than about an hour), and bigger lettering simply takes longer to stencil, line and shade. As rough anchors for text tattoos: a single word up to 5 cm (2 in) tall is shop-minimum territory; a phrase line of 10–15 cm (4–6 in) usually runs one to two hours; a full forearm wrap at 20–25 cm (8–10 in) is a multi-hour session.",
      "When you enter size in the calculator, use the width of the whole line of text, not the height of one letter — that is the dimension your artist will measure and quote. If you are not sure of the number yet, measure the placement with a tape or paper strip first; the arm tattoo size chart gives the typical ranges for each spot.",
    ],
  },
  {
    id: "placement",
    heading: "Placement",
    paragraphs: [
      "Placement changes price in two ways. Some spots are simply harder to tattoo: ribs, inner elbow, fingers and behind-the-ear work take more time and skill per centimeter, so many artists add a premium or decline them for text. Curved surfaces also cap how wide a straight line can be — wide phrases on a bicep or ribcage need a designed arc or a two-line stack, which adds session time.",
      "Flat, accessible canvases — outer forearm, outer upper arm, thigh, calf — are where lettering quotes come in lowest. If your budget is tight, moving the same wording from ribs to outer forearm often saves more than shrinking it does.",
    ],
  },
  {
    id: "complexity",
    heading: "Complexity",
    paragraphs: [
      "Not all fonts cost the same to tattoo. Simple, bold, widely spaced letterforms — clean sans-serif caps, block initials, sturdy serif — line fast and heal predictably, so they sit at the cheap end. Script with long connectors, ornate gothic/blackletter, calligraphic flourishes and mixed-style pairings all take longer per letter and cost more.",
      "Detail also has a long-term price: hairline script and dense ornament blur faster at small sizes, meaning touch-ups or a redesign later. The cheapest quote is usually the one for the style that survives — bold strokes, honest spacing, no micro-detail. Preview your exact wording in a few styles in the generator and pick the one that stays readable at your size before you collect quotes.",
    ],
  },
  {
    id: "artist",
    heading: "Artist level and shop minimum",
    paragraphs: [
      "The same one-word tattoo can cost $80 at a walk-in shop and $300 from a sought-after lettering specialist, and both can be the right call. Almost every shop has a minimum charge — commonly in the $80–$150 range — that applies no matter how small the piece is, because setup, stencil and sterilization cost the same for a ten-minute word as for an hour of work. Specialist lettering artists charge higher hourly rates (often $150–$300+) and sometimes a deposit that comes off the final price.",
      "For the calculator, enter the hourly rate or minimum you have actually been quoted. If you have no quotes yet, the default ranges below use the middle of typical western-market rates — treat the output as a starting budget for phone calls, not as a price.",
    ],
  },
];

// ---- Calculator UI copy: labels, options, button, output, disclaimer ----

export const calculator = {
  heading: "Tattoo Price Calculator",
  intro:
    "Pick your four inputs — size, placement, complexity and artist rate — and get an estimated cost range for your lettering tattoo.",
  fields: {
    size: {
      label: "Line width (total length of the text)",
      options: [
        { value: "small", label: "Small — one word up to 5 cm (2 in)" },
        { value: "medium", label: "Medium — phrase line 10–15 cm (4–6 in)" },
        { value: "large", label: "Large — 15–20 cm (6–8 in), two lines or a long phrase" },
        { value: "wrap", label: "Wrap — 20–25 cm (8–10 in) around a limb" },
      ],
      hint: "Not sure? Measure the placement or check the arm size chart above.",
    },
    placement: {
      label: "Placement",
      options: [
        { value: "easy", label: "Easy spot — outer forearm, outer arm, thigh, calf" },
        { value: "moderate", label: "Moderate — inner forearm, chest, shoulder, back" },
        { value: "hard", label: "Hard — ribs, inner elbow, fingers, wrist, neck" },
      ],
      hint: "Hard spots often carry a premium and a size limit for text.",
    },
    complexity: {
      label: "Lettering style complexity",
      options: [
        { value: "simple", label: "Simple — bold caps, block initials, sturdy serif" },
        { value: "medium", label: "Medium — script with connectors, simplified gothic" },
        { value: "ornate", label: "Ornate — blackletter, calligraphy flourishes, mixed styles" },
      ],
      hint: "Ornate styles cost more per letter and need more size to stay readable.",
    },
    rate: {
      label: "Artist rate",
      options: [
        { value: "budget", label: "Budget — walk-in shop, ~$80–$120 minimum / ~$100–$150 per hour" },
        { value: "standard", label: "Standard — appointment shop, ~$120–$150 minimum / ~$150–$200 per hour" },
        { value: "specialist", label: "Specialist — lettering-focused artist, $150+ minimum / $200–$300+ per hour" },
      ],
      hint: "Use the rate you were actually quoted; defaults are typical western-market ranges.",
    },
  },
  submitLabel: "Estimate my tattoo cost",
  resultHeading: "Your estimated cost range",
  resultNote:
    "This is a budgeting estimate, not a quote. Shops in different cities, and artists in different demand brackets, will land outside this range — collect two or three real quotes and compare.",
  disclaimer:
    "Estimates are illustrative ranges based on typical published shop minimums and hourly rates; your artist's quote is the only real price.",
};

// ---- Credits tiering groundwork: softer funnel framing under the calculator ----

export const creditsSection = {
  heading: "Design Free, Ink Paid: Where the Generator's Free Tier Fits In",
  paragraphs: [
    "The whole cost of a tattoo is paid at the shop — designing the wording should cost nothing. That is why the lettering generator keeps its core free: your first generated design is free and requires no registration, so you can compare fonts, sizes and spacing before you commit to anything. Bring the exported file to your artist and every dollar you budget goes into the ink, not into previews.",
    "As the generator grows, more advanced generation is planned to open in tiers — higher-fidelity renders, longer phrases and expanded style packs will sit in higher usage bands, with the current free tier staying free. Nothing about today's workflow changes: design, preview and export your first design at no cost and without an account, and if you need heavier generation later, the paid bands will simply unlock more of it. Bookmark this page — when the tiered plans go live, the band details and what stays free will be spelled out here first.",
  ],
};

// ---- Internal links: style pages + competitor comparison pages ----

export const relatedLinksHeading = "Keep Planning: Styles, Comparisons and Sizing";

export const internalLinks: InternalLink[] = [
  {
    href: "/fine-line-tattoo-lettering",
    anchorText: "Fine line tattoo lettering",
    context:
      "Delicate single-needle script: sizing limits, aging behavior and when fine hairline lettering is worth the premium.",
  },
  {
    href: "/old-english-tattoo-lettering",
    anchorText: "Old English lettering tattoo generator",
    context:
      "Gothic and blackletter styles for names and mottos — ornate cuts cost more per letter, and this guide shows why.",
  },
  {
    href: "/old-english-tattoo-lettering",
    anchorText: "Old English lettering styles for names",
    context:
      "Which blackletter lettering styles stay readable at tattoo size: weight, spacing and simplified cuts compared before you price the piece.",
  },
  {
    href: "/lettering-styles",
    anchorText: "Tattoo lettering styles",
    context:
      "Compare the full range of lettering styles side by side and see which ones fit your budget and placement.",
  },
  {
    href: "/alternatives/tat-ink-ai",
    anchorText: "Tat.ink AI alternatives",
    context:
      "How the free tier here compares to Tat.ink's paid design flow, and why the first design costs nothing on this site.",
  },
  {
    href: "/alternatives/blackink-ai",
    anchorText: "BlackInk AI alternatives",
    context:
      "BlackInk AI compared feature by feature: credits, sign-up walls and free generations for lettering work.",
  },
];

export const faqHeading = "Tattoo Price FAQ";

export const faqs: FaqItem[] = [
  {
    question: "How much does a small lettering tattoo cost?",
    answer:
      "A one-word tattoo up to about 5 cm (2 in) tall usually costs the shop minimum — commonly $80–$150 in most western markets. The minimum covers setup and stencil time regardless of how small the piece is, so shrinking a word below the minimum's size does not reduce the price further.",
  },
  {
    question: "How much is a tattoo per hour?",
    answer:
      "Typical hourly rates run from roughly $100–$150 at walk-in shops to $150–$200 at appointment shops and $200–$300+ for specialist lettering artists. Lettering is usually faster than illustrative work: a short phrase often takes one to two hours including stencil and lining.",
  },
  {
    question: "Why is there a tattoo shop minimum?",
    answer:
      "Because small pieces still cost the shop the same fixed work: consultation, stencil, machine setup and sterilization. A ten-minute word consumes nearly as much of that overhead as a longer piece, so shops price a floor — the minimum — instead of charging purely by the minute.",
  },
  {
    question: "Do rib or finger tattoos cost more?",
    answer:
      "Often yes. Ribs, fingers, inner elbow and neck are harder to tattoo — thin skin, movement, curves — so many artists charge a premium, cap the size of text, or decline them. Moving the same wording to an easier spot like the outer forearm usually lowers the quote more than simplifying the design does.",
  },
  {
    question: "Does the tattoo design itself cost money?",
    answer:
      "Not here. The lettering generator's first design is free and needs no sign-up: type your wording, compare styles at your real size, and export a clean file for your artist. You pay the shop for the ink; the design and preview cost nothing.",
  },
  {
    question: "How accurate is this tattoo price calculator?",
    answer:
      "It is a budgeting estimate built on typical published minimums and hourly rates. Real quotes vary with city, shop demand and artist skill — sometimes by a wide margin. Use the range to budget and to spot outlier quotes, then get two or three real quotes before booking.",
  },
];

export const outro = {
  heading: "Price the Ink, Not the Preview",
  body:
    "Now that you know what your wording will cost at the shop, design it for free: pick a style, set your measured size, and export a clean file to take to your artist.",
  ctaHref: "/",
  ctaLabel: "Open the free tattoo lettering generator",
};
