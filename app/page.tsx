// Homepage — rebuilt (change 增长·12-11, strat-2026-12-11-3050e1b8) around the
// primary keyword "tattoo lettering generator" with the name-tattoo intent
// folded in. The generator component itself is untouched and embedded directly
// under the hero so visitors type a name into the tool on the first screen.
// Style words no longer carry body copy here — styles are link-only entries
// pointing at the dedicated style pages. The hero states the free tier plainly
// ("first design free, no sign-up") to match the alternatives/price-calculator
// funnel, and those three pages are linked from the tools/resources block below.
// No price appears on this page:
// lib/site-config.json carries no paid-catalog pricing today, so nothing is
// rendered rather than a hardcoded number.
import TattooDesignGenerator from "../components/tattoo-design-generator/TattooDesignGenerator";
import FavoritesEntry from "../../src/components/FavoritesEntry";

export const metadata = {
  title: "Tattoo Lettering Generator — Type Your Name, Preview Real Tattoo Fonts",
  description:
    "Free tattoo lettering generator for name tattoos: type your name, see it instantly in real tattoo fonts on a skin-tone preview, pick a style, then copy the text or export a print-ready PNG or SVG for your artist.",
  alternates: { canonical: "/" },
};

const pageCss = `
.home-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.home-hero h1{font-size:42px;line-height:1.15;margin:0 0 12px}
.home-hero p{font-size:18px;color:#4c463a;margin:0}
.home-tool{margin:26px 0 8px;scroll-margin-top:24px}
.home-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.home-article p{margin:0 0 14px}
.home-article ol,.home-article ul{margin:0 0 16px;padding-left:22px}
.home-article li{margin:0 0 10px}
.home-article a{color:#6d4a1f}
.home-styles{list-style:none;margin:0 0 16px;padding:0;display:grid;gap:10px}
.home-styles li{border:1px solid #d9d2c0;border-radius:10px;background:#fffdf6;padding:12px 14px}
.home-styles a{font-weight:700;color:#1c1a16;text-decoration:none}
.home-styles a:hover{text-decoration:underline}
.home-styles span{display:block;font-size:14px;color:#6b6455;margin-top:2px}
.home-free-tier{margin:14px 0 0;padding:9px 14px;border:1px solid #d9d2c0;border-radius:10px;background:#fffdf6;display:inline-block;font-size:16px}
.home-faq h3{font-size:17px;margin:20px 0 6px}
.home-faq h3 a{color:#1c1a16}
.back-tool{display:inline-block;margin-top:6px;padding:12px 20px;border-radius:10px;background:#1c1a16;color:#f7f3e8;font-weight:700;text-decoration:none}
.back-tool:hover{opacity:.9}
.home-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
`;

const STYLE_LINKS = [
  {
    name: "Script & fine cursive",
    blurb: "Flowing connected strokes — the classic pick for name tattoos.",
  },
  {
    name: "Old English & blackletter",
    blurb: "Bold traditional caps with strong chest-piece and forearm energy.",
  },
  {
    name: "Classic serif",
    blurb: "Timeless Roman capitals that stay legible at almost any size.",
  },
  {
    name: "Typewriter & minimal caps",
    blurb: "Quiet, readable letterforms for small placements and dates.",
  },
  {
    name: "Handwriting",
    blurb: "Personal, pen-note strokes for initials and memorial pieces.",
  },
];

