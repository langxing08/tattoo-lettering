// Tattoo font generator (copy and paste) — copy refreshed for strat-2026-12-20-9ed3566c
// (body deepened to ~400+ words at competitor depth; natural phrase coverage of
// tattoo fonts / copy and paste tattoo fonts / tattoo lettering copy and paste /
// free; original FAQ questions 2 and 3 merged into one). Prior expansions:
// strat-2026-12-18-9ed3566c and strat-2026-12-14-80d263d8.
// (on base 2468da60fdc1). The copy-paste tool lives on this page: the visitor
// types a word once, sees it rendered as fancy unicode characters in eight
// styles by the same src/unicode-map.js the SSG build uses for the
// server-rendered .cprow text, and copies any row with one tap — choose a
// font, render the wording, copy the text and take it away. Live typing and
// per-row copy come from /cp.js, whose contract this markup follows exactly
// (#txt input capped at 30 chars, .cprow rows with data-style/data-label plus
// .txt and .copy, default example "Maria"). Section order per the strategy:
// hero says up front that what you copy is text, not a tattoo draft -> on-page
// tool -> copy-paste-ready tattoo fonts -> how the copy-and-paste tool works
// -> what copied text can and cannot do for a real tattoo (the straight-to-
// artist answer, the copied-text-vs-generated-image roles and the tofu-box/
// device coverage notes live here as h3 sub-parts) -> fonts that stay readable
// when copied -> steps (choose, render, copy) -> style examples -> FAQ ->
// one-click entry to the main generator. No price copy, no paywall and no
// upgrade pitch anywhere on this page.
import { unicodeStyle } from "../../src/unicode-map.js";

export const metadata = {
  title: "Tattoo Font Generator Copy and Paste — Fancy Tattoo Fonts in One Tap",
  description:
    "Free tattoo font generator for copy and paste: type a name, date or phrase and copy it instantly as fancy unicode text in eight tattoo styles — plus what copied text can and cannot do for a real tattoo, and which devices show boxes and how to fix that.",
  alternates: { canonical: "/tattoo-font-generator-copy-and-paste" },
};

const pageCss = `
.tfc-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.tfc-hero h1{font-size:40px;line-height:1.15;margin:0 0 12px}
.tfc-hero p{font-size:18px;color:#4c463a;margin:0}
.tfc-hero-cta{margin:18px 0 0}
.tfc-button{display:inline-block;background:#6d4a1f;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;font-size:16px}
.tfc-button:hover{background:#583a17}
.tfc-article a{color:#6d4a1f}
.tfc-article a.tfc-button{color:#fff}
.tfc-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.tfc-article p{margin:0 0 14px}
.tfc-article h3{font-size:20px;margin:26px 0 8px;line-height:1.3}
.tfc-article ol,.tfc-article ul{margin:0 0 16px;padding-left:22px}
.tfc-article li{margin:0 0 8px}
.tfc-tool{margin:26px 0 8px;border:1px solid #d9d2c0;border-radius:12px;background:#fffdf6;padding:18px 16px;scroll-margin-top:24px}
.tfc-tool-title{font-size:20px;font-weight:700;margin:0 0 2px}
.tfc-tool label{display:block;font-size:14px;color:#4c463a;margin:12px 0 6px}
.tfc-input{width:100%;max-width:460px;box-sizing:border-box;padding:10px 12px;border:1px solid #b9ae94;border-radius:8px;font-size:18px;background:#fff;color:#1c1a16}
.tfc-hint{font-size:13px;color:#6b6455;margin:10px 0 0}
.tfc-rows{list-style:none;margin:12px 0 0;padding:0}
.tfc-rows .cprow{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px dashed #e4dcc8}
.tfc-rows .cprow:first-child{border-top:0}
.cprow .lbl{flex:0 0 128px;font-size:13px;color:#6b6455}
.cprow .txt{flex:1 1 auto;font-size:22px;line-height:1.3;overflow-wrap:anywhere}
.cprow .copy{flex:0 0 auto;background:#6d4a1f;color:#fff;border:0;border-radius:6px;padding:8px 14px;font-size:14px;cursor:pointer}
.cprow .copy:hover{background:#583a17}
@media (max-width:560px){.cprow .lbl{flex:0 0 92px}.cprow .txt{font-size:18px}}
.toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:#1c1a16;color:#f7f3e8;padding:10px 16px;border-radius:8px;font-size:15px;display:flex;align-items:center;gap:8px;z-index:50;box-shadow:0 6px 18px rgba(28,26,22,.3)}
.toast .dot{font-size:10px;color:#9fce7a}
.tfc-examples{margin:0 0 16px;padding:12px 16px;border:1px solid #d9d2c0;border-radius:10px;background:#fffdf6;list-style:none}
.tfc-examples li{margin:0 0 8px;font-size:16px}
.tfc-examples li:last-child{margin-bottom:0}
.tfc-faq h3{font-size:18px;margin:22px 0 6px}
.tfc-faq p{margin:0 0 12px}
.tfc-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
.tfc-footer a{color:#6d4a1f}
`;

