// /chinese-tattoo-generator — rebuilt (strat-2026-12-30-42af1d94). The six
// homepage-closing sections that were copied verbatim onto this page are gone;
// every section below is written for hanzi tattoos specifically. The generator
// component itself is untouched and embedded directly under the hero so the
// input is visible on a 320×568 viewport and on desktop. No price appears on
// this page — pricing renders only from the site plan contract elsewhere.
import TattooDesignGenerator from "../../components/tattoo-design-generator/TattooDesignGenerator";

export const metadata = {
  title:
    "Chinese Tattoo Generator — Hanzi Characters in Songti, Kaishu, Lishu & Xingshu",
  description:
    "Free chinese tattoo generator: type your characters and see them rendered in Songti, Kaishu, Lishu and Xingshu scripts on a skin-tone preview, then copy the text or export a print-ready PNG or SVG for your artist.",
  alternates: { canonical: "/chinese-tattoo-generator" },
};

const pageCss = `
.ctg-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.ctg-hero h1{font-size:38px;line-height:1.15;margin:0 0 10px}
.ctg-hero p{font-size:17px;color:#4c463a;margin:0}
.ctg-tool{margin:24px 0 8px;scroll-margin-top:24px}
.ctg-article h2{font-size:25px;margin:36px 0 10px;line-height:1.25}
.ctg-article p{margin:0 0 14px}
.ctg-article ul,.ctg-article ol{margin:0 0 16px;padding-left:22px}
.ctg-article li{margin:0 0 10px}
.ctg-article a{color:#6d4a1f}
.ctg-chars{list-style:none;margin:0 0 16px;padding:0;display:grid;gap:10px}
.ctg-chars li{border:1px solid #d9d2c0;border-radius:10px;background:#fffdf6;padding:12px 14px}
.ctg-chars strong.big{font-size:26px;margin-right:10px}
.ctg-chars span{display:block;font-size:14px;color:#6b6455;margin-top:2px}
.ctg-scripts li strong{color:#1c1a16}
.ctg-faq h3{font-size:17px;margin:20px 0 6px}
.ctg-cta{display:inline-block;margin-top:6px;padding:12px 20px;border-radius:10px;background:#1c1a16;color:#f7f3e8;font-weight:700;text-decoration:none}
.ctg-cta:hover{opacity:.9}
.ctg-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
`;

const WORDS = [
  {
    chars: "勇",
    pinyin: "yǒng — courage",
    note:
      "A single, balanced character that stays legible even at small sizes. Extend it to 勇气 (yǒngqì, courage/bravery) when you want a two-character chinese lettering tattoo with a fuller horizontal run.",
  },
  {
    chars: "爱",
    pinyin: "ài — love",
    note:
      "The simplified form used in mainland China. The traditional form 愛 keeps the heart radical 心 in the middle — a detail people often ask about, so choose the variant deliberately before it goes on skin.",
  },
  {
    chars: "家",
    pinyin: "jiā — home, family",
    note:
      "Literally a roof over a pig: an ancient picture of the household. A good example of why a chinese symbol tattoo should be a real word you have looked up, not a shape copied from a screenshot.",
  },
  {
    chars: "武士道",
    pinyin: "wǔshìdào — the way of the warrior",
    note:
      "Three characters that read as one word. Multi-character phrases like this need vertical stacking or a wide horizontal run — check the placement section below before committing to the length.",
  },];

