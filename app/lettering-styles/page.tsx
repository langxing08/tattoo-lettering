// Lettering styles — reference page comparing the major tattoo lettering
// families. Change 增长·12-11 adds the "Keep exploring" link module so this
// page passes internal links to the two new pages (/tattoo-design-generator
// and /tattoo-design-font-generator). Change 竞品·12-18 extends the same module
// with the tattoo price calculator and the tat.ink / BlackInk AI comparison
// pages so the new pages are reachable from this tool page. No analytics or
// event surface involved.
import FavoritesEntry from "../../src/components/FavoritesEntry";

export const metadata = {
  title: "Tattoo Lettering Styles — Script, Old English, Serif, Typewriter & More",
  description:
    "The major tattoo lettering styles compared — script and fine cursive, Old English and blackletter, classic serif, typewriter, bold and graffiti, handwriting — with guidance on when each family works and free tools to preview your own wording.",
  alternates: { canonical: "/lettering-styles" },
};

const pageCss = `
.tls-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.tls-hero h1{font-size:40px;line-height:1.15;margin:0 0 12px}
.tls-hero p{font-size:18px;color:#4c463a;margin:0}
.tls-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.tls-article p{margin:0 0 14px}
.tls-article ul{margin:0 0 16px;padding-left:22px}
.tls-article li{margin:0 0 8px}
.tls-article a{color:#6d4a1f}
.tls-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
.tls-footer a{color:#6d4a1f}
`;

export default function Page() {
  return (
    <main className="tls-page">
      <style>{pageCss}</style>

      <header className="tls-hero">
        <h1>Tattoo Lettering Styles</h1>
        <p>
          Nearly every tattoo lettering belongs to one of a handful of style families. Learn what
          each family does well, where it fails, and how to preview your own wording in it before
          the appointment.
        </p>
      </header>

      <FavoritesEntry />

      <article className="tls-article">
        <h2>Script and fine cursive</h2>
        <p>
          Flowing connected strokes built for names, dates and one-word pieces. Script carries the
          classic heart-and-banner energy; fine cursive variants stay delicate enough for wrist and
          inner-arm placements. Script needs room: shrink it too far and the joins clog.
        </p>

        <h2>Old English and blackletter</h2>
        <p>
          Bold, vertical and traditional — the strongest statement family. Old English reads best in
          all caps at medium-to-large sizes on flat, roomy placements; on small curves the dense
          verticals merge and the word turns to texture.
        </p>

        <h2>Classic serif</h2>
        <p>
          Roman capitals with fine entry strokes — the timeless choice. Serif lettering stays
          legible at almost any size and sits comfortably next to existing work, which makes it the
          safe pick for matching or filling around older tattoos.
        </p>

        <h2>Typewriter and minimal caps</h2>
        <p>
          Even-width, slightly rough letterforms with big open counters. Typewriter styles stay
          readable at the smallest sizes, so they dominate finger tattoos, dates, coordinates and
          single quiet words.
        </p>

        <h2>Bold, metal and graffiti</h2>
        <p>
          Loud, contemporary families for wordmarks with attitude: chunky display caps for street
          energy, jagged metal faces for band-style lettering, and graffiti tags for playful
          movement. These styles want short words — long phrases turn into walls of ink.
        </p>

        <h2>Handwriting</h2>
        <p>
          Personal, imperfect strokes that read like a real pen note. Handwriting lettering suits
          small phrases, initials and memorial pieces where the human touch matters more than
          polish.
        </p>

        <h2>Preview every style on your own wording</h2>
        <p>
          The <a href="/tattoo-design-generator/">tattoo design generator</a> renders your name or
          phrase in each family above using real tattoo fonts, with a live canvas preview and PNG/SVG
          export. Torn between two families? The{" "}
          <a href="/tattoo-design-font-generator/">tattoo design font generator</a> guide compares
          them on readability, size and placement fit.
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
            Pick characters from the <a href="/tattoo-lettering-alphabet/">tattoo lettering alphabet</a>.
          </li>
          <li>
            Need plain-text fonts too? Try the{" "}
            <a href="/tattoo-font-generator-copy-and-paste/">tattoo font generator (copy and paste)</a>.
          </li>
          <li>
            Sizing the placement? The <a href="/tattoo-size-chart/arm">arm tattoo lettering size chart</a> gives forearm and upper-arm width and height ranges for your wording.
          </li>
          <li>
            Budgeting the appointment? The <a href="/tattoo-price-calculator">tattoo price calculator</a> estimates what your lettering will cost by size, placement, complexity and artist rate.
          </li>
          <li>
            Comparing tools? Read the <a href="/alternatives/tat-ink-ai">TattooLetter Generator vs tat.ink</a> and <a href="/alternatives/blackink-ai">TattooLetter.site vs BlackInk AI</a> comparisons — free tier, sign-up wall and exports side by side.
          </li>
        </ul>
      </article>

      <footer className="tls-footer">
        Part of tattooletter.site — free tattoo lettering tools and references. <a href="/">Back to home</a>.
      </footer>
    </main>
  );
}