// Row keys mirror CP_STYLES in src/unicode-map.js exactly — /cp.js re-renders
// each row from the same map on every keystroke via the data-style attribute.
const EXAMPLE_TEXT = "Maria"; // keep in sync with EXAMPLE in src/cp.js

const CP_ROWS = [
  { key: "boldScript", label: "Bold script", tag: "bold script" },
  { key: "script", label: "Script", tag: "script" },
  { key: "boldFraktur", label: "Bold fraktur", tag: "bold fraktur" },
  { key: "fraktur", label: "Fraktur", tag: "fraktur" },
  { key: "boldItalic", label: "Bold italic", tag: "bold italic" },
  { key: "italic", label: "Italic", tag: "italic" },
  { key: "bold", label: "Bold", tag: "bold" },
  { key: "sansBoldItalic", label: "Sans bold italic", tag: "sans bold italic" },
];

export default function Page() {
  return (
    <main className="tfc-page">
      <style>{pageCss}</style>

      <header className="tfc-hero">
        <h1>Tattoo Font Generator — Copy and Paste</h1>
        <p>
          Type a name, date or phrase once — copy it instantly as fancy unicode
          text in eight tattoo styles, script to blackletter to bold. It is a
          free tattoo font generator: no sign-up, no watermark and no limit on
          how many styles you copy and compare.
        </p>
        <p>
          What you copy here is text, not a tattoo draft. The style lives in
          the characters themselves, so the result pastes into notes, bios and
          messages like ordinary words — it is not an image, not a stencil and
          not a printable design. When the wording is settled, the main
          generator that exports the real ink-ready file is one click away at
          the bottom of this page.
        </p>
        <p className="tfc-hero-cta">
          <a className="tfc-button" href="#tfc-tool">Type your text and copy a style</a>
        </p>
      </header>

      <section id="tfc-tool" className="tfc-tool" aria-label="Copy-and-paste tattoo font tool">
        <p className="tfc-tool-title">Try your wording in every style — right here</p>
        <label htmlFor="txt">Type a name, date or short phrase (up to 30 characters)</label>
        <input
          id="txt"
          name="txt"
          type="text"
          defaultValue={EXAMPLE_TEXT}
          maxLength={30}
          autoComplete="off"
          spellCheck={false}
        />
        <ul className="tfc-rows">
          {CP_ROWS.map((row) => (
            <li key={row.key} className="cprow" data-style={row.key} data-label={row.tag}>
              <span className="lbl">{row.label}</span>
              <span className="txt">{unicodeStyle(row.key, EXAMPLE_TEXT)}</span>
              <button type="button" className="copy">Copy</button>
            </li>
          ))}
        </ul>
        <p className="tfc-hint">
          Every row is real selectable text rendered from your input — tap Copy
          and paste it anywhere plain text is accepted.
        </p>
        <script type="module" src="/cp.js" />
      </section>

      <article className="tfc-article">
        <h2>Copy-paste-ready tattoo fonts</h2>
        <p>
          Copy and paste tattoo fonts are letter styles that come out of the
          tool above as plain text you can drop anywhere: notes, bios, messages,
          comment drafts. Unlike a font file you would have to install first,
          these tattoo fonts travel as the characters themselves — every letter
          of your wording maps one-to-one onto a styled unicode character, so
          the spelling and letter count never change and only the look does.
          That is also why nothing breaks when the text moves between apps: the
          style is carried inside each character, not by a font the receiving
          device has to own. Typographic touches are handled for you: an
          apostrophe becomes the curly ’, a straight dash becomes an en dash,
          and spaces and punctuation pass through untouched.
        </p>
        <p>
          The copy-and-paste library carries eight style families: bold script,
          script, bold fraktur, fraktur, bold italic, italic, bold and sans
          bold italic. That covers the looks people actually ask for when
          sketching wording — flowing cursive, gothic blackletter, a clean bold
          serif and a few slanted, hand-drawn-feeling variants. For a deeper,
          style by style comparison of the full families behind these, see the{" "}
          <a href="/lettering-styles/">lettering styles</a> overview.
        </p>

        <h2>How the copy-and-paste tool works</h2>
        <p>
          The loop is deliberately short. You type your wording once — up to
          about thirty characters, the sweet spot for a tattoo line — and every
          style renders your text live as you type. Each styled row has a
          one-tap copy button, so you can grab the script version, the gothic
          version and the bold version of the same wording and paste all three
          into your notes to compare side by side.
        </p>
        <p>
          Everything runs in your browser. Nothing is uploaded, nothing is
          stored, and the styled text you see is produced by the same style map
          that drew the rows on load — what you copy is exactly what you saw.
          When a style does not suit your wording, just retype it and watch
          every character redraw instantly instead of touching any buttons.
          This is tattoo lettering copy and paste in its plainest form: the
          lettering lives inside the text itself, so the style follows your
          wording into any app that accepts a paste.
        </p>

        <h2>What copied text can and cannot do for a real tattoo</h2>
        <p>
          No — that is the one rule worth remembering before you fall in love
          with a style. The rows above are ordinary unicode characters wearing
          a costume: each device draws them with whatever fonts it happens to
          have, they carry no true curves, stroke weight or spacing, and no
          shop can print them as a stencil. A pasted line of fancy text is a
          suggestion, not a design — it settles what you want to say, never
          what gets inked.
        </p>

        <h3>What the copied text and the generated image each do</h3>
        <p>
          The copied text is the thinking tool. It travels anywhere plain text
          goes — notes, Instagram and TikTok bios, direct messages, comment
          drafts — so you can compare script against blackletter in seconds,
          share wording options with a partner or your artist, and lock the
          exact spelling and lettercase before anything is committed. It needs
          no account, and what you copy is exactly the characters you saw.
        </p>
        <p>
          The generated image is the deliverable. Because the{" "}
          <a href="/tattoo-design-generator/">tattoo design generator</a> draws
          your wording with the site's real font files, its export gives your
          artist something copied text never can: exact letterform curves,
          consistent stroke weight and even spacing on a plain background,
          sized for the placement you plan to wear. Sketch with the text; make
          the appointment with the file. For the letterform-level reading
          behind each family, the{" "}
          <a href="/tattoo-lettering-alphabet/">tattoo lettering alphabet</a>{" "}
          walks through the characters A to Z.
        </p>

        <h3>Which devices show boxes, and what to do about them</h3>
        <p>
          The empty squares — typesetters call them tofu — show up when a
          device has no font covering the styled characters. Most phones and
          computers from the last decade render all eight styles, but the
          usual offenders are: older Android phones whose system fonts predate
          the mathematical symbol blocks, apps that ship their own
          stripped-down font set (some chat apps under work profiles, e-reader
          apps, lightweight in-app browsers), and platforms that sanitize
          pasted text down to a basic alphabet.
        </p>
        <p>
          Three habits keep it under control. Favor the heavier styles — bold,
          bold script, bold fraktur and sans bold italic — whose characters
          have the widest font coverage. Test one copy in the actual app where
          the text is headed before you rely on it; what renders on this page
          is not a promise about every app. And know the failure is gentle: the
          characters themselves never change, so a device without the style
          just draws boxes or borrows a plainer font — your wording survives
          even when the look does not. Nothing on any device can break the
          exported file from the{" "}
          <a href="/tattoo-design-generator/">tattoo design generator</a>,
          which bakes the lettering into the image itself.
        </p>

        <h2>Fonts that stay readable when copied</h2>
        <p>
          Not every style survives the copy-paste journey equally well. Heavier
          faces — bold, bold italic, sans bold italic, bold script and bold
          fraktur — keep their thick, even strokes on almost any device, so
          they stay readable at small paste sizes and degrade gracefully in
          apps with limited font support. They are the safe picks for sharing.
        </p>
        <p>
          The thinner fraktur and mathematical italic variants carry more
          delicate hairlines, so the same text can look crisper on one phone
          and thinner on another. They are still perfectly usable — just test
          the paste in the actual app where you plan to use it before you rely
          on it. Two habits beat guesswork: paste a sample into the real target
          app, and read it at arm's length. If it survives both, the style
          travels well.
        </p>

        <h2>Aesthetic fonts and bios: where to go next</h2>
        <p>
          The eight styles above are tuned for tattoo wording. For profile
          dressing instead, the{" "}
          <a href="/aesthetic-font-generator/">aesthetic font generator</a>{" "}
          renders the same text in thirteen unicode looks — the spaced
          ａｅｓｔｈｅｔｉｃ vaporwave style, small caps, double-struck and
          more — each one tap to copy. Building a whole profile? The{" "}
          <a href="/aesthetic-bio-maker/">aesthetic bio maker</a> pairs bio
          templates with fancy fonts and divider symbols for Instagram,
          Discord, TikTok and Roblox, with a live preview and one-click copy.
          Working on a name tattoo rather than a bio? The{" "}
          <a href="/name-tattoo-fonts-generator/">name tattoo fonts generator</a>{" "}
          previews your exact name in dedicated name-tattoo fonts so you can
          settle on a style before you commit, and the{" "}
          <a href="/name-tattoo-generator">name tattoo generator</a> runs the
          full flow — name in, style picked, preview copied or exported — in
          one browser tool. And for the runic take on the same wording, the{" "}
          <a href="/tattoo-translator/">tattoo translator</a> translates your
          text into Elder and Younger Futhark runes — alongside these same
          eight unicode styles — with one-tap copy or a .txt export.
        </p>

        <h2>Steps: choose, render, copy</h2>
        <ol>
          <li>
            <strong>Choose.</strong> Pick the style family that fits the
            wording — script and fraktur for names and single words, bold or
            sans bold italic for dates, coordinates and short phrases. The
            eight rows in the tool above render at once, so you are choosing
            between real renders of your wording, not thumbnails.
          </li>
          <li>
            <strong>Render.</strong> Type your wording — a name, date or
            short phrase, spelling and lettercase included — in the tool at
            the top of this page. Every style row redraws your exact letters
            as you type, up to about thirty characters, the sweet spot for a
            tattoo line.
          </li>
          <li>
            <strong>Copy.</strong> Tap copy beside the styles you like and
            take the text away — paste it into notes, bios and messages to
            see how the wording feels out in the world, and grab two or three
            versions of the same line to compare side by side. When the
            wording is final, open the{" "}
            <a href="/tattoo-design-generator/">tattoo design generator</a>,
            where the same styles drive a live canvas — you set ink color,
            size and letter spacing for your real placement, roughly one inch
            for a wrist, two to three for a forearm — and download a
            high-resolution PNG or SVG your artist can trace as a stencil.
          </li>
        </ol>

        <h2>Style examples you can copy today</h2>
        <p>
          The tool above starts on Maria — the classic test word for tattoo
          lettering — rendered in the eight copy-paste styles. Here are the
          same characters, exactly as the tool outputs them:
        </p>
        <ul className="tfc-examples">
          {CP_ROWS.map((row) => (
            <li key={row.key}>{row.label}: {unicodeStyle(row.key, EXAMPLE_TEXT)}</li>
          ))}
        </ul>
        <p>
          The same styles work for whatever you are lettering. Names and
          single words suit the script and fraktur families; dates and
          coordinates suit the bold and sans bold italic families, which are
          the two styles that also carry digits; short phrases like a motto
          read best in bold or sans bold italic, where even stroke weight
          keeps the line legible once pasted small. Type your own wording into
          the tool above and every row redraws in seconds — then copy whichever
          one survives the squint test. Considering gothic specifically? The{" "}
          <a href="/old-english-tattoo-lettering/">Old English tattoo
          lettering</a> guide covers where blackletter belongs on the body.
        </p>

        <h2>FAQ</h2>
        <div className="tfc-faq">
          <h3>Can I copy more than one style for the same wording?</h3>
          <p>
            Yes — that is the point of the rows above. Tap Copy beside each
            style you like and paste them one under the other in your notes;
            comparing bold script against bold fraktur of the same wording side
            by side is the fastest way to pick a direction before you commit.
          </p>
          <h3>Why does the input stop at 30 characters, and do spaces, capitals and punctuation survive the copy?</h3>
          <p>
            Thirty characters is the sweet spot for a tattoo line — a name, a
            date or a short phrase — and the cap keeps every style row legible
            as you type; longer wording stops reading clearly at real placement
            sizes. Within those thirty characters, nothing about your wording
            changes: uppercase and lowercase keep their case, spaces pass
            through untouched, and only a little punctuation is dressed up — a
            straight apostrophe becomes the curly ’ and a plain dash becomes an
            en dash. The spelling and letter count never change.
          </p>
          <h3>Will the styled text look the same everywhere I paste it?</h3>
          <p>
            Almost everywhere, with a caveat: each device draws the characters
            with its own fonts, so heavier styles keep their shape nearly
            everywhere while thinner ones can lose a little weight. Paste a
            sample into the actual app you are heading for before you rely on
            it.
          </p>
          <h3>Is anything I type stored or uploaded?</h3>
          <p>
            No. Everything runs in your browser — nothing is uploaded, nothing
            is stored, and the text you copy is exactly the characters you saw
            rendered on the page.
          </p>
          <h3>Can I turn the copied text into the actual tattoo file?</h3>
          <p>
            Not on its own. Copied text carries no true curves, stroke weight
            or spacing, so no shop can print it as a stencil. Once the wording
            and style are settled, the{" "}
            <a href="/tattoo-design-generator/">tattoo design generator</a>{" "}
            turns the same wording into an ink-ready PNG or SVG your artist can
            trace.
          </p>
          <h3>Which copy-paste styles carry numbers for a date?</h3>
          <p>
            Bold and sans bold italic — they are the two families whose
            character sets include digits, which is why dates and coordinates
            read cleanly in those rows. Keep the digits at even width and the
            date stays legible on a finger or wrist.
          </p>
        </div>

        <h2>Ready for real ink? One click to the main generator</h2>
        <p>
          Copy-paste text settles the wording; the main generator makes the
          tattoo. When you know what the line should say and which style feels
          right, the{" "}
          <a href="/tattoo-design-generator/">tattoo design generator</a>
          renders it on a live canvas — skin-tone preview included — and
          exports the ink-ready PNG or SVG your artist traces.
        </p>
        <p className="tfc-hero-cta">
          <a className="tfc-button" href="/tattoo-design-generator/">Open the tattoo design generator</a>
        </p>
      </article>

      <footer className="tfc-footer">
        Part of tattooletter.site — free tattoo lettering tools and references. <a href="/">Back to home</a>.
      </footer>
    </main>
  );
}
