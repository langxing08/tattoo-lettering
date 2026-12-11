// Tattoo font generator (copy and paste) — the text-first sibling of the site
// design tools. Change 增长·12-11 adds the "Keep exploring" link module so this
// page passes internal links to the two new pages (/tattoo-design-generator
// and /tattoo-design-font-generator). No analytics or event surface involved.
export const metadata = {
  title: "Tattoo Font Generator Copy and Paste — Free Tattoo Text Fonts",
  description:
    "Copy-and-paste tattoo fonts explained: where styled unicode text works, where it fails, and how to turn a pasted draft into a real ink-ready design with the free tattoo design generator and the tattoo design font generator guide.",
  alternates: { canonical: "/tattoo-font-generator-copy-and-paste" },
};

const pageCss = `
.tfc-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.tfc-hero h1{font-size:40px;line-height:1.15;margin:0 0 12px}
.tfc-hero p{font-size:18px;color:#4c463a;margin:0}
.tfc-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.tfc-article p{margin:0 0 14px}
.tfc-article ol,.tfc-article ul{margin:0 0 16px;padding-left:22px}
.tfc-article li{margin:0 0 8px}
.tfc-article a{color:#6d4a1f}
.tfc-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
.tfc-footer a{color:#6d4a1f}
`;

export default function Page() {
  return (
    <main className="tfc-page">
      <style>{pageCss}</style>

      <header className="tfc-hero">
        <h1>Tattoo Font Generator (Copy and Paste)</h1>
        <p>
          Stylized tattoo text you can copy straight into bios, messages and quick drafts — plus the
          fastest way to turn a pasted draft into a real, ink-ready design.
        </p>
      </header>

      <article className="tfc-article">
        <h2>What copy-and-paste tattoo fonts actually are</h2>
        <p>
          Copy-and-paste tattoo fonts are unicode characters that imitate lettering styles: flowing
          script lookalikes, gothic blackletter lookalikes, small caps and typewriter styles. Because
          they are ordinary text, they paste into phone notes, Instagram bios and direct messages —
          handy for sketching wording ideas and sharing them before anything is committed to skin.
        </p>

        <h2>Where styled text stops working</h2>
        <p>
          Unicode lettering is a costume. It depends on whichever fonts a device happens to have,
          breaks or boxes into missing-glyph squares in some apps, and it can never be exported as a
          real design file. A tattoo needs true letterforms — exact curves, weight and spacing your
          artist can trace. That is where the site design tools take over: they render the same
          wording in genuine tattoo fonts and give you a file you can print.
        </p>

        <h2>Turn a pasted draft into an ink-ready design</h2>
        <ol>
          <li>Finalize the exact wording — name, date or short phrase — in your notes app.</li>
          <li>
            Paste it into the <a href="/tattoo-design-generator/">tattoo design generator</a> and
            pick a style preset: script, Old English, bold street, classic serif, typewriter,
            graffiti or handwritten.
          </li>
          <li>
            Adjust ink color, background and letter size until the composition reads clearly, then
            copy the text or download a PNG or SVG with the font embedded.
          </li>
        </ol>

        <h2>Choosing the style before you paste anything</h2>
        <p>
          Style choice matters more than the exact characters. The{" "}
          <a href="/tattoo-design-font-generator/">tattoo design font generator</a> guide walks
          through matching typefaces to placement, size and readability; the{" "}
          <a href="/lettering-styles/">lettering styles</a> overview compares the major families;
          and the <a href="/tattoo-lettering-alphabet/">tattoo lettering alphabet</a> shows how
          individual letters behave in each style.
        </p>

        <h2>Keep exploring tattoo lettering</h2>
        <ul>
          <li>
            Open the <a href="/tattoo-design-generator/">tattoo design generator</a> to render your
            exact wording and export a print-ready file.
          </li>
          <li>
            Read the <a href="/tattoo-design-font-generator/">tattoo design font generator</a> guide
            before you choose a typeface for your placement.
          </li>
          <li>
            Browse more <a href="/lettering-styles/">lettering styles</a> with examples for every
            family.
          </li>
          <li>
            Pick characters from the <a href="/tattoo-lettering-alphabet/">tattoo lettering alphabet</a>.
          </li>
        </ul>
      </article>

      <footer className="tfc-footer">
        Part of tattooletter.site — free tattoo lettering tools and references. <a href="/">Back to home</a>.
      </footer>
    </main>
  );
}
