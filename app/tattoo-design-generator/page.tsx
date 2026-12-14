import TattooDesignGenerator from "../../components/tattoo-design-generator/TattooDesignGenerator";

export const metadata = {
  title: "Name Tattoo Fonts Generator — Free Tattoo Design Generator for Names",
  description:
    "Free name tattoo fonts generator: type any name, date or phrase, preview it in real tattoo fonts on canvas, then copy the text or download a print-ready PNG/SVG stencil. No sign-up needed.",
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
        <h1>Name Tattoo Fonts Generator — Free Tattoo Design Generator</h1>
        <p>
          This free name tattoo fonts generator shows you how any name looks in real tattoo fonts
          before you commit it to ink. Type a name like “Emma”, “Liam” or “Sofia”, a date such as
          “06.14.2019”, or a short phrase, pick a style, and the live canvas redraws your lettering
          instantly in the same font families real shops use for mockups. When the preview feels
          right, copy the styled text for quick sharing or download a print-ready PNG or SVG
          stencil to hand your artist.
        </p>
      </header>

      <section className="tdg-tool" aria-label="Tattoo design generator tool">
        <TattooDesignGenerator />
      </section>

      <article className="tdg-article">
        <h2>Name tattoo designs by style</h2>
        <p>
          Every name reads differently depending on the style it wears. The same word “Sofia” is a
          romantic ribbon in connected script, a gothic statement in Old English caps, and a quiet,
          modern mark in typewriter lettering. Before picking a font, decide what the tattoo should
          say about the name — these are the style families the generator covers:
        </p>
        <ul>
          <li><strong>Script and fine cursive</strong> — names, dates, and one-word pieces with movement; the classic choice for a single name.</li>
          <li><strong>Old English and blackletter</strong> — bold, traditional statements with gothic weight; best in all caps.</li>
          <li><strong>Chicano script</strong> — fine-line West Coast lettering for ribbon-style names and banners.</li>
          <li><strong>Classic serif</strong> — timeless Roman capitals that sit well around existing work.</li>
          <li><strong>Typewriter</strong> — minimal, matchstick-style lettering for small placements.</li>
          <li><strong>Bold, metal, and graffiti</strong> — loud, contemporary wordmarks with attitude.</li>
          <li><strong>Handwritten</strong> — personal, note-like lettering for small phrase tattoos.</li>
        </ul>
        <p>
          Still torn between two families? Export two or three candidates and compare them on
          paper — the skin-tone background swatch approximates how the ink will read before it
          settles into your skin.
        </p>

        <h2>Pick a font for your name</h2>
        <p>
          Most name generators show you generic system fonts. This tattoo name generator renders
          your word in the same library the rest of tattooletter.site ships: script staples like
          Alex Brush, Great Vibes, and Yellowtail, blackletter classics like UnifrakturCook and
          Pirata One, heavy display faces like Bungee and Metal Mania, and typewriter styles like
          Special Elite. That real-font library is what makes it work as a name tattoo fonts
          generator — what you preview here is what a real design mock would look like, not an
          approximation.
        </p>
        <p>
          To choose, narrow by three things: the length of the name (short names carry heavy
          blackletter; long names need slender connected script), the placement (fine strokes blur
          on fingers and wrists), and the surrounding work (Roman capitals sit most comfortably
          next to existing pieces). Pick a style preset first, then step through the individual
          fonts in that category — every change redraws the canvas live in your exact spelling.
        </p>

        <h2>Preview your name in the tool</h2>
        <p>
          The generator above is the whole workflow: type the name, choose a style, watch it
          render. No design software, no sign-up, and nothing leaves your browser, because every
          render happens locally.
        </p>
        <ol>
          <li>Type the name, word, or date you want inked into the first field.</li>
          <li>Choose a style preset — script, Old English, Chicano, fine cursive, bold street, classic serif, typewriter, metal, graffiti, or handwritten.</li>
          <li>Fine-tune the individual font, ink color, background (including a skin-tone swatch), and letter size until the composition feels right.</li>
          <li>Copy the text for quick sharing, or export the design as a print-ready PNG or SVG stencil for your artist.</li>
        </ol>
        <p>
          Long words auto-shrink to fit the canvas, and the exports match the preview exactly, so
          what you approve on screen is what lands on paper — and then on skin.
        </p>

        <h2>Popular name fonts and pairings</h2>
        <p>
          Not sure where to start? These pairings show how a name tattoo fonts generator is used
          in practice — each name matched to the style that suits its length and placement:
        </p>
        <ul>
          <li><strong>“Sofia” in Alex Brush script</strong> — short, romantic names shine in connected script; ideal for a forearm or rib piece.</li>
          <li><strong>“Liam” in UnifrakturCook Old English</strong> — bold blackletter caps give a single short name real chest-piece weight.</li>
          <li><strong>“Emma” in Sacramento fine cursive</strong> — delicate single-needle cursive keeps a small wrist or ankle name quiet and legible.</li>
          <li><strong>“Carter” in Bungee bold caps</strong> — chunky display lettering that reads clearly from across the room.</li>
          <li><strong>“06.14.2019” in Special Elite typewriter</strong> — dates and numerals in typewriter style stay crisp even at tiny sizes.</li>
          <li><strong>“Semper Fi” in Cinzel classic serif</strong> — motto phrases in Roman capitals sit comfortably next to existing work.</li>
        </ul>
        <p>
          Try each of your own candidates in the generator above, export the favorites, and
          compare them at your real placement size before booking the appointment.
        </p>

        <h2>Name placement and size ideas</h2>
        <ul>
          <li><strong>Forearm and inner arm</strong> — the most forgiving placement; medium script and blackletter both read cleanly from 1.5 inches up.</li>
          <li><strong>Wrist and ankle</strong> — favor even stroke weight over decoration: classic serif capitals like Cinzel or typewriter styles like Special Elite stay legible under an inch.</li>
          <li><strong>Rib and chest</strong> — room for larger lettering; connected script gains the most from the extra width.</li>
          <li><strong>Finger and behind the ear</strong> — the toughest test for any name font; hairline script needs a slightly larger size so the fine joins do not blur together over time, and simple capitals hold up best.</li>
        </ul>
        <p>
          Whatever the placement, always test your exact name at the size you plan to wear — a
          style that shines on a forearm can blur on a finger. Set the letter-size slider to your
          real dimensions, switch the background to the skin-tone swatch, and judge the preview
          from an arm's length.
        </p>

        <h2>From design to your tattoo artist</h2>
        <p>
          The PNG downloads at double resolution, so it stays crisp on shop printers. The SVG is
          true vector with the font embedded inside the file — scale it from a wrist-sized word to
          a full chest piece without losing a single edge. Print it, mirror it, and trace it with
          transfer paper, and this page doubles as a lightweight tattoo stencil maker: the exported
          file is a clean tattoo stencil your artist can print, size, and work from directly.
        </p>
        <h3>What should I send my artist?</h3>
        <p>
          Send both exports. The SVG is the one your artist will thank you for — it is vector, the
          font travels inside the file, and it scales to any stencil size without blurring. The PNG
          is the quick visual reference for placement and ink color. Together they are everything a
          shop needs to print, mirror, and trace your tattoo stencil.
        </p>
        <h3>Can I use the files I export?</h3>
        <p>
          Yes — what you export is yours to use: bring it to your artist, print it, or keep it as
          a personal reference for the finished piece.
        </p>

        <h2>FAQ: generating name tattoo designs</h2>
        <h3>How do I generate name tattoo fonts?</h3>
        <p>
          Type the name into the generator above, pick a style preset such as Script, Old English,
          or Fine Cursive, and the canvas renders the name in a real tattoo font immediately.
          Adjust the ink color, background, and letter size, then copy the styled text or download
          the PNG/SVG — no design software and no sign-up required.
        </p>
        <h3>What font is best for a name tattoo?</h3>
        <p>
          Script fonts like Alex Brush, Great Vibes, and Yellowtail are the classic choice for
          name tattoos because connected lettering reads as personal and elegant at medium sizes.
          For bold, traditional statements, Old English faces like UnifrakturCook work best in all
          caps on roomier placements. Always test your exact name at the size you plan to wear — a
          style that shines on a forearm can blur on a finger.
        </p>
        <h3>Can I preview my own name in several tattoo styles?</h3>
        <p>
          Yes. Switch style presets and individual fonts as often as you like; every change
          redraws the preview live in your name. Export two or three favorites as PNG files and
          compare them on paper at your real placement size before you choose one.
        </p>
        <h3>What works for a small name tattoo?</h3>
        <p>
          For wrist, ankle, or behind-the-ear placements, favor even stroke weight over
          decoration: classic serif capitals like Cinzel or typewriter styles like Special Elite
          stay legible under an inch, while hairline script needs a slightly larger size so the
          fine joins do not blur together over time.
        </p>
        <h3>How do I share my generated name design?</h3>
        <p>
          For quick sharing — sending options to a partner or posting a wording draft — copy the
          styled text with the Copy text button, or experiment with plain-text styling on the{" "}
          <a href="/tattoo-font-generator-copy-and-paste/">tattoo font generator (copy and paste)</a>.
          For anything that touches skin, download the PNG or SVG instead: unicode copy-and-paste
          fonts cannot be printed as a real stencil.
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
