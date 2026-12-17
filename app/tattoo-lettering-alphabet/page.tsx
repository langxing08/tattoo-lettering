// Tattoo lettering alphabet — reworked for strat-2026-12-16-8fdd8894 to own the
// "tattoo lettering alphabet" query (carrying "tattoo alphabet letters" and
// "tattoo letters a to z"). Fourteen curated styles render A–Z, each with a
// unique one-sentence subtitle on its stroke features (connectors / stroke
// tapers / skeleton) and its own generator entry inside the section body.
// The 易混淆字母 and 上墨前测试 sections and the page FAQ are retained verbatim;
// the FAQ does not duplicate the homepage. No pricing copy on this page.
import { FONTS } from "../../src/fonts.js";
import FavoritesEntry from "../../src/components/FavoritesEntry";

export const metadata = {
  title: "Tattoo Lettering Alphabet — Cursive, Old English & Fine Line A to Z",
  description:
    "The tattoo lettering alphabet from A to Z across 20+ styles: cursive and calligraphy, Old English and gothic, fine line and Chicano — the letters that get confused, and a free preview to test your exact wording before inking.",
  alternates: { canonical: "/tattoo-lettering-alphabet" },
};

// Fourteen curated styles: each gets a section with a unique stroke-feature
// subtitle and its own generator entry. Ids must exist in src/fonts.js
// (filtered defensively at render time).
const STYLE_SUBS: Record<string, string> = {
  aurora:
    "Aurora joins every lowercase into one continuous ribbon, and its tapered exit strokes are the joins' lifeline — break one and the word falls apart.",
  bloom:
    "Bloom runs a slim monoline skeleton with soft entry tapers, so every stroke keeps an even, gentle weight with no thick-thin contrast to manage.",
  regency:
    "Regency builds its skeleton on formal nib strokes — heavy downstrokes, hairline connectors, and flared capitals that carry the style's drama.",
  cathedral:
    "Cathedral stands letters upright on a rigid carved skeleton, dense vertical strokes butting together with no connectors and almost no curve.",
  ironbark:
    "Ironbark keeps the strict blackletter skeleton: sharp angular strokes, packed verticals, and blunt terminals with no pen flair to soften them.",
  ravenscourt:
    "Ravenscourt layers broken, angular strokes and swashed capitals over a textura skeleton, adding pirate-era flair without ever joining the letters.",
  whisper:
    "Whisper draws hairline strokes of near-equal weight across an open, airy skeleton — no connectors, so every letter stands cleanly alone.",
  vellum:
    "Vellum sets serif capitals with crisp entry serifs on a classical upright skeleton, its gentle stroke contrast holding at any size.",
  ledger:
    "Ledger keeps every stroke the same even width on a steady rectangular skeleton, ending letters in blunt print terminals rather than tapered exits.",
  califa:
    "Califa swings heavy, shaded downstrokes through a slanted script skeleton, joining letters with the bold West Coast flair of shop-window lettering.",
  bombora:
    "Bombora stacks thick rounded display strokes on a wide, chunky skeleton — no connectors, all weight, built to carry a single loud word.",
  "tw-typescript":
    "Typewriter lettering fixes every stroke at one width on a monospaced skeleton, boxing each letter off from its neighbours with no joins at all.",
  "hw-quillsign":
    "Quillsign mimics quick pen handwriting — loose, slightly irregular strokes with flicked entries and soft, half-hearted joins between letters.",
  kells:
    "Kells rounds every stroke into open uncial bows, looping tall ascenders on a manuscript skeleton with no sharp terminals anywhere.",
};

// Family sections: each style's generator entry lives inside its own body,
// under the family heading that frames its stroke behaviour.
const FAMILIES = [
  {
    heading: "Cursive & calligraphy A–Z",
    blurb:
      "Script and calligraphy alphabets are built around connected lowercase strokes with dramatic capital swashes. On the chart, watch the join points: b, o, v and w finish with exit strokes designed to flow into the next letter, so spacing them out breaks the word apart. Double letters like tt and ll need deliberate crosses and loops, and words ending in y or g carry long descender tails that demand clear space below the baseline. Several cursive styles draw their lowercase as a scaled-down capital — check both rows before you assume which one your tattoo will use.",
    ids: ["aurora", "bloom", "regency"],
  },
  {
    heading: "Old English & gothic A–Z",
    blurb:
      "Blackletter alphabets are dense, vertical and, in most tattoo work, set entirely in capitals. On the chart, compare the trouble pairs directly: I next to J, T next to F, and any run of M, N and H — at small sizes the vertical strokes merge and the word turns to texture. Old English rewards short words and roomy, flat placements such as the chest, forearm or thigh; on a curved or narrow spot, drop to a finer gothic variant or accept larger lettering.",
    ids: ["cathedral", "ironbark", "ravenscourt"],
  },
  {
    heading: "Fine line, Chicano & more A–Z",
    blurb:
      "Fine line alphabets — delicate serif capitals with hairline entry strokes — stay legible at almost any size, which is why they pair so well around existing work. Chicano styles borrow the sharp, slanted script of tattoo-shop tradition: expressive capitals, punchy stroke contrast, best on single words. Beyond those, this page also covers typewriter faces for dates and coordinates, bold display caps for short wordmarks, handwriting styles for personal phrases, and celtic families — each drawn A to Z so nothing about a letterform is a surprise at the appointment.",
    ids: ["whisper", "vellum", "ledger", "califa", "bombora", "tw-typescript", "hw-quillsign", "kells"],
  },
];

