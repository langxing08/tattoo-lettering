// Tattoo text generator — new landing page (change 增长·2026-12-28,
// task_ee8fb1178e3d480b9cd8) built to receive the "tattoo text generator"
// search demand (≈880 searches/month, KD 18%) and its variants ("tattoo text
// maker", "tattoo words generator", "text to tattoo lettering"). The page
// follows the structure of app/morse-code-tattoo-generator/page.tsx: a server
// component with static metadata and a canonical path, one scoped <style>
// block, a hero, the same embedded generator component the homepage and the
// morse page use (components/tattoo-design-generator/TattooDesignGenerator),
// original body copy with worked text examples, style guidance, size and
// placement notes, an FAQ block and cross-links to the home page,
// /tattoo-font-generator-copy-and-paste, /ambigram-tattoo-generator and
// /arabic-tattoo-generator. No new routes, no layout or analytics changes.
import TattooDesignGenerator from "../../components/tattoo-design-generator/TattooDesignGenerator";

export const metadata = {
  title: "Tattoo Text Generator — Turn Any Text into Tattoo Lettering",
  description:
    "Free tattoo text generator: type a name, date or phrase and see it rendered instantly in real tattoo fonts — script, Old English, serif, typewriter and handwriting — with original wording examples, style-by-style guidance, placement notes and the answers people need before the text goes on skin.",
  alternates: { canonical: "/tattoo-text-generator" },
};

const pageCss = `
.ttg-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.ttg-hero h1{font-size:40px;line-height:1.15;margin:0 0 12px}
.ttg-hero p{font-size:18px;color:#4c463a;margin:0}
.ttg-cta{display:inline-block;margin-top:18px;padding:14px 22px;border-radius:10px;background:#1c1a16;color:#f7f3e8;font-weight:700;font-size:17px;text-decoration:none}
.ttg-cta:hover{opacity:.9}
.ttg-tool{margin:26px 0 8px;scroll-margin-top:24px}
.ttg-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.ttg-article h3{font-size:18px;margin:22px 0 6px;line-height:1.3}
.ttg-article p{margin:0 0 14px}
.ttg-article ol,.ttg-article ul{margin:0 0 16px;padding-left:22px}
.ttg-article li{margin:0 0 8px}
.ttg-article a{color:#6d4a1f}
.ttg-examples{list-style:none;margin:0 0 16px;padding:0;display:grid;gap:10px}
.ttg-examples li{border:1px solid #d9d2c0;border-radius:10px;background:#fffdf6;padding:12px 14px}
.ttg-examples strong{display:block;margin-bottom:4px;font-size:17px}
.ttg-examples span{display:block;font-size:14px;color:#6b6455}
.ttg-styles{list-style:none;margin:0 0 16px;padding:0;display:grid;gap:10px}
.ttg-styles li{border:1px solid #d9d2c0;border-radius:10px;background:#fffdf6;padding:12px 14px}
.ttg-styles a{font-weight:700;color:#1c1a16;text-decoration:none}
.ttg-styles a:hover{text-decoration:underline}
.ttg-styles span{display:block;font-size:14px;color:#6b6455;margin-top:2px}
.ttg-faq h3{font-size:17px;margin:20px 0 6px}
.ttg-faq p{margin:0 0 12px}
.ttg-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
.ttg-footer a{color:#6d4a1f}
`;

// Original worked examples: common wordings paired with the lettering family
// that carries them — the pairing is the content, not just the words.
const EXAMPLES = [
  {
    text: "Maria — script",
    note: "A single flowing name: connected script carries a first name at wrist or forearm size, and the long entry and exit strokes give it the movement typed letters never have.",
  },
  {
    text: "12.08.2019 — typewriter or bold serif",
    note: "Dates live and die by even digit width. Minimal caps and serif families keep every numeral the same height, so a birthdate stays legible at 1–2 cm on a finger or inner arm.",
  },
  {
    text: "Carpe diem — classic serif",
    note: "A motto in Roman capitals reads as a statement. Capitals hold their shape at a distance, which is why a phrase this length wears serif so well across a forearm.",
  },
  {
    text: "M + J — handwriting",
    note: "Two initials in pen-note strokes make a small, personal matching piece. The irregular baseline is the charm — keep the size modest and place it where the skin stays flat.",
  },
  {
    text: "Family — Old English",
    note: "Dense blackletter wants room: bold traditional caps carry a chest or outer-forearm piece, but the same word melts into texture when it shrinks below 3 cm.",
  },
];

