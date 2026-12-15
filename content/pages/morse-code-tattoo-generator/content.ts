export type ContentSection = {
  heading: string;
  paragraphs: string[];
};

export const meta = {
  title: "Morse Code Tattoo Generator: Turn Any Word into Dots and Dashes",
  description:
    "A practical guide to morse code tattoos: how the encoding works with letter-by-letter examples, how to use a morse code tattoo generator to translate your word or date, dot-and-dash style and font ideas, custom design inspiration, placement notes, and answers to the questions people actually ask.",
};

export const lastModified = "2026-12-15";

export const hero = {
  heading: "Morse Code Tattoo Generator: Say It in Dots and Dashes",
  subheading:
    "Everything you need before you commit to a morse code tattoo: how the encoding actually works, worked letter-by-letter examples, how to translate your own word or date, styling ideas from a single minimal line to a full bracelet band, and the encoding mistakes that quietly ruin hidden-message tattoos.",
  cta: {
    label: "Render your wording with the free tattoo design generator",
    href: "#morse-preview",
  },
};

export const intro = {
  heading: "What a Morse Code Tattoo Actually Is",
  paragraphs: [
    "A morse code tattoo encodes your word, name or date as a sequence of dots and dashes instead of readable letters. The result is a design that looks like abstract minimal linework to everyone else — and a private message to you and whoever you choose to decode it. That combination of understated visual and hidden meaning is why dot-and-dash tattoos have stayed popular: they work at tiny sizes, they suit almost any placement, and they never compete with the rest of your ink.",
    "But the same property that makes a morse code tattoo appealing — nobody can read it at a glance — is what makes mistakes expensive. A wrong dot, a missing letter separator, or a mistranslation from a sloppy tool produces a design that looks perfectly fine and says nothing at all, or worse, says something you did not intend. You will not notice the error in the shop, and neither will your artist.",
    "That is why this page exists. Below you will find how the generator workflow actually works, the timing rules that govern dot-dash spacing, the words that encode cleanly, verified letter-by-letter examples, a verification routine, and the checklist to run before your appointment. Work through it once, encode your wording here, and your hidden message will still decode correctly decades from now.",
  ],
};