const pageCss = `
.tla-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.tla-hero h1{font-size:40px;line-height:1.15;margin:0 0 12px}
.tla-hero p{font-size:18px;color:#4c463a;margin:0}
.tla-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.tla-article h3{font-size:17px;margin:0}
.tla-article p{margin:0 0 14px}
.tla-article ul,.tla-article ol{margin:0 0 16px;padding-left:22px}
.tla-article li{margin:0 0 8px}
.tla-article a{color:#6d4a1f}
.tla-wordbar{margin:0 0 26px;padding:14px 16px;border:1px dashed #b9ac8d;border-radius:10px;background:#fffdf6}
.tla-style{border:1px solid #d9d2c0;border-radius:10px;background:#fffdf6;padding:14px 16px;margin:0 0 16px}
.tla-style-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin:0 0 4px}
.tla-style-sub{font-size:14px;color:#5a5344;margin:0 0 10px}
.tla-card-cat{font-size:12px;color:#8a8271;text-transform:capitalize}
.tla-sample{margin:0 0 8px;font-size:17px;line-height:1.5;overflow-wrap:anywhere}
.tla-try{font-size:14px}
.tla-live-label{display:block;font-size:15px;font-weight:700;margin:0 0 8px}
.tla-live-input{width:100%;max-width:420px;padding:10px 12px;font-size:17px;border:1px solid #b9ac8d;border-radius:6px;background:#fffdf6;color:#1c1a16;margin:0 0 4px;font-family:inherit}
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
// style's word line letter-by-letter and rewrites each per-style generator
// link to carry the word into the generator. Without JS the entries simply
// show the default word. Injected once, after all per-style entries.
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

function WordBar() {
  return (
    <div className="tla-wordbar">
      <label className="tla-live-label" htmlFor="tla-word-input">
        Type your word — every alphabet below redraws it letter by letter:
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
    </div>
  );
}

function StyleEntry({ f, sub }: { f: any; sub: string }) {
  return (
    <div className="tla-style">
      <div className="tla-style-head">
        <h3>{f.name}</h3>
        <span className="tla-card-cat">{f.cat}</span>
      </div>
      <p className="tla-style-sub">{sub}</p>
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
        Try this style in the generator →
      </a>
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

      <FavoritesEntry />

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
          Below, fourteen curated styles each draw the full tattoo letters A to Z in their real
          letterforms — capitals and lowercase side by side, no app or sign-up needed. Every row of
          tattoo alphabet letters rewards a close read: the joins, the stroke tapers, the
          underlying skeleton. Type your own word into the box and every alphabet redraws it
          letter by letter; when one feels right, its <strong>Try this style</strong> link right
          under it carries your word straight into the generator with that family loaded and ready.
        </p>

        <WordBar />

        {FAMILIES.map((fam) => {
          const styles = fam.ids
            .map((id) => FONTS.find((x) => x.id === id))
            .filter(Boolean);
          return (
            <section key={fam.heading}>
              <h2>{fam.heading}</h2>
              <p>{fam.blurb}</p>
              {styles.map((f) => (
                <StyleEntry key={f.id} f={f} sub={STYLE_SUBS[f.id] || ""} />
              ))}
            </section>
          );
        })}

        <script dangerouslySetInnerHTML={{ __html: previewScript }} />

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
          <a href="/lettering-styles/">lettering styles</a> page first. If one family
          already feels right, go deeper: the{' '}
          <a href="/old-english-tattoo-lettering/">Old English tattoo lettering</a> guide
          covers blackletter placement and sizing, and the{' '}
          <a href="/fine-line-tattoo-lettering/">fine line tattoo lettering</a> guide
          walks through single-needle script, letter spacing and how it ages on skin.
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
