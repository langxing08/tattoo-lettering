// Viking tattoo generator — reference page for Norse rune lettering that hands
// the visitor into the site's own generator (/tattoo-design-generator). Created
// for 增长·12-14 (task_5f3abef595b04786871d): the pinned tree had no
// app/viking-tattoo-generator route, so this page follows the app/lettering-styles
// conventions (exported metadata, scoped pageCss string, static article, footer).
// Rune examples mirror the Elder Futhark table in src/runes.js, and the page
// carries the required "rune tattoo meanings" anchor link to /rune-tattoo-meanings.
// It makes no paywall, price or upgrade offer of its own and touches no analytics
// or event surface.
export const metadata = {
  title: "Viking Tattoo Generator — Rune Lettering in Elder & Younger Futhark",
  description:
    "Free viking tattoo generator guide: how your name, date or phrase maps letter by letter into Elder Futhark or Younger Futhark rune lettering, which rune row to pick, and how to preview and export the finished design with the site's own tattoo generator. Runes are letters, not translation — bring text you have verified.",
  alternates: { canonical: "/viking-tattoo-generator" },
};

const pageCss = `
.vtg-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.vtg-hero h1{font-size:40px;line-height:1.15;margin:0 0 12px}
.vtg-hero p{font-size:18px;color:#4c463a;margin:0}
.vtg-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.vtg-article p{margin:0 0 14px}
.vtg-article ul{margin:0 0 16px;padding-left:22px}
.vtg-article li{margin:0 0 8px}
.vtg-article a{color:#6d4a1f}
.vtg-runes{letter-spacing:2px}
.vtg-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
.vtg-footer a{color:#6d4a1f}
`;