export const sections: ContentSection[] = [
  {
    heading: "How the Morse Code Tattoo Generator Works",
    paragraphs: [
      "A morse code tattoo generator works in two moves: encoding and rendering. Encoding converts your word, name or date letter by letter into the standard dot-and-dash patterns — A becomes ·–, B becomes –···, E is a single ·, T is a single –, and every digit has its own pattern too. Rendering draws the finished code as a design you can actually judge: mark weight, spacing, and how the line reads at your placement size. A tool that only translates and stops there leaves you guessing at the rendering, which is where most dot-and-dash designs go wrong.",
      "There is no letter casing in morse code, so LOVE and love encode identically — one reason the style suits minimal, all-lowercase design sensibilities. What the code cannot absorb is punctuation: apostrophes, commas and ampersands are missing from or inconsistent across standard tables, so rephrase any wording that needs them before you encode (MY DADS rather than DAD'S).",
      "The workflow on this page is deliberately simple: fix your exact wording, encode it letter by letter using the patterns in the sections below, keep every separator visible, then render and size-test the design with the tattoo design generator embedded further down this page. Export the file and you have a print-ready preview your artist can stencil directly.",
    ],
  },
  {
    heading: "Dot-Dash Timing and Letter Spacing",
    paragraphs: [
      "Morse code was designed for the ear before the eye, and its timing rules translate directly into tattoo spacing. The dot is the unit: everything else is measured against it. A dash is three dot-lengths long. The gap between the dots and dashes inside one letter is one dot-length. The gap between one letter and the next is three dot-lengths. The gap between two words is seven dot-lengths.",
      "Written down for a tattoo, that timing becomes visual rhythm: marks of even weight, a small but countable gap inside each letter, a clearly larger gap between letters, and an unmistakable break — or a slash — between words. Squeeze the letter gap and adjacent patterns merge into an unreadable string; drop the word gap and two words fuse into a longer unknown one. On a design that strangers cannot decode at a glance, the spacing is not decoration — it is the entire grammar.",
      "Practical rule for placement: a four-letter word at comfortable spacing needs roughly two to three inches of horizontal run, and every extra letter adds about half an inch. If the line will not fit, shorten the wording — never compress the separators to make a space work.",
    ],
  },
  {
    heading: "Words to Check Before Inking",
    paragraphs: [
      "The strongest morse code tattoo ideas share one property: the message is short enough to encode cleanly. Initials of someone private, a single word you want to carry invisibly, a meaningful date, or the coordinates of a place that shaped you — all of these stay elegant because every letter costs one to four marks plus a separator. A six-letter word is already a substantial line; a long phrase quickly stops looking minimal and starts looking like static.",
      "Before you commit to any wording, run three checks. First, letters and digits only — if the phrase needs punctuation, rephrase it. Second, spelling: the code has no autocorrect, and a tattoo encodes exactly what you give it, forever. Third, length: three to eight letters, a two-word phrase, or a numeric date is the reliable sweet spot for most placements, because the letter and word separators must stay countable at final size.",
      "Also check for accidental strings. Single-mark letters are the hazard: E is one dot and T is one dash, so a sloppy gap anywhere near them can turn one word into a different one entirely. Encode the message, then read the output back letter by letter before the design moves anywhere near skin.",
    ],
  },
  {
    heading: "Real Name and Date Examples",
    paragraphs: [
      "Each example below is broken into letters with single spaces and words with a slash, exactly the convention your finished design should keep. Read every one back mark by mark — that is precisely the verification a real tattoo demands:",
      "LOVE = ·–·· / ––– / ···– / · (L ·–··, O –––, V ···–, E ·)",
      "MIA = –– / ·· / ·– (M ––, I ··, A ·–)",
      "SOFIA = ··· / ––– / ··–· / ·· / ·–",
      "JUNE 21 = ·––– ··– –· · (slash) ··––– ·–––– — the digits 2 and 1 are ··––– and ·––––",
      "KEEP GOING = –·– · · ·––– (slash) ––· ––– ·· –· ––·",
      "Notice how the dates read as pure rhythm: a birthday or anniversary encoded as digits carries precise private meaning while looking abstract to everyone else. Adapt the same structure to your own wording and check it the same way, letter by letter, before the design is final.",
    ],
  },
  {
    heading: "How to Verify Your Code",
    paragraphs: [
      "Verify twice, independently. First pass: encode the wording, then check every letter — and every digit — against a published alphabet chart, dot by dot, including the output of any tool you used. If a source hands you one flat string of marks with no separators, do not trust it; insert the letter and word gaps yourself from the verified patterns.",
      "Second pass: the cold decode test. Hand the finished design to someone who does not know the message, give them the chart, and ask them to read it back. If they stall, misread a letter, or come back with a different word, the separators or spacing need work — far better to discover that on paper than in skin.",
      "A third trick costs nothing: read the code aloud as dits and dahs, following the timing in the spacing section above. Morse code was originally heard, not read, and a correctly spaced design has an audible rhythm — the ear catches a missing separator that the eye skims past. Only after the design passes these checks should it go anywhere near your arm.",
    ],
  },
];

export const checklist = {
  heading: "Pre-Appointment Morse Code Tattoo Checklist",
  items: [
    "Exact wording locked — letters and digits only, no punctuation morse code cannot express",
    "Every letter of the translation verified against the alphabet chart, dot by dot",
    "Letter separators and word separators visually distinct in the design",
    "Style chosen deliberately (single line, binary, wave, code-plus-word, bracelet band)",
    "Design previewed at the real dimensions for the placement, not enlarged on a screen",
    "String length fits the placement without compressing separators",
    "Cold decode test passed: a friend with the chart reads your message correctly",
    "High-resolution file exported, with the decoded word noted for your artist",
  ],
};

