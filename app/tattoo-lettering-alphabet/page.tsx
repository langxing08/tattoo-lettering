// Tattoo lettering alphabet — reworked for strat-2026-12-16-8fdd8894: the fourteen
// style subtitles below describe each family's glyph behaviour (joins, stroke
// contrast, skeleton) with a generator entry inside every style section body.
// Previously reworked for strat-2026-12-14-8fdd8894 to own the
// "tattoo lettering alphabet" query with the eight required sections, deduplicated
// from the greek/kanji/hangul/arabic/rune alphabet coverage that lives on the
// writing-systems pages. The on-page preview renders the A–Z in 30+ Latin
// showcase styles straight from src/fonts.js; every card's "Try this style"
// hands the visitor into the style generator. No pricing copy on this page.
import { FONTS } from "../../src/fonts.js";

export const metadata = {
  title: "Tattoo Lettering Alphabet — Cursive, Old English & Fine Line A to Z",
  description:
    "The tattoo lettering alphabet from A to Z across 20+ styles: cursive and calligraphy, Old English and gothic, fine line and Chicano — the letters that get confused, and a free preview to test your exact wording before inking.",
  alternates: { canonical: "/tattoo-lettering-alphabet" },
};

// Curated showcase: at least one card per Latin style family, deduplicated so
// no two cards render the same underlying font family. 20+ styles required by
// the change contract; ids must exist in src/fonts.js (filtered defensively).
const SHOWCASE_IDS = [
  "aurora", "sunrise", "bloom", "marabou", "anchor", "isadora",
  "regency", "wildstem", "solstice", "pennant", "scarlet", "debutante",
  "ledger", "ironbark", "ravenscourt", "cathedral", "slagpile", "imperial",
  "feather", "quillnib", "vellum", "whisper", "vesper",
  "westside", "bombora", "rustbelt", "califa", "mural",
  "kells", "moher",
  "tw-typescript", "tw-elite",
  "gf-tag", "gf-outline",
  "hw-quillsign", "hw-neatprint",
  "am-twin", "tr-anchor",
];
const showcaseStyles = SHOWCASE_IDS.map((id) => FONTS.find((f) => f.id === id)).filter(Boolean);

const pageCss = `
.tla-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.tla-hero h1{font-size:40px;line-height:1.15;margin:0 0 12px}
.tla-hero p{font-size:18px;color:#4c463a;margin:0}
.tla-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.tla-article p{margin:0 0 14px}
.tla-article ul,.tla-article ol{margin:0 0 16px;padding-left:22px}
.tla-article li{margin:0 0 8px}
.tla-article h3{font-size:19px;margin:26px 0 8px;line-height:1.3}
.tla-article a{color:#6d4a1f}
.tla-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px;margin:0 0 18px;padding:0;list-style:none}
.tla-card{border:1px solid #d9d2c0;border-radius:10px;background:#fffdf6;padding:12px 14px}
.tla-card-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:6px}
.tla-card-name{font-weight:700;font-size:15px}
.tla-card-cat{font-size:12px;color:#8a8271;text-transform:capitalize}
.tla-sample{margin:0 0 8px;font-size:17px;line-height:1.5;overflow-wrap:anywhere}
.tla-try{font-size:14px}
.tla-preview{margin:0 0 18px}
.tla-live-label{display:block;font-size:15px;font-weight:700;margin:0 0 8px}
.tla-live-input{width:100%;max-width:420px;padding:10px 12px;font-size:17px;border:1px solid #b9ac8d;border-radius:6px;background:#fffdf6;color:#1c1a16;margin:0 0 16px;font-family:inherit}
.tla-word-sample{border-top:1px dashed #d9d2c0;padding-top:8px}
.tla-word-sample::before{content:"Your word:";font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;font-size:12px;color:#8a8271;display:block;margin-bottom:2px}
.tla-button{display:inline-block;background:#6d4a1f;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;font-size:16px}
.tla-button:hover{background:#583a17}
.tla-article a.tla-button{color:#fff}
.tla-faq h3{font-size:18px;margin:22px 0 6px}
.tla-faq p{margin:0 0 12px}
.tla-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
.tla-footer a{color:#6d4a1f}
`;

const GENERATOR_PATH = "/tattoo-design-generator/";

