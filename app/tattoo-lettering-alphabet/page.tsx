// Tattoo lettering alphabet — reference page for reading letterforms A to Z
// across the classic tattoo style families. Change 增长·12-11 adds the "Keep
// exploring" link module so this page passes internal links to the two new
// pages (/tattoo-design-generator and /tattoo-design-font-generator). No
// analytics or event surface is involved.
export const metadata = {
  title: "Tattoo Lettering Alphabet — A to Z Across Classic Tattoo Styles",
  description:
    "How to read a tattoo lettering alphabet: script, Old English, classic serif and typewriter letterforms from A to Z, the letter pairs that need extra care, and free tools to type your own wording and see the full alphabet applied.",
  alternates: { canonical: "/tattoo-lettering-alphabet" },
};

const pageCss = `
.tla-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.tla-hero h1{font-size:40px;line-height:1.15;margin:0 0 12px}
.tla-hero p{font-size:18px;color:#4c463a;margin:0}
.tla-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.tla-article p{margin:0 0 14px}
.tla-article ul{margin:0 0 16px;padding-left:22px}
.tla-article li{margin:0 0 8px}
.tla-article a{color:#6d4a1f}
.tla-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
.tla-footer a{color:#6d4a1f}
`;

export default function Page() {
  return (
    <main className="tla-page">
      <style>{pageCss}</style>

      <header className="tla-hero">
        <h1>Tattoo Lettering Alphabet</h1>
        <p>
          Every tattoo style family has its own take on A to Z. Learn how each alphabet behaves,
          which letters cause trouble, and how to test your exact wording before it becomes
          permanent.
        </p>
      </header>

      <article className="tla-article">
        <h2>How to read a tattoo alphabet chart</h2>
        <p>
          An alphabet chart shows one style family drawn from A to Z — capitals and lowercase side
          by side. Reading it well means more than picking pretty letters: check how capitals and
          lowercase differ, how wide each letter runs, and how the letters connect. Two words can
          share the same alphabet and still read completely differently once length, case and
          spacing change.
        </p>

        <h2>The script alphabet</h2>
        <p>
          Script alphabets are built around connected lowercase strokes with dramatic capital
          swashes. Watch the join points: letters such as b, o, v and w finish with exit strokes
          designed to flow into the next character, so spacing them out breaks the word apart.
          Double letters like tt and ll need deliberate crosses and loops, and words ending in y or
          g carry long descender tails that need clear space below.
        </p>

        <h2>The Old English alphabet</h2>
        <p>
          Blackletter alphabets are dense, vertical and uniformly capitalized in most tattoo work.
          Problem pairs to check on a chart before you commit: I next to J, T next to F, and any run
          of M, N and H — at small sizes the vertical strokes merge and the word becomes unreadable.
          Old English rewards short words and larger placements such as the chest, forearm or thigh.
        </p>

        <h2>Serif and typewriter alphabets</h2>
        <p>
          Classic serif alphabets — Roman capitals with fine entry strokes — are the most timeless
          and the most legible at every size, which is why they pair so well around existing work.
          Typewriter alphabets trade ornament for clarity: even-width letters, big counters and
          stencil-flavored breaks that stay readable at tiny sizes, ideal for dates, coordinates and
          single words on fingers or behind the ear.
        </p>

        <h2>Letter pairs that always need a test</h2>
        <ul>
          <li>Double letters (tt, ll, ss, oo) — loops and crosses can collide in script styles.</li>
          <li>M, N, W, U sequences — dense in Old English, minimal in typewriter.</li>
          <li>Kerning pairs such as AV, TA and ry — one chart row rarely shows them joined.</li>
          <li>
            Descenders and ascenders (g, j, y, f, h) — they define how much vertical room the piece
            needs.
          </li>
        </ul>

        <h2>See the whole alphabet applied to your wording</h2>
        <p>
          The fastest way to judge an alphabet is on your own letters. Type your name or phrase into
          the{" "}
          <a href="/tattoo-design-generator/">tattoo design generator</a>, switch between style
          presets and watch every character redraw in real tattoo fonts. For help choosing between
          alphabets, the{" "}
          <a href="/tattoo-design-font-generator/">tattoo design font generator</a> guide covers
          size, spacing and placement fit in detail.
        </p>

        <h2>Keep exploring tattoo lettering</h2>
        <ul>
          <li>
            Open the <a href="/tattoo-design-generator/">tattoo design generator</a> to render your
            exact wording and export a print-ready file.
          </li>
          <li>
            Read the <a href="/tattoo-design-font-generator/">tattoo design font generator</a> guide
            for a full walkthrough on matching typefaces to placement and skin.
          </li>
          <li>
            Browse more <a href="/lettering-styles/">lettering styles</a> with examples for every
            family.
          </li>
          <li>
            Need plain-text fonts too? Try the{" "}
            <a href="/tattoo-font-generator-copy-and-paste/">tattoo font generator (copy and paste)</a>.
          </li>
        </ul>
      </article>

      <footer className="tla-footer">
        Part of tattooletter.site — free tattoo lettering tools and references. <a href="/">Back to home</a>.
      </footer>
    </main>
  );
}