export const letterChart = {
  heading: "Morse Code Tattoo Alphabet: Letter and Number Dot–Dash Chart",
  intro:
    "Every letter and digit a morse code tattoo can express, with its standard dot-and-dash pattern. Encode from this chart rather than from memory, and check the output of any tool against it mark by mark — dots are the short marks, dashes are the long ones, and each pattern below is exactly one letter or digit of code.",
  letters: [
    ["A", "·–", "B", "–···", "C", "–·–·"],
    ["D", "–··", "E", "·", "F", "··–·"],
    ["G", "––·", "H", "····", "I", "··"],
    ["J", "·–––", "K", "–·–", "L", "·–··"],
    ["M", "––", "N", "–·", "O", "–––"],
    ["P", "·––·", "Q", "––·–", "R", "·–·"],
    ["S", "···", "T", "–", "U", "··–"],
    ["V", "···–", "W", "·––", "X", "–··–"],
    ["Y", "–·––", "Z", "––··", "", ""],
  ],
  digits: [
    ["0", "–––––", "1", "·––––", "2", "··–––"],
    ["3", "···––", "4", "····–", "5", "·····"],
    ["6", "–····", "7", "––···", "8", "–––··"],
    ["9", "––––·", "", "", "", ""],
  ],
};

export const placements = {
  heading: "Wrist, Spine and Collarbone: Three Morse Code Tattoo Layouts",
  intro:
    "The same dots and dashes read differently depending on where the line sits. These three previews show how the encoding is laid out in the placements people choose most — match your own message to the shape of the space before you finalize the size.",
  items: [
    {
      name: "Wrist",
      pattern: "·–·· / ––– / ···– / ·",
      note:
        "One horizontal run along the inner wrist or forearm. A four-letter word needs roughly two to three inches at comfortable spacing, marks even-weighted, separators never compressed.",
    },
    {
      name: "Spine",
      pattern: "–·– · · ·––– / ––· ––– ·· –· ––·",
      note:
        "A vertical run stacking letter above letter down the spine. The spine has the most vertical room, so slightly longer messages still sit elegantly — keep word gaps the widest breaks.",
    },
    {
      name: "Collarbone",
      pattern: "–– / ·· / ·–",
      note:
        "A short, slim line following the collarbone. Two to four letters or initials work best here; keep the marks delicate so the code reads as a whisper of linework rather than a band.",
    },
  ],
};

export const embed = {
  heading: "Morse Code Tattoo Generator: Instant Dot-and-Dash Preview",
  body:
    "This is where the page stops being theory. The generator below is the site's built-in morse code tattoo preview: type your wording and the dots and dashes render instantly as you type — no buttons, no waiting. A morse code name tattoo appears letter by letter as you enter each character, and a morse code date tattoo encodes every digit the moment you add it, so a wrong mark is caught on screen instead of on skin. The preview is laid out for the three placements most people choose — a horizontal line for the wrist, a vertical run for the spine, and a short slim line for the collarbone — so you can judge the spacing at the real placement rather than guessing. Once the pattern looks right, switch the background swatch to Skin tone and set the size slider to your real dimensions; the generator renders with the site's real font files and exports a print-ready PNG or SVG your artist can stencil directly.",
};

export const faqHeading = "Morse Code Tattoo FAQ";

