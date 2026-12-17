// Numbers tattoo lettering — guide page targeting the "number tattoo font
// generator" query family (strat-2026-12-12-cd13c637), with the roman numeral
// tattoo / roman numeral date tattoo / date tattoo fonts terms folded in.
// Fixed eight-section order: font picking -> date notations -> roman numeral
// year quick reference -> live 20+ font preview -> size and placement ->
// pitfalls -> FAQ -> try your date. Conversion path: read -> preview on the
// site's own renderer -> copy or download PNG. No prices, paywalls or upgrade
// prompts are rendered on this page; the preview and export guidance point at
// the site's own free, browser-based generator pages.
import FavoritesEntry from "../../src/components/FavoritesEntry";

export const metadata = {
  title: "Numbers Tattoo Lettering — Number Tattoo Font Generator for Dates & Roman Numerals",
  description:
    "How to pick fonts for number tattoos: digits vs roman numeral tattoo notation vs date abbreviations, a roman numeral year quick-reference, live preview of roman numbers tattoo fonts in 20+ typefaces, size and placement rules, IIII vs IV pitfalls, and date tattoo fonts you can try and download as PNG.",
  alternates: { canonical: "/numbers-tattoo-lettering" },
};

const pageCss = `
.ntl-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.ntl-hero h1{font-size:40px;line-height:1.15;margin:0 0 12px}
.ntl-hero p{font-size:18px;color:#4c463a;margin:0}
.ntl-cta{display:inline-block;margin-top:18px;padding:14px 22px;border-radius:10px;background:#1c1a16;color:#f7f3e8;font-weight:700;font-size:17px;text-decoration:none}
.ntl-cta:hover{opacity:.9}
.ntl-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.ntl-article h3{font-size:18px;margin:22px 0 6px;line-height:1.3}
.ntl-article p{margin:0 0 14px}
.ntl-article ul,.ntl-article ol{margin:0 0 16px;padding-left:22px}
.ntl-article li{margin:0 0 8px}
.ntl-article a{color:#6d4a1f}
.ntl-table{list-style:none;margin:0 0 16px;padding:0;display:grid;gap:8px}
.ntl-table li{border:1px solid #d9d2c0;border-radius:8px;background:#fffdf6;padding:10px 14px;display:flex;gap:14px;align-items:baseline;flex-wrap:wrap}
.ntl-table .ntl-year{font-weight:700;min-width:64px}
.ntl-table .ntl-roman{font-size:20px;letter-spacing:1px}
.ntl-table .ntl-note{font-size:14px;color:#6b6455}
.ntl-faq h3{font-size:17px;margin:20px 0 6px}
.ntl-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
.ntl-footer a{color:#6d4a1f}
`;

// Quick-reference rows: the years most often tattooed, with the exact roman
// numeral spelling. Kept as data so the table stays scannable and consistent.
const ROMAN_YEARS = [
  { year: "1970", roman: "MCMLXX", note: "Classic band-era dates." },
  { year: "1985", roman: "MCMLXXXV", note: "Long string — test it small before committing." },
  { year: "1990", roman: "MCMXC", note: "Compact: the 900 collapses into CMXC." },
  { year: "1995", roman: "MCMXCV", note: "Same subtraction rule as 1990." },
  { year: "1999", roman: "MCMXCIX", note: "The longest 4-digit year — check the ending ligature." },
  { year: "2000", roman: "MM", note: "Shortest possible year; ideal for tiny placements." },
  { year: "2008", roman: "MMVIII", note: "Popular birth-year pick." },
  { year: "2015", roman: "MMXV", note: "Reads cleanly in almost every date tattoo font." },
  { year: "2020", roman: "MMXX", note: "Symmetric — pairs well with serif styles." },
  { year: "2024", roman: "MMXXIV", note: "Watch the IV: some artists carve IIII instead." },
  { year: "2025", roman: "MMXXV", note: "Balanced width for wrist and forearm pieces." },
  { year: "2026", roman: "MMXXVI", note: "This year's dates, ready to preview below." },
];