export default function Page() {
  return (
    <main className="home-page">
      <style>{pageCss}</style>

      {/* ① First screen: the name goes straight into the tool */}
      <header className="home-hero">
        <h1>Tattoo Lettering Generator</h1>
        <p>
          Free and browser-based: type your name or word below and see it instantly in real tattoo
          fonts — the fastest way to design your name tattoo before you walk into the shop.
        </p>
        <p className="home-free-tier">
          <strong>Your first design is free — no sign-up required.</strong>
        </p>
      </header>

      <section id="lettering-generator" className="home-tool" aria-label="Tattoo lettering generator">
        <TattooDesignGenerator />
      </section>

      <FavoritesEntry />

      <article className="home-article">
        {/* ② Three steps to set your name */}
        <h2>Set your name in three steps</h2>
        <ol>
          <li>
            <strong>Type your name</strong> into the generator above — a first name, full name, date
            or short phrase all work, and long words auto-shrink to fit the canvas.
          </li>
          <li>
            <strong>Pick a style and font</strong>, then fine-tune the ink color and background —
            choose the skin-tone background to see how the lettering reads on skin.
          </li>
          <li>
            <strong>Copy the text or export the design</strong> as a print-ready PNG or SVG with the
            font embedded, and hand the file to your artist.
          </li>
        </ol>

        {/* ③ Real before/after of a name tattoo */}
        <h2>See your name tattoo before it is real</h2>
        <p>
          A name tattoo looks nothing like the typed text in your notes app. The generator above is
          the before-and-after in one screen: the plain text you type is the before, and the live
          canvas is the after — your exact wording rendered in the same font files this site ships,
          not an approximation. Switch the background swatch to <em>Skin tone</em> to preview the
          ink-on-skin effect, or to <em>Transparent</em> for a clean line drawing your artist can
          trace as a stencil. Nothing is committed until you export.
        </p>

        {/* ④ Quick style picker — links only, no diluting style body copy */}
        <h2>Quick style picker for name tattoos</h2>
        <p>
          Not sure which family fits your name? Each one is compared in depth on the{" "}
          <a href="/lettering-styles/">tattoo lettering styles</a> page — start here:
        </p>
        <ul className="home-styles">
          {STYLE_LINKS.map((style) => (
            <li key={style.name}>
              <a href="/lettering-styles/">{style.name}</a>
              <span>{style.blurb}</span>
            </li>
          ))}
        </ul>
        <p>
          Want to browse letter by letter instead? Pick characters from the{" "}
          <a href="/tattoo-lettering-alphabet/">tattoo lettering alphabet</a>.
        </p>
        <p>
          Leaning toward flowing, connected strokes for your name? The{" "}
          <a href="/cursive-tattoo-lettering">cursive tattoo lettering</a> guide
          compares script fonts that stay legible as name tattoos at real
          placement sizes.
        </p>
        <p>
          Prefer bold, traditional caps? The{" "}
          <a href="/old-english-tattoo-lettering">old english tattoo lettering</a>{" "}
          guide breaks down blackletter alphabets, and the{" "}
          <a href="/old-english-tattoo-lettering">old english lettering tattoo</a>{" "}
          walkthrough shows how to fit dense blackletter caps to your
          placement before you commit.
        </p>
        <p>
          Drawing on West-coast single-needle tradition? The{" "}
          <a href="/chicano-tattoo-lettering">chicano tattoo lettering</a> guide
          covers the classic flowing script families, while{" "}
          <a href="/celtic-tattoo-lettering">celtic tattoo lettering</a> shows
          how knotwork-inspired letterforms carry names and short phrases.
        </p>
        <p>
          Want ornate swashes and flourishes instead? The{" "}
          <a href="/calligraphy-tattoo-lettering">calligraphy tattoo lettering</a>{" "}
          page pairs nib-style fonts with placement advice, and if you are
          weighing symbolic characters, the{" "}
          <a href="/rune-tattoo-meanings">rune tattoo meanings</a> reference
          explains what each rune stands for before it goes on skin.
        </p>
        <p>
          Planning lettering in another writing system? The{" "}
          <a href="/arabic-tattoo-generator">arabic tattoo generator</a> renders
          verified right-to-left calligraphy for names and short phrases, so the
          wording you confirmed is exactly what goes on skin. For a design that
          reads two ways, the{" "}
          <a href="/ambigram-tattoo-generator">ambigram tattoo generator</a> turns
          one layout into two names — one upright, one upside down.
        </p>
        <p>
          Already have your wording picked? The{" "}
          <a href="/tattoo-design-generator/">tattoo design generator</a> renders it
          in real tattoo fonts and exports a print-ready file your artist can trace.
          Shortlisting fonts for a name piece? The{" "}
          <a href="/name-tattoo-fonts-generator/">name tattoo fonts generator</a>{" "}
          previews your name in dedicated name-tattoo fonts so you can settle on a
          style before you commit.
        </p>
        <p>
          Want a clean line drawing your artist can trace straight onto skin? The{" "}
          <a href="/tattoo-stencil-maker">tattoo stencil maker</a> turns any name,
          word or phrase into a free stencil-style preview with adjustable settings,
          then exports or copies it for your appointment.
        </p>
        <p>
          Ready to run the whole name-tattoo flow in one place? The{" "}
          <a href="/name-tattoo-generator">name tattoo generator</a> takes your
          name through font and style picks to a live preview you can copy or
          export for your artist — free, in your browser.
        </p>
        <p>
          Stuck on what the name should even be? The{" "}
          <a href="/tattoo-designs-name-generator/">tattoo designs name generator</a>{" "}
          suggests design-ready name ideas by style — from cursive to Old
          English — so you have a wording worth previewing in the tools above.
        </p>
        <p>
          Want to test a whole phrase as tattoo lettering before you commit? The{" "}
          <a href="/tattoo-text-generator">tattoo text generator</a> renders any
          name, date or motto in real tattoo fonts with worked examples for each
          style, and the{" "}
          <a href="/tattoo-font-generator-copy-and-paste/">
            tattoo font generator (copy and paste)
          </a>{" "}
          turns the same wording into styled text you can paste anywhere. For
          the ａｅｓｔｈｅｔｉｃ look, the{" "}
          <a href="/aesthetic-font-generator">aesthetic font generator</a>{" "}
          copies your wording as spaced vaporwave, cursive and fraktur unicode
          fonts, and the{" "}
          <a href="/aesthetic-bio-maker">aesthetic bio maker</a> assembles a
          full profile bio from templates, fonts and symbols for Instagram,
          Discord, TikTok and Roblox.
        </p>
        <p>
          Curious how your wording reads in runes instead? The{" "}
          <a href="/tattoo-translator/">tattoo translator</a> converts the same
          name, date or phrase letter for letter into Elder and Younger Futhark
          runes plus eight unicode lettering styles, with one-tap copy or a
          .txt export — free, right in your browser.
        </p>
        {/* Tools & resources: competitor comparisons + price calculator (竞品学习, 2026-12-18) */}
        <h2>Compare tools and budget your name tattoo</h2>
        <ul>
          <li>
            <a href="/alternatives/tat-ink-ai">Tattoo lettering generator vs tat.ink</a> — free
            quota, sign-up wall and font guidance compared side by side; here the first design is
            free and needs no registration.
          </li>
          <li>
            <a href="/alternatives/blackink-ai">Tattoo lettering generator vs BlackInk AI</a> —
            where BlackInk's credits and trial limits stop and the free, watermark-free lettering
            export starts.
          </li>
          <li>
            <a href="/tattoo-price-calculator">Tattoo price calculator</a> — estimate what your
            finished lettering will cost at the shop from size, placement, complexity and artist
            rate before you book.
          </li>
        </ul>

        {/* ⑤ Size and placement advice */}
        <h2>Size and placement advice for name tattoos</h2>
        <p>
          The same name can succeed on the forearm and fail on the finger. As a rule of thumb:
          wrist, finger and inner-arm pieces stay legible at roughly 1–2&nbsp;cm of height, which
          favors fine cursive and typewriter families — dense Old English merges into texture when
          it shrinks. Forearm, chest and shoulder pieces have room for script and blackletter at
          3&nbsp;cm and up. Ribs and the back favor larger, flowing lines that follow the body. Use
          the size slider in the generator above to match the real dimensions, and remember the
          exported PNG and SVG are print-ready, so your artist can scale the file to your skin
          without redrawing it. For arm-specific numbers — forearm singles, upper-arm widths and
          full-sleeve wraps — see the{" "}
          <a href="/tattoo-size-chart/arm">arm tattoo size chart</a>, and for
          narrower wrap-around placements the{" "}
          <a href="/tattoo-size-chart/wrist">wrist tattoo size chart</a> covers
          wrist-specific widths. The full{" "}
          <a href="/tattoo-size-chart/wrist">tattoo size chart</a> lists those
          same <a href="/tattoo-size-chart/wrist">wrist tattoo size</a> numbers
          alongside arm and chest placements.
        </p>

        {/* ⑥ FAQ */}
        <h2>Tattoo lettering generator FAQ</h2>
        <div className="home-faq">
          <h3>Is this tattoo lettering generator free?</h3>
          <p>
            Yes. The generator runs entirely in your browser — no account, no watermark and no
            limits on how many names or styles you try.
          </p>
          <h3>Can I use it for my own name?</h3>
          <p>
            That is what it is built for. Type any name, date or short phrase in the tool above and
            every style updates live. Prefer plain text you can paste into messages or bios? Use
            the{" "}
            <a href="/tattoo-font-generator-copy-and-paste/">
              tattoo font generator (copy and paste)
            </a>
            . Want a gothic look for the same wording? The{" "}
            <a href="/gothic-font-generator">gothic font generator</a> renders
            your name in blackletter-style fonts you can copy anywhere.
          </p>
          <h3>What do I give my artist?</h3>
          <p>
            Download the SVG — it embeds the font and scales to any print size — or the
            double-resolution PNG. Both preserve your exact wording, size and ink color.
          </p>
          <h3>Will the finished tattoo look exactly like the preview?</h3>
          <p>
            The fonts are real, but skin moves: expect your artist to adjust curve and line weight
            to the placement. For a deeper walkthrough on matching typefaces to placement and
            skin, read the{" "}
            <a href="/tattoo-design-font-generator/">tattoo design font generator</a> guide.
          </p>
        </div>

        {/* ⑦ Back to the tool */}
        <h2>Ready? Back to the generator</h2>
        <p>
          Try your name once more with everything you just read — new style, new placement, new
          size:
        </p>
        <a className="back-tool" href="#lettering-generator">
          Back to the tattoo lettering generator
        </a>
      </article>

      <footer className="home-footer">
        Part of tattooletter.site — free tattoo lettering tools and references.
      </footer>
    </main>
  );
}
