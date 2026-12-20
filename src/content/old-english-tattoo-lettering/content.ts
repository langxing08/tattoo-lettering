// Copy for /old-english-tattoo-lettering/.
// Kept under src/content so the page component stays presentational and any
// sitemap lastmod can read the same revision date. `lastModified` is the date
// the page copy actually changed — bump it whenever the copy below is edited.

export const lastModified = "2026-12-20";

export const meta = {
  title: "Old English Lettering Tattoo Generator — Gothic & Blackletter Fonts",
  description:
    "Create an old english lettering tattoo design in gothic and blackletter styles: name, phrase, and memorial examples, plus font-picking and artist prep tips.",
};

export interface ContentSection {
  heading: string;
  body: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const hero = {
  heading: "Old English Lettering Tattoo Generator",
  subheading:
    "Draw gothic, blackletter lettering in your browser, then use this guide to pick a font that stays readable at tattoo size and to prep a file your artist can work from.",
  cta: { label: "Open the lettering generator", href: "/" },
};

export const whatIs = {
  heading: "What Is an Old English Lettering Tattoo?",
  paragraphs: [
    "Old English lettering — also called gothic or blackletter — is the style with dense vertical strokes, pointed arches, and heavy thick-and-thin contrast that first appeared in medieval European manuscripts. In tattoo culture it became the signature look for names and mottos, and it is still one of the most requested lettering styles for forearms and chest pieces.",
    "Despite the nickname, an old english lettering tattoo has nothing to do with the Old English language. The letters simply set whatever modern text you choose — a name, a date, a two-word motto — in that unmistakable gothic hand.",
  ],
};

export const usageExamples: { heading: string; items: ContentSection[] } = {
  heading: "Old English Lettering Tattoo Ideas: Names, Phrases, and Memorials",
  items: [
    {
      heading: "Names",
      body:
        "Single names are the most requested old english lettering tattoo: a first name on the forearm, a child's name over the chest, or a surname across the collarbone. Two details decide whether it works. Doubled letters (the L's in 'Willow', the M's in 'Emma') often turn into ornate ligatures in blackletter fonts, so check they stay legible; and long names eat horizontal space quickly, so measure the placement before you commit to a size.",
    },
    {
      heading: "Short phrases and mottos",
      body:
        "Two-to-four-word mottos such as 'Family First', 'Stay True', or 'Till Death' suit the style because blackletter runs tall and narrow — every extra word makes the line longer, not wider. If your phrase runs past four words, plan a two-line layout with centered lines instead of shrinking the letters until they blur.",
    },
    {
      heading: "Memorial and tribute pieces",
      body:
        "For memorial work, keep the name and the dates on separate lines, and consider setting the dates in a quieter style — plain numerals or a simple serif — so both elements stay readable at tattoo size. Old english lettering carries a lot of visual weight, and pairing it with delicate dates gives the piece balance. Always confirm spelling and date order on the stencil before the first line goes in.",
    },
    {
      heading: "Mixed-style pairings",
      body:
        "Old English pairs cleanly with fine-line script: set the name or headline word in bold gothic caps, then a date, quote, or coordinates in a thin script underneath. The contrast in weight is what keeps these combinations legible as the tattoo ages — two ornate styles stacked together usually turn to mush.",
    },
  ],
};

export const fontGuide: { heading: string; items: ContentSection[] } = {
  heading: "How to Choose an Old English Font for Your Tattoo",
  items: [
    {
      heading: "Readability at the final size",
      body:
        "Blackletter looks crisp on a screen and dense on skin. Preview the exact words at the exact size the tattoo will be before you commit — a phrase that reads fine at 300 pixels on your phone can close into a solid block at 4 centimeters on a wrist. As a rule of thumb, the more ornate the old english style, the larger the tattoo needs to be.",
    },
    {
      heading: "Weight and stroke contrast",
      body:
        "Blackletter fonts split into heavy, textural cuts and lighter hairline-driven ones. Bold strokes hold their edges as skin changes, which is why most old english lettering tattoo work uses high-contrast, heavy fonts. Thin hairlines blur first, and tight letterspacing closes up over the years — if you are torn between two cuts, pick the heavier one and add a little extra letterspacing.",
    },
    {
      heading: "Placement fit: gothic caps vs simplified cuts",
      body:
        "Match the ornament level to the spot. Chest, thigh, and forearm pieces give ornate gothic caps room to breathe; fingers, ribs, and behind-the-ear spots usually need a simplified old english cut with fewer flourishes. Angular, aggressive lettering reads street; rounded blackletter reads classic — choose the one you will still want in twenty years, not the one trending this month.",
    },
  ],
};

export const artistPrep: { heading: string; items: ContentSection[] } = {
  heading: "How to Prepare the Design for Your Tattoo Artist",
  items: [
    {
      heading: "Bring the right file",
      body:
        "Export the design as SVG from the generator — it stays crisp at whatever size your artist needs — and carry a high-resolution PNG fallback (300 dpi, at least twice the final tattoo size, black on white). Skip photos of your screen: compression artifacts and skewed angles make stencil work harder and can subtly shift letterforms.",
    },
    {
      heading: "Know your dimensions",
      body:
        "Measure the placement area and tell your artist the width you want in centimeters or inches. Set the letterspacing you like in the design itself so the layout survives the transfer instead of getting stretched or squeezed to fit. If the piece wraps around a limb, say so up front — the artist may arc or flatten the baseline.",
    },
    {
      heading: "Talk it through before the needle",
      body:
        "Confirm the exact spelling, capitalization, and line breaks out loud with your artist, and ask to see the stencil on your skin before any lining starts. Two questions worth asking: whether any serifs or flourishes should be simplified so they heal cleanly, and what line thickness they recommend for the placement so the piece stays readable long-term.",
    },
  ],
};

export const faqHeading = "Old English Lettering Tattoo FAQ";

export const faqs: FaqItem[] = [
  {
    question: "What is an old english lettering tattoo?",
    answer:
      "It is a tattoo set in the blackletter style people call 'Old English' — pointed arches, dense vertical strokes, and dramatic thick-and-thin contrast. Despite the name, it has nothing to do with the Old English language: the letters can spell any modern name, word, or phrase.",
  },
  {
    question: "Is Old English the same as gothic or blackletter lettering?",
    answer:
      "Yes. Tattoo culture uses 'Old English' and 'gothic' as everyday names for blackletter, the typeface family that goes back to medieval European manuscripts. Type designers say blackletter; tattoo artists and clients usually say Old English or gothic lettering — same family of styles.",
  },
  {
    question: "Are old english tattoos hard to read?",
    answer:
      "They can be at small sizes, because ornate blackletter packs a lot of detail into each letter. Readability mostly comes down to size, stroke weight, and letterspacing: preview the exact words at the exact final size, favor bold cuts for anything under about 5 centimeters, and avoid stacking decorative ligatures on top of each other.",
  },
  {
    question: "What phrases work best in Old English lettering?",
    answer:
      "Short and personal: a single name, a two-to-four-word motto, or a memorial name with dates. Blackletter runs tall and narrow, so long sentences turn into very long lines — past four words, plan a two-line layout instead.",
  },
  {
    question: "How much does an old english lettering tattoo cost?",
    answer:
      "It depends on size, placement, and your artist's rates, and prices vary a lot by region. Most shops charge a minimum (often in the $80–$150 range) that covers small single-word pieces, while larger phrase work is usually priced hourly or by session. Lettering lives or dies on clean linework, so it is worth paying for an artist who shows healed blackletter work.",
  },
  {
    question: "Will an Old English tattoo still look good in ten years?",
    answer:
      "Bold blackletter ages well when it starts with enough size and spacing: heavy strokes stay defined as skin changes, while thin hairlines and tight counters blur first. Protect it from sun, keep the skin moisturized, and book a touch-up if any letter starts losing its contrast.",
  },
];

export const outro = {
  heading: "Design Your Own Old English Lettering Tattoo",
  body:
    "Compare gothic and blackletter cuts side by side, set your real size and letterspacing, and settle the wording in the",
  ctaLabel: "tattoo font generator – copy & paste",
  ctaHref: "/tattoo-font-generator-copy-and-paste",
};