export default function Page() {
  return (
    <main className="ntl-page">
      <style>{pageCss}</style>

      <header className="ntl-hero">
        <h1>Numbers Tattoo Lettering</h1>
        <p>
          Numbers are the most-tattooed characters after names: birthdays, anniversaries,
          coordinates and jersey digits. This guide covers how a number tattoo font generator
          works, how to write a date three different ways, a roman numeral year quick-reference,
          and how to preview your numbers in real date tattoo fonts before the appointment.
        </p>
        <a className="ntl-cta" href="/tattoo-design-generator/">
          Preview your numbers in 20+ fonts
        </a>
      </header>

      <FavoritesEntry />

      <article className="ntl-article">
        <h2>How to choose a font for a number tattoo</h2>
        <p>
          A number tattoo font generator does one job: it renders the digits or numerals you type
          in real tattoo fonts so you can judge the shapes at the size you plan to wear. Numbers
          are less forgiving than letters — every digit must be instantly distinguishable, and a
          stylistic 1 or 7 can blur at small sizes. Pick the style family first, then the font
          inside it:
        </p>
        <ul>
          <li>
            <strong>Classic serif and roman numerals</strong> — the timeless roman numeral tattoo
            choice. Roman capitals with fine entry strokes stay legible at almost any size and sit
            comfortably next to existing work.
          </li>
          <li>
            <strong>Old English and blackletter digits</strong> — bold and traditional, but dense
            at small sizes; the 3, 5 and 8 can merge into texture below about one centimeter.
          </li>
          <li>
            <strong>Typewriter and minimal digits</strong> — even-width, big open counters, the
            safest date tattoo fonts for fingers, wrists and coordinates.
          </li>
          <li>
            <strong>Script-flavored numerals</strong> — romantic but risky: hand-drawn digits vary
            wildly between fonts, so always compare two or three side by side.
          </li>
        </ul>
        <p>
          For a full walkthrough on matching typefaces to placement and skin, read the{" "}
          <a href="/tattoo-design-font-generator/">tattoo design font generator</a> guide.
        </p>

        <h2>Three ways to write a date: digits, roman numerals, abbreviations</h2>
        <p>
          Before you touch any date tattoo fonts, decide the notation — it changes everything
          downstream:
        </p>
        <ol>
          <li>
            <strong>Digits</strong> — <em>12.12.2026</em> or <em>12·12·26</em>. Shortest to render,
            easiest to read at tiny sizes, and dot or interpunct separators keep the run from
            becoming a wall of ink.
          </li>
          <li>
            <strong>Roman numerals</strong> — <em>XII·XII·MMXXVI</em>. The classic roman numeral
            date tattoo: it hides the exact birthday from casual readers while staying personal,
            and it renders beautifully in serif and Roman-capital styles.
          </li>
          <li>
            <strong>Abbreviations</strong> — <em>DEC 12 ’26</em> or the day written out in full.
            Adds letterforms to the mix, so it needs a wider placement and a font family whose
            letters and digits share the same stroke logic.
          </li>
        </ol>
        <p>
          Notation first, font second. A roman numeral date tattoo that works in a classic serif
          can fall apart in a condensed blackletter, so fix the wording before you fix the style.
        </p>

        <h2>Roman numeral year quick-reference</h2>
        <p>
          Copy your year straight from this table, then preview it below in roman numbers tattoo
          fonts. Subtraction pairs (CM = 900, XC = 90, IX = 9, IV = 4) keep the strings shorter
          than additive spelling:
        </p>
        <ul className="ntl-table">
          {ROMAN_YEARS.map((row) => (
            <li key={row.year}>
              <span className="ntl-year">{row.year}</span>
              <span className="ntl-roman">{row.roman}</span>
              <span className="ntl-note">{row.note}</span>
            </li>
          ))}
        </ul>

        <h2>Roman numerals in 20+ fonts, live</h2>
        <p>
          This page is paired with the site's own font-rendering preview: type your numbers or a
          full date into the generator and it renders live in more than twenty tattoo fonts —
          every keystroke redraws the design, so you can switch between serif, blackletter and
          typewriter styles on the exact string you plan to wear. The preview is free and runs in
          your browser; when you are happy, copy the text or download a PNG of your wording and
          hand it to your artist. Open the{" "}
          <a href="/tattoo-design-generator/">tattoo design generator</a> and paste the roman
          numerals straight from the table above.
        </p>

        <h2>Size and placement advice for number tattoos</h2>
        <p>
          The same numerals can succeed on the forearm and fail on a finger. As a rule of thumb:
          wrist, finger and inner-arm pieces stay legible at roughly 1–2&nbsp;cm of height, which
          favors classic serif and typewriter date tattoo fonts — dense blackletter digits merge
          when they shrink. Forearm, chest and thigh pieces have room for a full roman numeral
          date tattoo at 3&nbsp;cm and up, where long strings like MCMLXXXV finally get the width
          they need. Always test the rendering at the real millimeter size, not at screen scale;
          the size controls in the generator match actual placement dimensions so what you export
          is what you wear.
        </p>

        <h2>Pitfalls: IIII or IV, and ligature ambiguity</h2>
        <ul>
          <li>
            <strong>IIII vs IV.</strong> Clock faces and some classical engraving traditions use
            IIII, but a modern roman numeral tattoo conventionally uses IV. Neither is "wrong" —
            the mistake is mixing styles or finding out after the stencil. Decide deliberately and
            tell your artist which form you chose.
          </li>
          <li>
            <strong>Subtraction pairs run together.</strong> CM, XC, IX and XL rely on a smaller
            letter before a bigger one. In condensed fonts the pair can read as one glyph — check
            MCMXCIX letter by letter in the preview before you commit.
          </li>
          <li>
            <strong>Ligature ambiguity.</strong> Decorative fonts merge VI, IX and XI into flour
            shapes; on skin, a merged IX becomes unreadable upside-down. Prefer fonts that keep
            clear space between the letters of a subtraction pair.
          </li>
          <li>
            <strong>Digits that mirror.</strong> A hand-drawn 6 and 9 can flip in script styles —
            if your date contains both, test that pair explicitly.
          </li>
        </ul>

        <h2>Number tattoo font generator FAQ</h2>
        <div className="ntl-faq">
          <h3>Is the number tattoo font generator free?</h3>
          <p>
            Yes. Typing numbers or dates, switching styles and previewing at realistic sizes runs
            entirely in your browser — no account and no limits on how many variations you try.
          </p>
          <h3>Can I preview roman numerals, not just digits?</h3>
          <p>
            That is the point of the pairing: paste MCMLXXXV or XII·XII·MMXXVI into the preview
            and every roman numbers tattoo font redraws it live, so you can compare serif,
            blackletter and typewriter spellings of the same date side by side.
          </p>
          <h3>What do I give my artist?</h3>
          <p>
            The downloaded PNG of your exact wording in the chosen font, shown at the size you
            plan to wear. Confirm the notation out loud — digits, roman numerals or abbreviation —
            and confirm every IIII/IV decision before the stencil is made.
          </p>
          <h3>Where can I learn the rest of the alphabet?</h3>
          <p>
            Pick characters letter by letter from the{" "}
            <a href="/tattoo-lettering-alphabet/">tattoo lettering alphabet</a>, or compare the
            style families on the{" "}
            <a href="/lettering-styles/">tattoo lettering styles</a> page.
          </p>
        </div>

        <h2>Try your date, then copy or download</h2>
        <p>
          Everything above comes down to one action: put your real numbers into the preview. Open
          the <a href="/tattoo-design-generator/">tattoo design generator</a>, type your date in
          digits or roman numerals, cycle through the twenty-plus fonts until the shapes hold up
          at your placement size, then copy the text or download a PNG for your artist. Want styled
          plain text for bios and messages first? Try the{" "}
          <a href="/tattoo-font-generator-copy-and-paste/">tattoo font generator (copy and paste)</a>.
        </p>
      </article>

      <footer className="ntl-footer">
        Part of tattooletter.site — free tattoo lettering tools and references. <a href="/">Back to home</a>.
      </footer>
    </main>
  );
}
