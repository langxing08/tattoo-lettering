// Tattoo lettering alphabet — reference page for reading letterforms A to Z
// across the classic tattoo style families. Change strat-2026-12-14-8fdd8894
// reworks this page: the per-writing-system headings that duplicated the
// /writing-systems hub are removed, the outline follows the approved order
// (alphabet A–Z by style family → easily confused letters → testing →
// page-specific FAQ → tool hand-off), and the entry that previews the whole
// alphabet in 20+ styles with a "try" hand-off into /tattoo-design-generator
// is kept. No analytics or event surface is involved.
export const metadata = {
  title: "Tattoo Lettering Alphabet — A to Z Across Classic Tattoo Styles",
  description:
    "How to read a tattoo lettering alphabet: cursive and calligraphy, Old English and gothic, fine line and Chicano letterforms from A to Z, the letter pairs that need extra care, and a free tool to type your own wording and preview the full alphabet in 20+ styles.",
  alternates: { canonical: "/tattoo-lettering-alphabet" },
};

const pageCss = `
.tla-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.tla-hero h1{font-size:40px;line-height:1.15;margin:0 0 12px}
.tla-hero p{font-size:18px;color:#4c463a;margin:0}
.tla-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.tla-article h3{font-size:19px;margin:24px 0 6px}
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
          Every tattoo style family draws A to Z its own way. Learn how each alphabet behaves,
          which letters cause trouble, and how to test your exact wording before it becomes
          permanent.
        </p>
      </header>

      <article className="tla-article">
        <h2>What a tattoo lettering alphabet shows</h2>
        <p>
          An alphabet chart shows one style family drawn from A to Z — capitals and lowercase side
          by side. Reading it well means more than picking pretty letters: check how capitals and
          lowercase differ, how wide each letter runs, and how the letters connect. Two words can
          share the same alphabet and still read completely differently once length, case and
          spacing change.
        </p>
        <p>
          This page stays with the Latin A-to-Z style families. Other writing systems — Greek,
          Chinese, Japanese, Korean, Arabic, runes and more — are covered on the{" "}
          <a href="/writing-systems/">tattoo writing systems</a> page.
        </p>

        <h2>Cursive &amp; calligraphy A–Z</h2>
        <p>
          Cursive and calligraphy alphabets are built around connected lowercase strokes with
          dramatic capital swashes. Watch the join points: letters such as b, o, v and w finish
          with exit strokes designed to flow into the next character, so spacing them out breaks
          the word apart. Double letters like tt and ll need deliberate crosses and loops, and
          words ending in y or g carry long descender tails that need clear space below.
        </p>
        <p>
          Try it: open the <a href="/tattoo-design-generator/">tattoo design generator</a>, pick a
          cursive or calligraphy preset, and the whole alphabet is applied to your word live.
        </p>

        <h2>Old English &amp; gothic A–Z</h2>
        <p>
          Blackletter alphabets are dense, vertical and uniformly capitalized in most tattoo work.
          Problem pairs to check on a chart before you commit: I next to J, T next to F, and any
          run of M, N and H — at small sizes the vertical strokes merge and the word becomes
          unreadable. Old English rewards short words and larger placements such as the chest,
          forearm or thigh.
        </p>
        <p>
          Try your word in a gothic preset of the{" "}
          <a href="/tattoo-design-generator/">tattoo design generator</a> before sizing the piece.
        </p>

        <h2>Fine line, Chicano &amp; more A–Z</h2>
        <p>
          Classic serif alphabets — Roman capitals with fine entry strokes — are the most timeless
          and the most legible at every size, which is why they pair so well around existing work.
          Typewriter alphabets trade ornament for clarity: even-width letters, big counters and
          stencil-flavored breaks that stay readable at tiny sizes, ideal for dates, coordinates
          and single words on fingers or behind the ear. Fine line alphabets thin the strokes for
          small, quiet pieces, and Chicano lettering adds the tall, sharp flourishes of West Coast
          script. The tool catalogs the full set — 20+ style families, each drawn A to Z.
        </p>
        <p>
          Browse them all in the <a href="/tattoo-design-generator/">tattoo design generator</a>{" "}
          and switch presets to compare every A-to-Z side by side.
        </p>

        <h2>Easily confused letters</h2>
        <ul>
          <li>Double letters (tt, ll, ss, oo) — loops and crosses can collide in script styles.</li>
          <li>M, N, W, U sequences — dense in Old English, minimal in typewriter.</li>
          <li>Kerning pairs such as AV, TA and ry — one chart row rarely shows them joined.</li>
          <li>
            Descenders and ascenders (g, j, y, f, h) — they define how much vertical room the piece
            needs.
          </li>
        </ul>

        <h2>Test your letters before inking</h2>
        <p>
          The fastest way to judge an alphabet is on your own letters. Type your name or phrase
          into the <a href="/tattoo-design-generator/">tattoo design generator</a>, switch between
          style presets and watch every character redraw in real tattoo fonts — every capital,
          lowercase and join, exactly as the chart promised. For help choosing between alphabets,
          the <a href="/tattoo-design-font-generator/">tattoo design font generator</a> guide
          covers size, spacing and placement fit in detail.
        </p>

        <h2>Alphabet FAQ</h2>
        <h3>How many letters does a tattoo lettering alphabet have?</h3>
        <p>
          Twenty-six, in two cases — so a full chart really shows 52 shapes, and connected styles
          add exit strokes on top. That is why a word can look very different from its chart row
          once case, length and spacing change.
        </p>
        <h3>Why does my word look different from the alphabet chart?</h3>
        <p>
          Charts show isolated letters; words join them. In cursive the letters share strokes, in
          Old English the verticals crowd together, and in every family the kerning pairs (AV, TA,
          ry) only reveal their problems inside a real word. Always test the word, not the letter.
        </p>
        <h3>Which letters should I check first?</h3>
        <p>
          Whatever your word is made of twice: double letters like tt, ll and oo, any run of M, N,
          W or U, and the first and last letter, which carry the biggest capitals and the longest
          tails. If those read cleanly at your placement size, the rest of the word usually will.
        </p>
        <h3>Can I mix two alphabets in one tattoo?</h3>
        <p>
          Yes, but mix families deliberately, not letter by letter. Pairing a script first name
          with a serif date is a classic combination; swapping individual letters between two
          alphabets mid-word almost always breaks the rhythm. Preview both versions side by side
          before you decide.
        </p>

        <h2>Try your text in every style</h2>
        <p>
          Charts tell you the characters; the on-site tool tells you how they wear. The{" "}
          <a href="/tattoo-design-generator/">tattoo design generator</a> shows the whole alphabet
          in 20+ styles — type your word once and watch every preset redraw it live in real tattoo
          fonts. Try a cursive preset for names, a gothic preset for short bold pieces, a fine
          line or typewriter preset for small placements. When it reads right, copy the text or
          download the PNG and take it straight to your artist.
        </p>
        <ul>
          <li>
            Torn between families? Compare them side by side on the{" "}
            <a href="/lettering-styles/">lettering styles</a> page first.
          </li>
          <li>
            Read the <a href="/tattoo-design-font-generator/">tattoo design font generator</a>{" "}
            guide for a full walkthrough on matching typefaces to placement and skin.
          </li>
          <li>
            Other scripts (Greek, Chinese, Japanese, Korean, Arabic, runes) live on the{" "}
            <a href="/writing-systems/">tattoo writing systems</a> page.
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
