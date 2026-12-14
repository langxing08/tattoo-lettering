// /writing-systems — rebuilt for strat-2026-12-14-060082e2. The hub previously
// reused headings that duplicated the homepage; the page now carries its own
// section set: "Eight systems, one rule: bring verified text", "Compared:
// what you bring vs what we render", "Which system suits a name, which a
// date", a hub FAQ that contains ONLY per-system verification questions, and
// "Entries to each system's generator". No pricing and no upsell copy here —
// conversion lives on the tool pages. Style detail stays on /lettering-styles/;
// this page is the rulebook + router for the eight systems.
export const metadata = {
  title: "Tattoo Writing Systems — Bring Verified Text, We Render It",
  description:
    "The eight tattoo writing systems on tattooletter.site compared in one place: what text you must verify before rendering, which system suits a name or a date, per-system verification questions, and direct entries into each system's generator.",
  alternates: { canonical: "/writing-systems" },
};

const pageCss = `
.ws-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.ws-hero h1{font-size:40px;line-height:1.15;margin:0 0 12px}
.ws-hero p{font-size:18px;color:#4c463a;margin:0}
.ws-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.ws-article p{margin:0 0 14px}
.ws-article ol,.ws-article ul{margin:0 0 16px;padding-left:22px}
.ws-article li{margin:0 0 10px}
.ws-article a{color:#6d4a1f}
.ws-systems{list-style:none;margin:0 0 16px;padding:0;display:grid;gap:10px}
.ws-systems li{border:1px solid #d9d2c0;border-radius:10px;background:#fffdf6;padding:12px 14px}
.ws-systems strong{display:block;font-weight:700}
.ws-systems span{display:block;font-size:14px;color:#6b6455;margin-top:2px}
.ws-compare{width:100%;border-collapse:collapse;margin:0 0 16px;font-size:15px}
.ws-compare th,.ws-compare td{border:1px solid #d9d2c0;padding:10px 12px;text-align:left;vertical-align:top}
.ws-compare th{background:#fffdf6;font-weight:700}
.ws-faq h3{font-size:17px;margin:20px 0 6px}
.ws-entries{list-style:none;margin:0 0 16px;padding:0;display:grid;gap:10px}
.ws-entries li{border:1px solid #d9d2c0;border-radius:10px;background:#fffdf6;padding:12px 14px}
.ws-entries a{font-weight:700;color:#1c1a16;text-decoration:none}
.ws-entries a:hover{text-decoration:underline}
.ws-entries span{display:block;font-size:14px;color:#6b6455;margin-top:2px}
.ws-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
`;

