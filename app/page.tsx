// Homepage — the navigation hub for every tattoo lettering tool and guide on
// tattooletter.site. Change 增长·12-11 adds the two new pages
// (/tattoo-design-generator and /tattoo-design-font-generator) to the primary
// site navigation so both are reachable from the homepage. No analytics or
// event surface is involved.
export const metadata = {
  title: "Tattoo Lettering Tools — Tattoo Design Generator, Fonts & Styles",
  description:
    "Free tattoo lettering tools and guides: a tattoo design generator with live preview and PNG/SVG export, a tattoo design font generator guide, copy-and-paste tattoo fonts, lettering styles and the tattoo lettering alphabet.",
  alternates: { canonical: "/" },
};

const pageCss = `
.home-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.home-hero h1{font-size:42px;line-height:1.15;margin:0 0 12px}
.home-hero p{font-size:18px;color:#4c463a;margin:0}
.home-nav{margin:30px 0 6px;display:grid;gap:14px;grid-template-columns:1fr}
@media(min-width:640px){.home-nav{grid-template-columns:1fr 1fr}}
.home-card{border:1px solid #d9d2c0;border-radius:12px;background:#fffdf6;padding:16px;display:grid;gap:6px;align-content:start}
.home-card h2{font-size:19px;margin:0;line-height:1.3}
.home-card h2 a{color:#1c1a16;text-decoration:none}
.home-card h2 a:hover{text-decoration:underline}
.home-card p{margin:0;font-size:14px;color:#6b6455}
.home-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.home-article p{margin:0 0 14px}
.home-article a{color:#6d4a1f}
.home-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
`;

const TOOLS = [
  {
    href: "/tattoo-design-generator/",
    title: "Tattoo Design Generator",
    blurb:
      "Free tool — type a name, word or date, pick script, Old English, bold or stencil styles, preview it live in real tattoo fonts, then copy the text or export PNG/SVG.",
  },
  {
    href: "/tattoo-design-font-generator/",
    title: "Tattoo Design Font Generator Guide",
    blurb:
      "Guide — how to choose the right tattoo design font for placement, size and readability, with an inline live font preview you can type into.",
  },
  {
    href: "/tattoo-font-generator-copy-and-paste/",
    title: "Tattoo Font Generator (Copy and Paste)",
    blurb: "Stylized tattoo text you can copy and paste into bios, messages and quick drafts.",
  },
  {
    href: "/lettering-styles/",
    title: "Lettering Styles",
    blurb:
      "Script, Old English, classic serif, typewriter, graffiti and more — with examples for every family.",
  },
  {
    href: "/tattoo-lettering-alphabet/",
    title: "Tattoo Lettering Alphabet",
    blurb: "Pick characters A to Z across the classic tattoo lettering styles.",
  },
];

export default function Page() {
  return (
    <main className="home-page">
      <style>{pageCss}</style>

      <header className="home-hero">
        <h1>Tattoo Lettering &amp; Tattoo Design Generators</h1>
        <p>
          Free, browser-based tattoo lettering tools: design a name or phrase in real tattoo fonts,
          learn which typeface fits your placement, and walk into the shop with wording you have
          already seen on paper.
        </p>
      </header>

      <nav className="home-nav" aria-label="Tattoo lettering tools and guides">
        {TOOLS.map((tool) => (
          <section key={tool.href} className="home-card">
            <h2>
              <a href={tool.href}>{tool.title}</a>
            </h2>
            <p>{tool.blurb}</p>
          </section>
        ))}
      </nav>

      <article className="home-article">
        <h2>Start with the tattoo design generator</h2>
        <p>
          The <a href="/tattoo-design-generator/">tattoo design generator</a> renders your exact
          wording live on canvas in the same font library the rest of the site ships. It works as a
          tattoo name generator, a tattoo stencil maker and a tattoo stencil generator in one place:
          copy the text for your artist or export a print-ready PNG or SVG with the font embedded.
        </p>

        <h2>Not sure which typeface fits?</h2>
        <p>
          Read the <a href="/tattoo-design-font-generator/">tattoo design font generator</a> guide
          for a walkthrough on matching fonts to placement, size and skin, then browse the{" "}
          <a href="/lettering-styles/">lettering styles</a> or pick characters from the{" "}
          <a href="/tattoo-lettering-alphabet/">tattoo lettering alphabet</a>. Need plain text you
          can paste anywhere? Use the{" "}
          <a href="/tattoo-font-generator-copy-and-paste/">tattoo font generator (copy and paste)</a>.
        </p>
      </article>

      <footer className="home-footer">
        Part of tattooletter.site — free tattoo lettering tools and references.
      </footer>
    </main>
  );
}