// Inline, framework-free preview script: the page stays a server component
// (metadata export requires it and no sibling client-component file is in
// scope), so the live word preview is plain DOM — the input re-renders every
// card's word line and rewrites each Try link to carry the word into the
// generator. Without JS the cards simply show the default word.
const previewScript = `
(function(){
  var input=document.querySelector('[data-tla-word]');
  if(!input)return;
  var words=document.querySelectorAll('[data-tla-word-out]');
  var tries=document.querySelectorAll('[data-tla-try]');
  function render(){
    var v=(input.value||'').trim()||'Ink';
    words.forEach(function(el){el.textContent=v;});
    tries.forEach(function(a){
      a.setAttribute('href','${GENERATOR_PATH}?font='+a.getAttribute('data-font')+'&text='+encodeURIComponent(v));
    });
  }
  input.addEventListener('input',render);
  render();
})();
`;

function AlphabetPreview() {
  return (
    <div className="tla-preview">
      <label className="tla-live-label" htmlFor="tla-word-input">
        Type your word — every alphabet below redraws it instantly:
      </label>
      <input
        id="tla-word-input"
        className="tla-live-input"
        type="text"
        defaultValue="Ink"
        maxLength={24}
        autoComplete="off"
        spellCheck={false}
        data-tla-word="true"
      />
      <ul className="tla-grid">
        {showcaseStyles.map((f) => (
          <li className="tla-card" key={f.id}>
            <div className="tla-card-head">
              <span className="tla-card-name">{f.name}</span>
              <span className="tla-card-cat">{f.cat}</span>
            </div>
            <p className="tla-sample" style={{ fontFamily: f.family, fontWeight: f.weight || 400 }}>
              ABCDEFGHIJKLMNOPQRSTUVWXYZ<br />abcdefghijklmnopqrstuvwxyz
            </p>
            <p
              className="tla-sample tla-word-sample"
              style={{ fontFamily: f.family, fontWeight: f.weight || 400 }}
              data-tla-word-out
            >
              Ink
            </p>
            <a
              className="tla-try"
              href={`${GENERATOR_PATH}?font=${f.id}`}
              data-tla-try
              data-font={f.id}
            >
              Try this style →
            </a>
          </li>
        ))}
      </ul>
      <script dangerouslySetInnerHTML={{ __html: previewScript }} />
    </div>
  );
}