// Style picker entries: link-only cards pointing at the dedicated style
// comparison page, mirroring the homepage convention of not duplicating
// style body copy here.
const STYLE_LINKS = [
  {
    name: "Script & fine cursive",
    blurb: "Connected, hand-drawn flow — the classic pick for first names and single words at small sizes.",
  },
  {
    name: "Old English & blackletter",
    blurb: "Bold traditional caps with chest-piece energy — give them 3 cm or more or they merge into texture.",
  },
  {
    name: "Classic serif",
    blurb: "Timeless Roman capitals that stay legible at almost any size — the safe pick for mottos and dates.",
  },
  {
    name: "Typewriter & minimal caps",
    blurb: "Quiet, even letterforms for dates, coordinates and other small placements.",
  },
  {
    name: "Handwriting",
    blurb: "Personal pen-note strokes for initials, small matching pieces and memorial work.",
  },
];

export default function Page() {
  return (
    <main className="ttg-page">
      <style>{pageCss}</style>

      <header className="ttg-hero">
        <h1>Tattoo Text Generator</h1>
        <p>
          Type any name, date or phrase and see it rendered in real tattoo
          fonts — script, Old English, serif, typewriter and handwriting — on a
          preview you can set to skin tone. Free and browser-based: pick the
          style that fits your wording, then export a print-ready file your
          artist can trace.
        </p>
        <a className="ttg-cta" href="#ttg-tool">
          Generate your tattoo text
        </a>
      </header>

      <section id="ttg-tool" className="ttg-tool" aria-label="Tattoo text generator">
        <TattooDesignGenerator />
      </section>

      <article className="ttg-article">
        <h2>Turn any text into tattoo lettering</h2>
        <p>
          Typed text and tattoo lettering are two different languages. The
          words in your notes app sit flat on a white screen; a tattoo has to
          carry those same words on skin that curves, moves and catches light,
          with stroke weight and spacing that survive years of wear. This
          tattoo text generator closes that gap: type your wording once and it
          is rendered in real tattoo font files — the same fonts this site
          ships everywhere — so what you are judging is the lettering itself,
          not a placeholder.
        </p>
        <p>
          Nothing here is a generic font swap. Every family below was drawn for
          ink: connected script with entry and exit strokes, blackletter caps
          with the density traditional chest pieces are built on, Roman
          capitals that hold their shape at a distance. Set the canvas
          background to <em>Skin tone</em> to see how the lettering reads on
          your placement, or to <em>Transparent</em> for a clean line drawing
          your artist can trace as a stencil.
        </p>

        <h2>How to generate your tattoo text</h2>
        <ol>
          <li>
            <strong>Type your text</strong> — a first name, a full name, a
            date, coordinates or a short motto. Long words auto-shrink to fit
            the canvas, and around thirty characters is the sweet spot for a
            line that stays legible.
          </li>
          <li>
            <strong>Pick a style and font</strong>, then fine-tune the ink
            color and background — the skin-tone background previews the
            ink-on-skin read, and the transparent one gives your artist a
            stencil-ready line drawing.
          </li>
          <li>
            <strong>Export the design</strong> as a print-ready PNG or SVG with
            the font embedded and hand the file to your artist. Nothing is
            committed until you export, and nothing you type is uploaded in the
            meantime.
          </li>
        </ol>

        <h2>Tattoo text examples to start from</h2>
        <p>
          Not every wording suits every style — half of a bad name tattoo is a
          style mismatch. These original starting points pair common wordings
          with the family that carries them; type each one into the generator
          above and compare:
        </p>
        <ul className="ttg-examples">
          {EXAMPLES.map((example) => (
            <li key={example.text}>
              <strong>{example.text}</strong>
              <span>{example.note}</span>
            </li>
          ))}
        </ul>

        <h2>Which tattoo text style fits your wording</h2>
        <p>
          The generator renders the main tattoo lettering families, and each
          earns its place differently:
        </p>
        <ul className="ttg-styles">
          {STYLE_LINKS.map((style) => (
            <li key={style.name}>
              <a href="/lettering-styles/">{style.name}</a>
              <span>{style.blurb}</span>
            </li>
          ))}
        </ul>
        <p>
          The full family-by-family comparison — with examples for every style
          — lives on the <a href="/lettering-styles/">lettering styles</a>{" "}
          page, and if you are choosing glyphs as well as fonts, the{" "}
          <a href="/tattoo-lettering-alphabet/">tattoo lettering alphabet</a>{" "}
          breaks the characters down letter by letter.
        </p>

        <h2>From generated text to real ink</h2>
        <p>
          The export is the deliverable. Because the tool draws your wording
          with real font files, the PNG and SVG it produces carry exact
          letterform curves, consistent stroke weight and even spacing on a
          plain background, sized with the slider for the placement you plan to
          wear. That file is what your artist traces — a screenshot of styled
          text never is.
        </p>
        <p>
          If what you want first is text you can paste — into a bio, a direct
          message, a comment draft — that is a different tool with a different
          output: the{" "}
          <a href="/tattoo-font-generator-copy-and-paste">
            tattoo font generator (copy and paste)
          </a>{" "}
          turns your wording into styled unicode characters that travel as
          plain text. Sketch the wording there; make the appointment with the
          file you export here.
        </p>

        <h2>Size and placement for generated text</h2>
        <p>
          Match the size to the placement before you export. Wrist, finger and
          inner-arm pieces stay legible at roughly 1–2&nbsp;cm of letter
          height, which favors fine cursive and typewriter families — dense
          blackletter merges into texture at that size. Forearm, chest and
          shoulder pieces have room for script and Old English at 3&nbsp;cm and
          up, and ribs and the back favor larger, flowing lines that follow the
          body. For placement-by-placement numbers, the{" "}
          <a href="/tattoo-size-chart/arm">arm tattoo size chart</a> and the{" "}
          <a href="/tattoo-size-chart/wrist">wrist tattoo size chart</a> list
          the exact widths to set before you export.
        </p>

        <h2>Tattoo text generator FAQ</h2>
        <div className="ttg-faq">
          <h3>Is this tattoo text generator free?</h3>
          <p>
            Yes. It runs entirely in your browser — no account, no watermark
            and no limit on how many names, dates or phrases you try in every
            style. Your first exported design is free.
          </p>
          <h3>What text can I put in?</h3>
          <p>
            Any wording that fits one tattoo line: a first name, a full name, a
            date, coordinates or a short motto. Long words auto-shrink to fit
            the canvas, and around thirty characters is where a line stops
            reading clearly at real placement sizes — shorter usually looks
            better.
          </p>
          <h3>Will the finished tattoo look exactly like the preview?</h3>
          <p>
            The fonts are real, but skin moves: expect your artist to adjust
            curve and line weight to the placement, and the exported file gives
            them the exact letterforms to adjust from. For the deeper
            walkthrough on matching typefaces to placement and skin, read the{" "}
            <a href="/tattoo-design-font-generator/">tattoo design font generator</a>{" "}
            guide.
          </p>
          <h3>Can I copy the generated text and paste it into Instagram or my notes?</h3>
          <p>
            The tool above outputs a design file, not styled characters — a
            stencil needs true curves that pasted text cannot carry. If you
            want the wording as copyable text, the{" "}
            <a href="/tattoo-font-generator-copy-and-paste">
              copy-and-paste tattoo font generator
            </a>{" "}
            renders the same wording in eight styles you can paste anywhere
            plain text is accepted.
          </p>
          <h3>Which style works best for a name tattoo?</h3>
          <p>
            For most first names, script — the connected strokes carry a single
            word well at small sizes. If the name has to stay legible at a
            glance, classic serif caps are the safe pick. Compare the families
            side by side on the <a href="/lettering-styles/">lettering styles</a>{" "}
            page, and check individual letters on the{" "}
            <a href="/tattoo-lettering-alphabet/">tattoo lettering alphabet</a>.
          </p>
          <h3>Can the same text be drawn to read upside down?</h3>
          <p>
            Not by a straight render — that is an ambigram, a deliberately
            constructed design in which one layout carries two readings. If you
            want a name that works upright and inverted, the{" "}
            <a href="/ambigram-tattoo-generator">ambigram tattoo generator</a>{" "}
            builds exactly that.
          </p>
          <h3>Can I generate tattoo text in Arabic script?</h3>
          <p>
            Yes — but do not trust a generic font swap with it: Arabic
            lettering runs right-to-left and its letters change shape with the
            words around them. The{" "}
            <a href="/arabic-tattoo-generator">arabic tattoo generator</a>{" "}
            renders verified right-to-left calligraphy for names and short
            phrases.
          </p>
        </div>

        <h2>Keep exploring tattoo lettering</h2>
        <ul>
          <li>
            Start over from the <a href="/">tattoo lettering generator</a>{" "}
            home page — type your name straight into the main tool.
          </li>
          <li>
            Turn a word or a date into dots and dashes with the{" "}
            <a href="/morse-code-tattoo-generator">morse code tattoo generator</a>.
          </li>
          <li>
            Weighing delicate linework instead? Read the{" "}
            <a href="/fine-line-tattoo-lettering">fine line tattoo lettering</a>{" "}
            guide.
          </li>
          <li>
            Budget the piece before you book with the{" "}
            <a href="/tattoo-price-calculator">tattoo price calculator</a>.
          </li>
          <li>
            Curious how the same wording reads in runes? The{" "}
            <a href="/tattoo-translator/">tattoo translator</a> renders it
            letter for letter in Elder and Younger Futhark plus the eight
            copyable unicode lettering styles.
          </li>
        </ul>
      </article>

      <footer className="ttg-footer">
        Part of tattooletter.site — free tattoo lettering tools and references.{" "}
        <a href="/">Back to home</a>.
      </footer>
    </main>
  );
}
