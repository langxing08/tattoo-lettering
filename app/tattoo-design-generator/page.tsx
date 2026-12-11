import TattooDesignGenerator from "../../components/tattoo-design-generator/TattooDesignGenerator";

export const metadata = {
  title: "Tattoo Design Generator – Free Name Tattoo & Stencil Maker",
  description:
    "Free tattoo design generator: type a name, date or phrase, preview real tattoo fonts on canvas, then copy or download PNG/SVG. No sign-up needed.",
  alternates: { canonical: "/tattoo-design-generator" },
};

const pageCss = `
.tdg-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.tdg-hero h1{font-size:42px;line-height:1.15;margin:0 0 12px}
.tdg-hero p{font-size:18px;color:#4c463a;margin:0}
.tdg-tool{margin:28px 0 44px}
.tdg-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.tdg-article h3{font-size:18px;margin:20px 0 6px}
.tdg-article p{margin:0 0 14px}
.tdg-article ol,.tdg-article ul{margin:0 0 16px;padding-left:22px}
.tdg-article li{margin:0 0 8px}
.tdg-article a{color:#6d4a1f}
.tdg-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
`;

export default function Page() {
  return (
    <main className="tdg-page">
      <style>{pageCss}</style>

      <header className="tdg-hero">
        <h1>Tattoo Design Generator</h1>
        <p>
          This free tattoo design generator turns any name, date, or short phrase into a
          finished-looking lettering concept in seconds. It doubles as a name tattoo generator when
          you are spelling out a person, a date, or a motto, and as a tattoo stencil maker when you
          need a print-ready tattoo stencil to hand your artist. Pick a style, watch the live canvas
          preview redraw it in real tattoo fonts, then copy the text or download a PNG or SVG.
        </p>
      </header>

      <section className="tdg-tool" aria-label="Tattoo design generator tool">
        <TattooDesignGenerator />
      </section>

      <article className="tdg-article">
        <h2>How to use this tattoo design generator</h2>
        <ol>
          <li>Type the name, word, or date you want inked into the first field.</li>
          <li>Choose a style preset — script, Old English, bold street, classic serif, typewriter, graffiti, and more.</li>
          <li>Fine-tune the font, ink color, background, and letter size until the composition feels right.</li>
          <li>Copy the text for your artist, or export the design as a PNG or SVG file.</li>
        </ol>

        <h2>Name tattoos: use it as a name tattoo generator</h2>
        <p>
          Most name generators show you generic system fonts. This tattoo name generator renders
          your word in the same library the rest of tattooletter.site ships: script staples like Alex
          Brush, Great Vibes, and Yellowtail, blackletter classics like UnifrakturCook and Pirata
          One, heavy display faces like Bungee and Metal Mania, and typewriter styles like Special
          Elite. That real-font library is also what makes it work as a name tattoo fonts generator —
          what you preview here is what a real design mock would look like, not an approximation.
          No signup, no watermark, and nothing leaves your browser, because every render happens
          locally.
        </p>

        <h2>From preview to stencil: export files your artist can print</h2>
        <p>
          The PNG downloads at double resolution, so it stays crisp on shop printers. The SVG is
          true vector with the font embedded inside the file — scale it from a wrist-sized word to a
          full chest piece without losing a single edge. Print it, mirror it, and trace it with
          transfer paper, and this page doubles as a lightweight tattoo stencil maker: the exported
          file is a clean tattoo stencil your artist can print, size, and work from directly.
        </p>
        <p>
          The path is simple: use the tool, get your result on the canvas, then export it. Copy and
          PNG/SVG downloads work right here; any plan options the site offers are shown only at the
          export step, so you always see your finished design before anything is asked of you.
        </p>

        <h2>Which style fits which name or phrase?</h2>
        <ul>
          <li><strong>Script and fine cursive</strong> — names, dates, and one-word pieces with movement.</li>
          <li><strong>Old English and blackletter</strong> — bold, traditional statements with gothic weight.</li>
          <li><strong>Classic serif</strong> — timeless Roman capitals that sit well around existing work.</li>
          <li><strong>Typewriter</strong> — minimal, matchstick-style lettering for small placements.</li>
          <li><strong>Bold, metal, and graffiti</strong> — loud, contemporary wordmarks with attitude.</li>
        </ul>
        <p>
          Still torn? Export two or three candidates and compare them on paper — the skin-tone
          background swatch approximates how the ink will read before it settles into your skin.
        </p>

        <h2>FAQ: sending files and usage rights</h2>
        <h3>What should I send my artist?</h3>
        <p>
          Send both exports. The SVG is the one your artist will thank you for — it is vector, the
          font travels inside the file, and it scales to any stencil size without blurring. The PNG
          is the quick visual reference for placement and ink color. Together they are everything a
          shop needs to print, mirror, and trace your tattoo stencil.
        </p>
        <h3>Can I use the files I export?</h3>
        <p>
          Yes — what you export is yours to use: bring it to your artist, print it, or keep it as a
          personal reference. If you need the outputs for commercial work, any plan options that
          cover that are presented at the export step, so you always know exactly what you are
          getting before you commit.
        </p>

        <h2>Related lettering styles</h2>
        <ul>
          <li>
            Leaning connected and flowy? See <a href="/lettering-styles/">cursive tattoo lettering</a> for
            when script works and where it clogs.
          </li>
          <li>
            Going bold and gothic? The same page covers <a href="/lettering-styles/">Old English lettering</a>
            and the placements that keep blackletter legible.
          </li>
          <li>
            Inking dates or numerals? Pick characters from the <a href="/tattoo-lettering-alphabet/">tattoo lettering alphabet</a>,
            including the digits your generator preview renders.
          </li>
          <li>
            Need plain-text fonts too? Try the <a href="/tattoo-font-generator-copy-and-paste/">tattoo font generator (copy and paste)</a>.
          </li>
          <li>
            Browse all <a href="/lettering-styles/">lettering styles</a> with examples for every family.
          </li>
        </ul>
      </article>

      <footer className="tdg-footer">
        Part of tattooletter.site — free tattoo lettering tools and references. <a href="/">Back to home</a>.
      </footer>
    </main>
  );}