export default function Page() {
  return (
    <main className="tla-page">
      <style>{pageCss}</style>

      <header className="tla-hero">
        <h1>Tattoo Lettering Alphabet</h1>
        <p>
          A to Z in every classic tattoo lettering style — cursive, calligraphy, Old English,
          gothic, fine line and Chicano. Read each alphabet properly, learn which letters get
          confused, and test your exact wording before it becomes permanent.
        </p>
      </header>

      <article className="tla-article">
        <h2>What a tattoo lettering alphabet shows</h2>
        <p>
          A tattoo lettering alphabet draws one style family from A to Z — capitals and lowercase
          side by side — so you can see how the style actually behaves on every letter, not just
          the flattering ones. Reading a chart well means checking three things: how the capitals
          differ from the lowercase, how wide each letter runs, and whether the letters connect or
          stand apart. Two words set in the same alphabet can read completely differently once
          length, case and spacing change, which is why the chart comes before the commitment.
        </p>
        <p>
          Below, the classic tattoo style families are each drawn out A to Z in their real
          letterforms — over twenty styles on the page, no app or sign-up needed. Type your own
          word into the box and every alphabet redraws it instantly; when one feels right, its{" "}
          <strong>Try this style</strong> link carries your word straight into the generator with
          that family loaded and ready.
        </p>
        <AlphabetPreview />

        <h2>Cursive &amp; calligraphy A–Z</h2>
        <h3>Script — every lowercase ends in an exit stroke built to join the next letter</h3>
        <p>
          Script is the purest connected family among tattoo alphabet letters: the joins at b, o,
          v and w are part of the letterforms themselves, not decoration, so spacing the letters
          apart breaks the word apart. Words ending in y or g carry long descender tails that need
          clear space below the baseline. <a href={GENERATOR_PATH}>Try script in the generator</a>.
        </p>

        <h3>Fine cursive — hairline connectors that taper at both ends</h3>
        <p>
          Fine cursive keeps script's joins but thins every connector to a tapered hairline, and
          that near-invisible upstroke against the heavier downstroke is exactly what to check
          before committing to a wrist or inner-arm size.{" "}
          <a href={GENERATOR_PATH}>Try fine cursive in the generator</a>.
        </p>

        <h3>Calligraphy — thick angled downstrokes against near-invisible upstrokes</h3>
        <p>
          Calligraphy alphabets are defined by stroke contrast: heavy, angled downstrokes set
          against entry strokes so thin they almost disappear. Double letters like tt and ll need
          deliberate, separate crosses and loops — a collapsed cross is the tell that the style is
          too small. <a href={GENERATOR_PATH}>Try calligraphy in the generator</a>.
        </p>

        <h3>Handwriting — an irregular baseline and letters that never repeat exactly</h3>
        <p>
          Handwriting styles trade polish for a natural skeleton: uneven baselines, open loops and
          small imperfections that read like a real pen note, so check the specific letters of your
          phrase survive the wobble. <a href={GENERATOR_PATH}>Try handwriting in the generator</a>.
        </p>

        <h2>Old English &amp; gothic A–Z</h2>
        <h3>Old English — a dense vertical skeleton where M, N and H nearly touch</h3>
        <p>
          Old English packs tattoo letters a to z onto heavy, upright verticals so densely that at
          small sizes any run of M, N and H merges into texture. Short words on flat, roomy
          placements — chest, forearm, thigh — show that skeleton at its best.{" "}
          <a href={GENERATOR_PATH}>Try Old English in the generator</a>.
        </p>

        <h3>Gothic — angular diamond-tipped strokes and hard corner joints</h3>
        <p>
          Gothic cuts sharpen the blackletter skeleton with diamond-shaped stroke ends and hard
          corners instead of curves, giving every capital a spiky edge. Compare the trouble pairs
          directly on the chart: I next to J, and T next to F.{" "}
          <a href={GENERATOR_PATH}>Try gothic in the generator</a>.
        </p>

        <h3>Simplified blackletter — the same skeleton with the spurs stripped off</h3>
        <p>
          Simplified blackletter keeps the dense gothic proportions but removes the ornamental
          spurs and pointed serifs, so the stroke ends stay clean and the letters hold up on curved
          or narrow spots where full Old English would blur.{" "}
          <a href={GENERATOR_PATH}>Try simplified blackletter in the generator</a>.
        </p>

        <h2>Fine line, Chicano &amp; more A–Z</h2>
        <h3>Fine line — single-weight hairline strokes over a light serif skeleton</h3>
        <p>
          Fine line alphabets draw every stroke at one even, hairline weight over a delicate serif
          skeleton, so nothing blurs or fills in — they stay legible at almost any size and pair
          cleanly around existing work. <a href={GENERATOR_PATH}>Try fine line in the generator</a>.
        </p>

        <h3>Chicano — a sharp, slanted script with hard thick-to-thin stroke flips</h3>
        <p>
          Chicano styles borrow the slanted, hand-steadied script of tattoo-shop tradition:
          expressive capitals, long connecting underlines and punchy stroke contrast, best kept to
          single words. <a href={GENERATOR_PATH}>Try Chicano in the generator</a>.
        </p>

        <h3>Typewriter — an even-width monospace grid where every letter gets the same box</h3>
        <p>
          Typewriter faces sit every letter on the same fixed-width grid, with slightly rough edges
          and big open counters, so the skeleton stays readable at the smallest sizes — the reason
          they dominate dates and coordinates.{" "}
          <a href={GENERATOR_PATH}>Try typewriter in the generator</a>.
        </p>

        <h3>Graffiti — letters that lean, overlap and flow into one another</h3>
        <p>
          Graffiti alphabets slant every letter forward and let them overlap and connect like a
          hand-thrown tag, trading letter separation for movement — best kept to short
          wordmarks. <a href={GENERATOR_PATH}>Try graffiti in the generator</a>.
        </p>

        <h3>Bold display caps — chunky, even-weight capitals with no thin strokes to lose</h3>
        <p>
          Bold display alphabets build each capital from uniform, heavy strokes on a simple
          geometric skeleton, so there are no hairlines to blur as the tattoo ages — the whole
          family holds its shape longest.{" "}
          <a href={GENERATOR_PATH}>Try bold display caps in the generator</a>.
        </p>

        <h3>Celtic — interlaced knots woven through an upright skeleton</h3>
        <p>
          Celtic alphabets weave over-under knotwork bands through an otherwise upright skeleton,
          and the crossings are where legibility is won or lost — check the interleaving in your
          actual wording, not on the chart row. <a href={GENERATOR_PATH}>Try celtic in the generator</a>.
        </p>

        <h3>Tribal — sweeping curves that taper from thick midsections to sharp points</h3>
        <p>
          Tribal letterforms shape each letter around sweeping, blade-like strokes that taper from
          a heavy midsection to a sharp point, bending the skeleton to the sweep rather than the
          other way round. <a href={GENERATOR_PATH}>Try tribal in the generator</a>.
        </p>

        <h2>Easily confused letters</h2>
        <ul>
          <li>I, l and 1 — in many script and fine line styles these are near-identical; check the capital I against your wording.</li>
          <li>rn versus m — in tight gothic and typewriter settings, rn can collapse into what reads as m.</li>
          <li>U and V — old-style serif and blackletter caps blur the pair; confirm which letter your word uses.</li>
          <li>Double letters (tt, ll, ss, oo) — loops and crosses can collide in script styles.</li>
          <li>M, N, W, U sequences — dense in Old English, minimal in typewriter.</li>
          <li>Kerning pairs such as AV, TA and ry — a chart row rarely shows them joined, so test them in a word.</li>
          <li>Descenders and ascenders (g, j, y, f, h) — they decide how much vertical room the piece really needs.</li>
        </ul>

        <h2>Test your letters before inking</h2>
        <p>
          Charts tell you the letterforms; your own wording tells you whether they work. Type your
          name, date or phrase into the preview box above and watch every A-to-Z alphabet redraw
          it live in real tattoo fonts. Then run the squint test at your real placement size — roughly one inch tall for a wrist
          line, two to three for a forearm — and check the confused pairs from the list above in
          your actual letters. When it reads right, copy the text or download the PNG and take it
          straight to your artist. Torn between two families? Compare them side by side on the{" "}
          <a href="/lettering-styles/">lettering styles</a> page first.
        </p>
        <p className="tla-hero-cta">
          <a className="tla-button" href="/tattoo-design-generator/">Try your wording in every style</a>
        </p>

        <h2>Alphabet FAQ</h2>
        <div className="tla-faq">
          <h3>Does every style really include all 26 letters?</h3>
          <p>
            Yes — each preview above draws the full uppercase and lowercase A to Z in that
            style&rsquo;s real letterforms. Script styles are the ones to scrutinize: some draw the
            lowercase as a miniature capital, so always check the row that matches the case you
            plan to wear.
          </p>
          <h3>Why do two cursive alphabets look so different?</h3>
          <p>
            &ldquo;Cursive&rdquo; describes the connecting behaviour, not one fixed shape. Different
            cursive families join at different heights, carry different stroke weights and finish
            letters with different exit strokes — which is exactly why the chart exists. Compare
            two cards, then try your wording in both before choosing.
          </p>
          <h3>Which alphabet stays readable at small sizes?</h3>
          <p>
            Fine line serif and typewriter alphabets hold up best on small placements like fingers,
            wrists and behind the ear: even widths, open counters and no fragile joins. Script
            needs room for its connectors and Old English needs room between its verticals, so
            shrink those families last.
          </p>
          <h3>Can I mix two alphabets in one tattoo?</h3>
          <p>
            It can work — a script first name over a serif date is a classic — but mixed lettering
            is a composition problem, not just a font pick. Preview both alphabets at the same size
            in the generator, and let your artist reconcile spacing and weight before the design is
            final.
          </p>
          <h3>My word has one of the confused letter pairs. What now?</h3>
          <p>
            Test it larger and letter-spaced first: most confusions disappear once the letters have
            room. If the pair still reads badly in your favourite style, either switch to a family
            with clearer letterforms or ask your artist to open the join on those two letters — a
            small, standard adjustment in custom lettering.
          </p>
          <h3>Is this page about Greek, rune or other writing systems?</h3>
          <p>
            No — this page is the Latin A to Z across tattoo lettering styles. For wording in
            Greek, Chinese, Japanese, Korean, Arabic, runes and other scripts, each system has its
            own coverage and its own generator entry elsewhere on the site.
          </p>
        </div>

        <h2>Try your text in every style</h2>
        <p>
          The chart told you what each alphabet looks like; your own wording decides which one
          earns the ink. Open the <a href="/tattoo-design-generator/">tattoo design generator</a>,
          type your exact name, date or phrase, and cycle through every style family above — the
          A-to-Z letterforms you just read become your letters, live, in the site's own style
          generator. Compare your top two side by side, run the squint test at your real placement
          size, and when one reads right, copy the text or export the print-ready PNG or SVG
          stencil for your artist.
        </p>
        <p>
          Before you go: the <a href="/tattoo-design-font-generator/">tattoo design font
          generator</a> guide walks through size, spacing and placement fit family by family, and
          the <a href="/tattoo-font-generator-copy-and-paste/">tattoo font generator (copy and
          paste)</a> gives you plain styled text for bios and drafts while you decide.
        </p>
        <p className="tla-hero-cta">
          <a className="tla-button" href="/tattoo-design-generator/">Try your text in every style</a>
        </p>
      </article>

      <footer className="tla-footer">
        Part of tattooletter.site — free tattoo lettering tools and references. <a href="/">Back to home</a>.
      </footer>
    </main>
  );
}