export const faqs = [
  {
    question: "How private is a morse code tattoo, really?",
    answer:
      "A morse code tattoo is private by design, but it is not invisible. To anyone without the chart, your design reads as abstract minimal linework; to anyone who knows the code — and more people than you would expect can read simple patterns — it decodes plainly. The honest framing is discreet rather than secret. If privacy matters to you, follow three habits: leave the decoded word off the skin, because a morse code name tattoo with the name printed underneath gives the code away instantly; keep the separators clean so the pattern only ever decodes to your intended message; and pick wording you would still be comfortable having decoded. A morse code date tattoo is the most naturally private of all — a row of encoded digits means nothing to a stranger even after they transcribe it.",
  },
  {
    question: "How do I check my dots and dashes letter by letter?",
    answer:
      "Mark by mark, letter by letter, always against a chart — never from memory. Put the alphabet chart above beside your design and work through the line: point at the first mark, decide whether it is a dot or a dash, match that full pattern to exactly one letter, then confirm the gap before the next letter is visibly about three times the gap inside the letter. Repeat until the whole line decodes. Then run it backwards: cover the original wording, read the pattern off the design, and write down what it says. If the two readings disagree — or if the output of any morse code tattoo generator handed you one flat string with no separators — re-encode the wording yourself from the verified chart above before the design goes anywhere near skin.",
  },
  {
    question: "Do I need to memorize the morse alphabet to design a morse code tattoo?",
    answer:
      "No. Work from a verified letter-by-letter chart like the patterns in the sections above, encode one letter at a time, and check the result against the worked examples. Memorizing the alphabet helps you spot an obvious error later, but the design itself should always come from a chart, not from memory.",
  },
  {
    question: "Why do morse code tattoos look so different from each other?",
    answer:
      "The code is only the message; the drawing is a separate decision. The same pattern can be a single minimal line, bold binary-style bars, a rising waveform, a bracelet band around the wrist, or the code sitting above the decoded word in script. Whatever style you pick, keep the marks even-weighted and well separated — ornamental flourishes on individual dots blur together within a few years.",
  },
  {
    question: "What are good morse code tattoo ideas that stay small?",
    answer:
      "Two to four initials, a single word like BREATHE or ENOUGH, a numeric date, or a short set of coordinates. All of them encode into a line short enough for a wrist, an ankle or behind the ear. Longer messages belong on placements with more horizontal run, like the forearm or collarbone.",
  },
  {
    question: "Does capitalization change the code?",
    answer:
      "No. Morse code has no letter casing, so LOVE, Love and love all encode identically. Choose the casing purely for how you want the decoded word to look if you plan to show it in lettering beneath the code.",
  },
  {
    question: "How long will the finished line be on skin?",
    answer:
      "As a planning rule, a four-letter word at comfortable spacing needs roughly two to three inches of horizontal run, and each extra letter adds about half an inch. Render the design at real size before the appointment — the generator on this page lets you match the exact dimensions — and shorten the wording rather than compressing separators if it will not fit.",
  },
  {
    question: "Can two people share one morse code tattoo?",
    answer:
      "Yes, and it is one of the nicest uses of the style. Each person wears half of a message that only completes when you are together, or the same short code in the same spot. Because the marks are geometric, matching tattoos come out looking genuinely identical.",
  },
  {
    question: "What does a morse code tattoo look like to people who cannot read it?",
    answer:
      "Abstract minimal linework — a quiet row of dots and dashes that reads as deliberate design rather than text. Someone who knows the code, or who takes the trouble to transcribe and decode it, can read the message, so treat the tattoo as private rather than secret and pick wording you are happy to have decoded.",
  },
  {
    question: "Should the decoded word appear underneath the code?",
    answer:
      "Only if you want it to. The hybrid style sacrifices some secrecy but guarantees the message is never lost, and it lets you render the word in a decorative font while the code stays austere above it. If you go this route, encode the word once, verify it, and let the generator below render the decoded version in real fonts so the two lines visually agree.",
  },
];

export const internalLinks = [
  {
    anchorText: "tattoo design generator",
    href: "/tattoo-design-generator",
    context: "Primary tool page: render your wording or morse line in real fonts and export a print-ready file.",
  },
  {
    anchorText: "fine line tattoo lettering",
    href: "/fine-line-tattoo-lettering",
    context: "Style guide for delicate single-weight lettering — the aesthetic most dot-and-dash tattoos borrow.",
  },
  {
    anchorText: "arm tattoo size chart",
    href: "/tattoo-size-chart/arm",
    context: "Forearm and upper-arm sizing guide for planning how much horizontal run your code line needs.",
  },
  {
    anchorText: "lettering styles",
    href: "/lettering-styles",
    context: "Browse lettering families if you want the decoded word shown beneath the code.",
  },
  {
    anchorText: "tattoo lettering alphabet",
    href: "/tattoo-lettering-alphabet",
    context: "Character reference for pairing the decoded word with the encoded line.",
  },
];

export const outro = {
  heading: "Verify the Code, Then Wear It Quietly",
  body:
    "Translate letter by letter, verify twice, keep the separators unmistakable, and preview at real size — that is the entire discipline behind a morse code tattoo that still decodes decades from now. The generator above handles the rendering; the checklist handles the rest.",
  ctaHref: "#morse-preview",
  ctaLabel: "Back to the generator",
};