export default function Page() {
  return (
    <main className="vtg-page">
      <style>{pageCss}</style>

      <header className="vtg-hero">
        <h1>Viking Tattoo Generator</h1>
        <p>
          A viking tattoo generator takes your name, date or short phrase and rewrites it in a
          rune row — Elder Futhark, Younger Futhark and their carved variants — so angular Norse
          letters replace the Latin alphabet. This guide explains how the mapping works, which
          row suits which tattoo, and how to preview the finished wording with the site's own
          generator before anything touches skin.
        </p>
      </header>

      <article className="vtg-article">
        <h2>What a viking tattoo generator does (and what it never does)</h2>
        <p>
          A rune row is an alphabet, not a language. The generator maps your text letter by
          letter: every Latin character is swapped for its counterpart in the futhark you picked,
          and sound-pairs that had a rune of their own — TH, NG, AE, OE, EI — collapse into that
          single rune. Type THOR and you get <span className="vtg-runes">ᚦᛟᚱ</span>; the meaning
          of{" "}
          <span className="vtg-runes">ᚦᛟᚱ</span> is whatever Thor means to you.
        </p>
        <p>
          That boundary matters. The tool never translates and never invents words; it writes
          whatever you bring. Viking-age inscriptions wrote Old Norse, and modern rune writers
          usually write their own language — English names, dates and phrases — in rune letters.
          Decide the exact spelling first: runes have no silent letters, and doubled letters are
          simply carved twice.
        </p>

        <h2>Elder Futhark or Younger Futhark?</h2>
        <ul>
          <li>
            <strong>Elder Futhark</strong> — the 24-rune common ancestor row, and the classic look
            most people picture when they imagine viking letters. Choose it for the shape, not
            for a specific date: it is the oldest row and reads unmistakably runic.
          </li>
          <li>
            <strong>Younger Futhark</strong> — the 16-rune row of the actual Viking Age, so it is
            the historically accurate pick for anything that claims the era. It survives in two
            carved styles: long branch, with fuller strokes, and short twig, a compressed
            shorthand for tight spaces.
          </li>
          <li>
            <strong>Dotted runes</strong> — a later variant that adds small marks to split sounds
            the 16-rune row shared, useful when you want a modern name to read unambiguously.
          </li>
        </ul>
        <p>
          Whichever row you choose, keep it for the whole piece — mixing rows mid-word reads as
          noise. And check the output letter by letter: rune rows are smaller than the alphabet,
          so several Latin letters share one rune. In Elder Futhark, C, K and Q all render as the
          same <span className="vtg-runes">ᚲ</span>, and J and Y share{" "}
          <span className="vtg-runes">ᛃ</span>; in Younger Futhark, O folds into{" "}
          <span className="vtg-runes">ᚢ</span>. None of that is a bug — it is how the rows worked
          — but it is worth seeing before the needle, not after.
        </p>

        <h2>Your words, mapped letter by letter</h2>
        <p>Three worked examples in Elder Futhark, straight from the site's rune table:</p>
        <ul>
          <li>
            THOR → <span className="vtg-runes">ᚦᛟᚱ</span> — the TH pair becomes the single rune{" "}
            <span className="vtg-runes">ᚦ</span>.
          </li>
          <li>
            LOKI → <span className="vtg-runes">ᛚᛟᚲᛁ</span> — the K sits where a C would, because
            the row has no separate C.
          </li>
          <li>
            EMMA → <span className="vtg-runes">ᛖᛗᛗᚨ</span> — both M's are written, exactly as a
            carver would.
          </li>
        </ul>

        <h2>Layout, placement and size for rune lettering</h2>
        <p>
          Runes are angular, even-width letters built to be carved in straight lines — original
          rune stones often ran them in vertical columns, which is why a vertical layout reads as
          authentically Norse rather than gimmicky. Placements that suit them best:
        </p>
        <ul>
          <li><strong>Forearm</strong> — a horizontal band of runes, or a vertical column running down the inner arm.</li>
          <li><strong>Spine and ribs</strong> — the natural home of a vertical rune column; keep the row straight.</li>
          <li><strong>Wrist and ankle</strong> — short words only, one row high; even stroke width keeps tiny runes legible.</li>
          <li><strong>Chest and shoulder</strong> — a few large runes carry more weight than a long sentence.</li>
        </ul>
        <p>
          Angular strokes survive small sizes better than hairline script, but spacing is what
          fails: cram a long phrase into an inch and neighboring runes touch. Test the exact
          words at the exact size before booking, and cut a word rather than shrink it.
        </p>

        <h2>Preview your runes, then hand your artist a real file</h2>
        <p>
          Once the wording and row are decided, take them to the site's own{" "}
          <a href="/tattoo-design-generator/">tattoo design generator</a>: type your text, pick
          a style, match the letter size to your placement and watch the canvas redraw live. The
          PNG exports at double resolution and the SVG is true vector with the font embedded, so
          the file your artist receives scales cleanly from a wrist word to a chest piece.
          Everything runs in your browser — no sign-up, nothing leaves your device.
        </p>
        <p>
          Because rune letters are ordinary Unicode characters, it is tempting to copy and paste
          them. Pasted runes are fine for sharing a draft — the{" "}
          <a href="/tattoo-font-generator-copy-and-paste/">tattoo font generator (copy and paste)</a>{" "}
          covers that — but pasted text is not a stencil. For anything that touches skin, bring
          the exported file, not clipboard characters.
        </p>

        <h2>Meanings before ink</h2>
        <p>
          The generator writes letters; it does not attach meaning. Each rune carries its own
          name and history — the Elder row opens with{" "}
          <span className="vtg-runes">ᚠᚢᚦᚨᚱᚲ</span>, f-u-th-a-r-k, the sequence that gives the
          alphabet its name — and individual runes such as{" "}
          <span className="vtg-runes">ᚠ</span> (fehu) and{" "}
          <span className="vtg-runes">ᚦ</span> (thurisaz) have carried associations for
          centuries. Before you wear one, read the{" "}
          <a href="/rune-tattoo-meanings/">rune tattoo meanings</a> guide so the letters you
          choose say what you intend.
        </p>

        <h2>FAQ</h2>
        <h3>Is a viking tattoo generator translating my words into Norse?</h3>
        <p>
          No. It maps letters, not language: your English name or phrase is rewritten in rune
          letters exactly as spelled. Translation is a different job — the generator's job is to
          show, reliably, what your words look like written in a futhark.
        </p>
        <h3>Which rune row is the most authentic?</h3>
        <p>
          For the Viking Age specifically, Younger Futhark — it is the row actually carved in
          that era, with long branch and short twig styles. Elder Futhark is older still and is
          the classic look; historically exact and familiar-looking are different choices, and
          either is a legitimate tattoo if you know which one you are wearing.
        </p>
        <h3>Can any name be written in runes?</h3>
        <p>
          Practically yes. Letters map one to one, sound-pairs like TH and NG become single
          runes, and a few Latin letters share a rune (C, K and Q in Elder Futhark, for example).
          Check the converted text letter by letter — especially names with C, Q, X or Z — and
          settle the spelling before you fall in love with the layout.
        </p>
        <h3>Do runes have meanings I should check first?</h3>
        <p>
          Yes — runes are letters that also carry names and stories, which is exactly why they
          make meaningful tattoos. Read the <a href="/rune-tattoo-meanings">rune tattoo meanings</a>{" "}
          guide before choosing, then come back and map your final wording.
        </p>
        <h3>Is the generator free to use?</h3>
        <p>
          The site's tools are free and browser-based: no account, no download, nothing leaves
          your device. Preview as many wordings as you like and export the files you need to
          hand your artist.
        </p>

        <h2>Keep exploring viking and rune lettering</h2>
        <ul>
          <li>
            Render and export your final wording in the{" "}
            <a href="/tattoo-design-generator/">tattoo design generator</a> — live canvas
            preview with print-ready PNG and vector SVG.
          </li>
          <li>
            Read the <a href="/rune-tattoo-meanings">rune tattoo meanings</a> guide before
            picking which runes to wear.
          </li>
          <li>
            Compare runes against script, blackletter and more in the{" "}
            <a href="/lettering-styles/">lettering styles</a> guide.
          </li>
          <li>
            Bringing text in a script you cannot read? The{" "}
            <a href="/writing-systems/">writing systems</a> hub explains what to verify before
            you ink it.
          </li>
        </ul>
      </article>

      <footer className="vtg-footer">
        Part of tattooletter.site — free tattoo lettering tools and references. <a href="/">Back to home</a>.
      </footer>
    </main>
  );
}