export default function Page() {
  return (
    <main className="ws-page">
      <style>{pageCss}</style>

      <header className="ws-hero">
        <h1>Tattoo Writing Systems</h1>
        <p>
          Eight writing systems, one hub: compare their rules, verify your text
          against the right checklist, then hand it to the generator built for
          that system. Nothing renders until the wording is verified.
        </p>
      </header>

      <article className="ws-article">
        {/* ① The one rule that governs all eight systems */}
        <h2>Eight systems, one rule: bring verified text</h2>
        <p>
          This site renders eight writing systems — Latin script and cursive,
          Old English and blackletter, classic serif capitals, typewriter and
          minimal caps, handwriting, Elder Futhark runes, the Greek alphabet,
          and fine line and Chicano lettering. They share exactly one rule:
          <strong> you bring the verified text, we only render it.</strong> The
          generators on this site are typefaces, not translators. They will
          draw whatever characters you type, faithfully — including a misspelled
          name, the wrong rune for a sound, or a Greek sigma in the wrong
          position. Verification happens before the tool, never after: confirm
          the spelling, the script mapping and the character set on this page,
          then paste the checked wording in. If you are unsure what a rune or
          Greek letter actually means before committing it to skin, read the{"
          )}
          <a href="/rune-tattoo-meanings">rune tattoo meanings</a> reference
          first — a rendered glyph is only as correct as the text behind it.
        </p>

        {/* ② Bring vs render, side by side */}
        <h2>Compared: what you bring vs what we render</h2>
        <table className="ws-compare">
          <thead>
            <tr>
              <th>You bring</th>
              <th>We render</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                Exact wording, spelling checked letter by letter against a
                source you trust.
              </td>
              <td>
                Those exact characters in real font files — no substitutions,
                no "closest match" letterforms.
              </td>
            </tr>
            <tr>
              <td>
                A verified script mapping for non-Latin systems (Latin letter →
                rune, Latin letter → Greek letter), confirmed per character.
              </td>
              <td>
                Each mapped glyph drawn in the system&apos;s typeface, including
                position-sensitive forms such as the Greek final sigma.
              </td>
            </tr>
            <tr>
              <td>
                A decision on format where one exists — date as numerals or
                month names, name as given name or full name.
              </td>
              <td>
                The format you chose, at the size and ink color you set, with
                long words auto-shrunk to stay legible.
              </td>
            </tr>
            <tr>
              <td>Nothing more — no translation, no invented glyphs.</td>
              <td>
                A live skin-tone preview and a print-ready PNG or SVG export
                your artist can trace as a stencil.
              </td>
            </tr>
          </tbody>
        </table>

        {/* ③ Name vs date, system by system */}
        <h2>Which system suits a name, which a date</h2>
        <ul>
          <li>
            <strong>Names:</strong> Latin cursive and handwriting carry the
            personal weight a name tattoo usually wants; Old English and
            blackletter give a name chest-piece presence but need more width.
            Fine line and Chicano scripts hold a name at small sizes better
            than dense blackletter does.
          </li>
          <li>
            <strong>Dates:</strong> classic serif capitals and typewriter caps
            stay legible at 1–2&nbsp;cm, which is why they are the default for
            wrist and inner-arm dates. Numerals exist in every Latin system;
            month names read better in serif, single numerals read better in
            typewriter.
          </li>
          <li>
            <strong>Words you want letter-by-letter:</strong> the Greek
            alphabet and Elder Futhark runes are character systems — every
            letter maps to a glyph, so they suit short words and initials more
            than long phrases. Verify the mapping per character before
            rendering; the systems do not translate meaning, only spell.
          </li>
          <li>
            <strong>Either, at scale:</strong> typewriter and serif both
            survive shrinking; script and blackletter do not. Match the system
            to the placement first, then the style.
          </li>
        </ul>

        {/* ④ FAQ — per-system verification questions only */}
        <h2>Hub FAQ: per-system verification questions only</h2>
        <div className="ws-faq">
          <h3>Latin cursive &amp; handwriting — is every letter connected?</h3>
          <p>
            Check the joined pairs at the size you plan to ink: cursive fonts
            connect most lowercase letters, and a double letter (mm, ll) is
            where breaks show. Confirm the spelling in lowercase before
            capitalizing a first letter — some script fonts have no true
            capital form.
          </p>
          <h3>Old English &amp; blackletter — which characters are missing?</h3>
          <p>
            Verify that every character of your word exists in the blackletter
            set: ampersands, numerals and some lowercase forms are the usual
            gaps. Type the word, zoom the preview, and check each glyph — do
            not assume a full Latin alphabet.
          </p>
          <h3>Classic serif &amp; typewriter — is the date format fixed?</h3>
          <p>
            Decide numerals or month name before rendering, and check the
            numeral shapes (a serif &ldquo;1&rdquo; and a typewriter
            &ldquo;1&rdquo; read differently at small size). Typewriter sets use
            straight quotes only — no smart punctuation.
          </p>
          <h3>Elder Futhark runes — does each Latin letter map?</h3>
          <p>
            The 24-rune futhark does not cover every Latin letter one-to-one:
            confirm per character how your word converts (th, c/k and vowel
            choices are the classic traps), and never invent a rune to fill a
            gap. If the meaning of the word matters as much as the spelling,
            read the rune meanings reference first.
          </p>
          <h3>Greek alphabet — medial or final sigma?</h3>
          <p>
            Greek uses two lowercase sigma forms: σ mid-word, ς at the end.
            Check accents (a tattoo usually drops them), confirm the spelling
            against a written Greek source, and confirm your capitalization
            choice renders in the font.
          </p>
          <h3>Fine line &amp; Chicano — does it read at final size?</h3>
          <p>
            Verify the smallest placement you are considering: fine line scripts
            keep loops legible around 1–2&nbsp;cm of height, but dense flourish
            merges when shrunk. Confirm every connected stroke survives the
            preview at that size before exporting.
          </p>
        </div>

        {/* ⑤ Direct entries into each system's generator */}
        <h2>Entries to each system&apos;s generator</h2>
        <p>
          Verified your text? Take it straight into the entry that matches the
          system:
        </p>
        <ul className="ws-entries">
          <li>
            <a href="/tattoo-design-generator/">Tattoo design generator</a>
            <span>
              Main entry for the Latin systems — cursive, blackletter, serif,
              typewriter, handwriting and fine line/Chicano styles. Type the
              verified wording, pick the style, preview on skin, export.
            </span>
          </li>
          <li>
            <a href="/viking-tattoo-generator">Viking tattoo generator</a>
            <span>
              Entry for the Elder Futhark rune system — render your verified
              letter-to-rune mapping in rune typefaces.
            </span>
          </li>
          <li>
            <a href="/tattoo-lettering-alphabet/">Tattoo lettering alphabet</a>
            <span>
              Letter-by-letter entry — browse full A–Z glyph sets across the
              systems before committing a word, including the Greek alphabet.
            </span>
          </li>
          <li>
            <a href="/tattoo-font-generator-copy-and-paste/">
              Tattoo font generator (copy and paste)
            </a>
            <span>
              For styles that survive as plain copied text — choose a font,
              render your verified text, copy it away to messages or bios.
            </span>
          </li>
          <li>
            <a href="/lettering-styles/">Tattoo lettering styles</a>
            <span>
              Style-level entry — deep comparisons of each family before you
              commit to the generator.
            </span>
          </li>
        </ul>
        <p>
          The rule follows you into every entry: the tool renders verified
          text — it never verifies it for you.
        </p>
      </article>

      <footer className="ws-footer">
        Part of tattooletter.site — free tattoo lettering tools and references.
      </footer>
    </main>
  );
}