export default function Page() {
  return (
    <main className="ctg-page">
      <style>{pageCss}</style>

      <header className="ctg-hero">
        <h1>Chinese Tattoo Generator</h1>
        <p>
          Type your characters below and watch this chinese tattoo generator render them in
          Songti, Kaishu, Lishu and Xingshu presets — free, in your browser, no sign-up.
        </p>
      </header>

      <section id="generator" className="ctg-tool" aria-label="Chinese character generator">
        <TattooDesignGenerator />
      </section>

      <article className="ctg-article">
        {/* ① Words that work */}
        <h2>Words that work: characters that carry their meaning</h2>
        <p>
          The chinese lettering tattoos that age best are real words with meanings the wearer can
          explain in one sentence. These four are among the most requested, and each one is shown
          here with its pinyin and reading so you can verify it before you commit:
        </p>
        <ul className="ctg-chars">
          {WORDS.map((w) => (
            <li key={w.chars}>
              <strong className="big">{w.chars}</strong>
              <strong>{w.pinyin}</strong>
              <span>{w.note}</span>
            </li>
          ))}
        </ul>
        <p>
          Notice what they share: between one and three characters, no rare strokes, and a meaning
          that does not depend on context. That is the sweet spot for a chinese lettering tattoo —
          long enough to say something, short enough to stay crisp at placement size.
        </p>

        {/* ② Verify the meaning */}
        <h2>What your characters actually say: pick the word, verify the meaning</h2>
        <p>
          The most common failure with a chinese symbol tattoo is not ugly lettering — it is
          lettering that says something other than what the wearer believes. Random characters
          picked from an image search can turn out to be a brand name, a menu item, or a
          machine-translated fragment. Verify before you ink:
        </p>
        <ol>
          <li>
            <strong>Decide the meaning first, then find the word</strong> — look up the English
            concept in a Chinese–English dictionary and take the word it gives you, not the other
            way around.
          </li>
          <li>
            <strong>Check each character individually</strong> — confirm every character in your
            phrase appears in the dictionary entry, so you have a real word and not a
            character-by-character assembly.
          </li>
          <li>
            <strong>Choose simplified or traditional deliberately</strong> — 爱 and 愛 both mean
            love; the variant you pick changes the strokes your artist will trace forever.
          </li>
          <li>
            <strong>Have a second reader confirm</strong> — anyone who reads Chinese should be able
            to look at your final design and say the same meaning back to you.
          </li>
        </ol>
        <p>
          Run all four checks on the words above and you will see they pass — which is exactly why
          they are on this page as worked examples.
        </p>

        {/* ③ Script choice */}
        <h2>Script choice: Songti, Kaishu, Lishu, Xingshu, Mincho — when each fits</h2>
        <p>
          Hanzi is not one look. The script you pick changes the entire character of the tattoo,
          and each of the presets in the generator above suits a different intent:
        </p>
        <ul className="ctg-scripts">
          <li>
            <strong>Songti (宋体)</strong> — the printed serif style: thin horizontals, thick
            verticals, crisp triangle serifs. It reads as formal and bookish; choose it when you
            want the characters to look set in type rather than handwritten.
          </li>
          <li>
            <strong>Kaishu (楷体)</strong> — regular script, the standard taught in schools. Every
            stroke starts and ends clearly, which makes it the safest choice for legibility at
            small sizes and the most common pick for a first chinese lettering tattoo.
          </li>
          <li>
            <strong>Lishu (隶体)</strong> — clerical script, older and flatter, with a gentle wave
            in the horizontal strokes. It gives short words an archaic, seal-adjacent feel without
            becoming hard to read.
          </li>
          <li>
            <strong>Xingshu (行体)</strong> — running script, the semi-cursive hand. Strokes flow
            into each other, so it suits larger placements where the brush energy can be seen; at
            tiny sizes the connections start to blur.
          </li>
          <li>
            <strong>Mincho (明朝体)</strong> — technically the Japanese print counterpart of
            Songti. If you have seen it labeled a kanji tattoo font, that is why: the letterforms
            are near-identical for shared characters, and it is included here for designs that
            lean Japanese rather than Chinese.
          </li>
        </ul>
        <p>
          Render your word in at least two of these scripts side by side in the generator before
          choosing — the same three characters of 武士道 read solemn in Kaishu and energetic in
          Xingshu, and the right one is a taste decision the preview makes easy.
        </p>

        {/* ④ Placement and sizing */}
        <h2>Placement and sizing for character tattoos</h2>
        <p>
          Character tattoos give you a choice Latin lettering does not: vertical or horizontal.
          A two-character word like 勇气 works as a slim vertical line down the spine, the nape or
          the inner forearm, or as a compact horizontal run across the collarbone or wrist. Single
          characters stay legible down to roughly 1–2&nbsp;cm of height; multi-character phrases
          like 武士道 want 2&nbsp;cm and up per character, or the strokes merge into texture.
          Dense scripts (Songti, Mincho) survive small sizes better than flowing ones (Xingshu).
          Use the size slider in the generator to match the real dimensions of your placement —
          the preview is the same rendering your artist will stencil, so what fits on screen is
          what fits on skin.
        </p>

        {/* ⑤ Artist handoff — page-specific */}
        <h2>Take the print-ready file to your artist</h2>
        <p>
          Chinese characters punish approximation. An artist who "freehands" hanzi from a low-res
          phone photo can silently add or drop a stroke — and a missing stroke in 家 or 爱 is a
          different word, not a stylistic variation. So hand over the export, not a screenshot:
          the generator produces a print-ready PNG or a vector SVG with the script embedded, so
          the stroke count, proportion and spacing are exactly what you previewed. Tell your
          artist three things: the pinyin and meaning of the word, whether the layout is the
          vertical or horizontal version, and that the stencil must preserve every stroke — they
          trace the file rather than redraw it. A tattooist familiar with character work will
          appreciate receiving a clean vector; it removes the whole class of "which reference is
          right" conversations before the needle starts.
        </p>

        {/* ⑥ FAQ — below the tool, page-specific */}
        <h2>Chinese tattoo lettering FAQ</h2>
        <div className="ctg-faq">
          <h3>Is this chinese tattoo generator free to use?</h3>
          <p>
            Yes. It runs entirely in your browser — type your characters, switch scripts, and
            export without an account or a watermark.
          </p>
          <h3>Simplified or traditional characters — which should I get?</h3>
          <p>
            Neither is more correct; they are regional conventions. Simplified (爱) is standard in
            mainland China, traditional (愛) in Taiwan, Hong Kong and most older calligraphy. Pick
            one and use it consistently across every character in the phrase — mixing variants in
            one word is the single most noticeable error in chinese lettering tattoos.
          </p>
          <h3>Is a kanji tattoo font the same as a Chinese script?</h3>
          <p>
            Kanji are the characters Japanese borrowed from Chinese, so the same glyph often exists
            in both traditions and Mincho — the preset often marketed as a kanji tattoo font —
            renders them almost identically to Songti. The difference is cultural: pair the
            characters with a Japanese script and context for a Japan-leaning design, or with
            Kaishu or Lishu for a Chinese one.
          </p>
          <h3>Will my artist be able to stencil characters from the exported file?</h3>
          <p>
            That is what the export is for. The SVG is a vector with the script embedded, so it
            scales to any stencil size without losing stroke definition, and the PNG is exported at
            double resolution as a backup. Either file preserves the exact strokes you verified.
          </p>
          <h3>How do I know my chinese symbol tattoo says what I think?</h3>
          <p>
            Follow the four verification steps in the section above: dictionary first, per-character
            check, one consistent variant, and a second reader confirming the meaning from the
            design alone. Never rely on the image you found the characters in.
          </p>
        </div>

        {/* ⑦ Back to the tool */}
        <h2>Try your characters in the generator</h2>
        <p>
          The tool at the top of this page is the whole workflow in one screen: type a real,
          editable example — start with 勇气 or your own verified word — and the chinese tattoo
          generator renders your hanzi instantly in the Songti, Kaishu, Lishu and Xingshu presets.
          Switch the background swatch to skin tone to judge the ink-on-skin read, set the size
          slider to your placement, then copy the text or export a print-ready PNG or SVG for your
          artist. Nothing is committed until you export, so trying a fourth script costs nothing.
        </p>
        <a className="ctg-cta" href="#generator">
          Render your characters in the chinese tattoo generator
        </a>
      </article>

      <footer className="ctg-footer">
        Part of tattooletter.site — free tattoo lettering tools and references.
      </footer>
    </main>
  );
}
