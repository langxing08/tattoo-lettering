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
          Every name tattoo starts with one decision: the style. This name tattoo fonts generator
          groups its library the way real shops do, so you can match the design language to the
          name before you commit:
        </p>
        <ul>
          <li><strong>Script and fine cursive</strong> — flowing, connected lettering (Alex Brush, Great Vibes, Sacramento) for names, dates, and one-word pieces with movement.</li>
          <li><strong>Old English and blackletter</strong> — bold, traditional statements with gothic weight (UnifrakturCook, Pirata One, MedievalSharp).</li>
          <li><strong>Classic serif</strong> — timeless Roman capitals (Cinzel, EB Garamond) that sit well around existing work.</li>
          <li><strong>Typewriter</strong> — minimal matchstick-style lettering (Special Elite, Space Mono) for dates and tiny placements.</li>
          <li><strong>Bold, metal, and graffiti</strong> — loud, contemporary wordmarks (Bungee, Metal Mania, Sedgwick Ave Display).</li>
          <li><strong>Handwritten</strong> — personal, hand-penned notes (Caveat, Homemade Apple) for small phrase tattoos.</li>
        </ul>
        <p>
          Still torn? Export two or three candidates and compare them on paper — the skin-tone
          background swatch approximates how the ink will read before it settles into your skin.
          Leaning connected and flowy? See <a href="/lettering-styles/">cursive tattoo lettering</a> for
          when script works and where it clogs. Going bold and gothic? The same guide covers{" "}
          <a href="/lettering-styles/">Old English lettering</a> and the placements that keep
          blackletter legible.
        </p>

        <h2>Pick a font for your name</h2>
        <p>
          The font selector is grouped by family — Script, Fine Cursive, Old English, Handwriting,
          Classic Serif, Typewriter, Bold, and Graffiti — with dozens of individual faces drawn
          from the same font library the rest of tattooletter.site ships. A few picking rules that
          hold up in practice:
        </p>
        <ul>
          <li><strong>Short names (3–5 letters)</strong> take decoration well: connected script like Alex Brush or heavy blackletter caps like UnifrakturCook both read cleanly.</li>
          <li><strong>Longer names (6+ letters)</strong> favor compact, even faces — Sacramento, Special Elite, or Cinzel — so the word does not sprawl.</li>
          <li><strong>Names with tricky joins</strong> (double letters, awkward descenders) are worth checking in two styles; joins that blur in the preview will blur in skin.</li>
          <li><strong>Dates and mixed numerals</strong> stay crisp in typewriter and serif styles. Inking digits? Pick characters from the <a href="/tattoo-lettering-alphabet/">tattoo lettering alphabet</a>, including the digits your generator preview renders.</li>
        </ul>

        <h2>Preview your name in the tool</h2>
        <p>
          Most name generators show generic system fonts. This tattoo name generator renders your
          word in real tattoo fonts, live, right on this page:
        </p>
        <ol>
          <li>Type the name, word, or date you want inked into the first field.</li>
          <li>Choose a style preset — script, Old English, bold street, classic serif, typewriter, graffiti, and more.</li>
          <li>Fine-tune the font, ink color, background, and letter size until the composition feels right.</li>
          <li>Copy the styled text for quick sharing, or export the design as a print-ready PNG or SVG file.</li>
        </ol>
        <p>
          Every change redraws the canvas instantly, and each face loads from the site's own font
          library, so what you preview is a real design mock, not an approximation. Switch presets
          and fonts as often as you like; nothing leaves your browser, and there is no sign-up.
        </p>

        <h2>Popular name fonts and pairings</h2>
        <p>
          These pairings show how the generator is used in practice — each name matched to the
          style that suits its length and placement:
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
          <li><strong>Forearm</strong> — the roomiest everyday spot: script names at 2–4 inches, blackletter caps, or short phrases.</li>
          <li><strong>Chest</strong> — bold Old English or classic serif capitals give a single name real weight; all caps read better at a distance.</li>
          <li><strong>Wrist, ankle, behind the ear</strong> — favor even stroke weight over decoration: Cinzel capitals or Special Elite stay legible under an inch.</li>
          <li><strong>Finger</strong> — only the shortest names in the simplest styles; hairline script blurs here first.</li>
          <li><strong>Rib</strong> — script and fine cursive follow the body line; keep the size generous so the fine joins survive.</li>
        </ul>
        <p>
          Whatever you pick, always test your exact name at the size you plan to wear — a style
          that shines on a forearm can blur on a finger. Use the generator's size slider to match
          your real placement, export the favorite, and print it at 1:1 before booking.
        </p>

        <h2>From design to your tattoo artist</h2>
        <p>
          The PNG downloads at double resolution, so it stays crisp on shop printers. The SVG is
          true vector with the font embedded inside the file — scale it from a wrist-sized word to a
          full chest piece without losing a single edge. Print it, mirror it, and trace it with
          transfer paper, and the exported file works as a clean stencil your artist can print,
          size, and work from directly.
        </p>
        <p>
          <strong>What to send your artist:</strong> both exports. The SVG is the one your artist
          will thank you for — vector, the font travels inside the file, and it scales to any
          stencil size without blurring. The PNG is the quick visual reference for placement and
          ink color. Copy and PNG/SVG downloads work right here on the page; any plan options the
          site offers are shown only at the export step, so you always see your finished design
          before anything is asked of you.
        </p>

        <h2>More tools and guides for your name design</h2>
        <p>
          Once a style and wording feel right, these references take the design the rest of
          the way:
        </p>
        <ul>
          <li>
            Still choosing the wording itself? The <a href="/tattoo-designs-name-generator/">tattoo designs name generator</a> suggests name designs by style to bring back here and preview.
          </li>
          <li>
            Undecided between families? The <a href="/tattoo-design-font-generator/">tattoo design font generator</a> guide compares every family on readability, size and placement fit.
          </li>
          <li>
            Lettering in another script? The <a href="/writing-systems/">tattoo writing systems</a> hub covers when to use Chinese characters, Japanese kanji, Greek, Arabic and runes — and how to verify each before inking.
          </li>
          <li>
            Sizing the placement? The <a href="/tattoo-size-chart/arm">arm tattoo size chart</a> lists forearm and upper-arm width ranges for single names and full wraps, the <a href="/tattoo-size-chart/wrist">wrist tattoo size</a> chart covers inner-wrist words and wrap-around bands, the <a href="/tattoo-size-chart/chest">chest tattoo size chart</a> frames collarbone script, and the <a href="/tattoo-size-chart/hand">hand tattoo size chart</a> gives safe lettering heights for the back of the hand and fingers.
          </li>
          <li>
            Want the wording in runes or plain unicode styles first? The <a href="/tattoo-translator/">tattoo translator</a> converts your name, date or phrase letter for letter into Elder and Younger Futhark runes plus eight copyable lettering styles.
          </li>
        </ul>

        <h2>FAQ</h2>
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
        <h3>Can I use the files I export?</h3>
        <p>
          Yes — what you export is yours to use: bring it to your artist, print it, or keep it as
          a personal reference. Any plan options that cover commercial use are presented only at
          the export step, so you always know exactly what you are getting before you commit.
        </p>
        <h3>How do I share my generated name design?</h3>
        <p>
          For quick sharing — sending options to a partner or posting a wording draft — copy the
          styled text with the Copy text button, or experiment with plain-text styling on the{" "}
          <a href="/tattoo-font-generator-copy-and-paste/">tattoo font generator (copy and paste)</a>.
          For anything that touches skin, download the PNG or SVG instead: unicode copy-and-paste
          fonts cannot be printed as a real stencil. For deeper style reading, browse all{" "}
          <a href="/lettering-styles/">lettering styles</a> with examples for every family.
        </p>
      </article>

      <footer className="tdg-footer">
        Part of tattooletter.site — free tattoo lettering tools and references. <a href="/">Back to home</a>.
      </footer>
    </main>
  );}
