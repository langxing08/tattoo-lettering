import type { Metadata } from "next";
import Link from "next/link";
import FontGenerator from "../../components/font-generator";

export const metadata: Metadata = {
  title: "Old English Font Generator – Free Tattoo Lettering",
  description:
    "Turn your text into old english tattoo lettering free. Preview classic blackletter styles, copy your favorite, and explore more tattoo fonts.",
  alternates: { canonical: "/old-english-font-generator/" },
  robots: { index: true, follow: true },
};

const pageCss = `
  @font-face { font-family: "UnifrakturCook"; src: url("/fonts/UnifrakturCook-700-normal.woff2") format("woff2"); font-weight: 700; font-style: normal; font-display: swap; }
  @font-face { font-family: "UnifrakturMaguntia"; src: url("/fonts/UnifrakturMaguntia-400-normal.woff2") format("woff2"); font-weight: 400; font-style: normal; font-display: swap; }
  @font-face { font-family: "Pirata One"; src: url("/fonts/PirataOne-400-normal.woff2") format("woff2"); font-weight: 400; font-style: normal; font-display: swap; }
  @font-face { font-family: "MedievalSharp"; src: url("/fonts/MedievalSharp-400-normal.woff2") format("woff2"); font-weight: 400; font-style: normal; font-display: swap; }
`;

const oldEnglishStyles = [
  {
    id: "oe-textura",
    name: "UnifrakturCook · Old English",
    family: "'UnifrakturCook', serif",
    weight: 700,
    note: "Bold textura lettering",
  },
  {
    id: "oe-fraktur",
    name: "UnifrakturMaguntia",
    family: "'UnifrakturMaguntia', serif",
    weight: 400,
    note: "Softer fraktur variant",
  },
  {
    id: "oe-pirata",
    name: "Pirata One",
    family: "'Pirata One', serif",
    weight: 400,
    note: "Blackletter display",
  },
  {
    id: "oe-medieval",
    name: "MedievalSharp",
    family: "'MedievalSharp', serif",
    weight: 400,
    note: "Hand-carved strokes",
  },
];

const exploreLinks = [
  {
    href: "/",
    label: "Tattoo Lettering Generator",
    note: "Back to the main tattoo lettering tool",
  },
  {
    href: "/gothic-font-generator/",
    label: "Gothic Font Generator",
    note: "Blackletter tattoo lettering in five styles",
  },
];

export default function OldEnglishFontGeneratorPage() {
  return (
    <article>
      <style dangerouslySetInnerHTML={{ __html: pageCss }} />

      <h1>Old English Font Generator</h1>
      <p className="lead">
        This old english font generator renders your text in classic blackletter
        tattoo styles. Type a name, word, or date, generate the previews, and
        copy the lettering you like best — the same free flow as every{" "}
        <Link href="/">Tattoo Lettering Generator</Link> tool on this site.
      </p>

      <FontGenerator
        label="Your text"
        buttonLabel="Generate Old English Fonts"
        hint="Tap a style to preview, then copy your favorite."
        toast="Copied! Explore more tattoo font styles below."
        styles={oldEnglishStyles}
      />

      <h2>How to Use the Old English Font Generator</h2>
      <ol>
        <li>Type your text in the field above.</li>
        <li>
          Press <strong>Generate Old English Fonts</strong> to see it in every
          style.
        </li>
        <li>
          Tap <strong>Copy</strong> on your favorite, then explore more font
          styles below.
        </li>
      </ol>

      <h2>Popular Old English Tattoo Styles</h2>
      <p>
        Old english lettering is the tattoo-shop name for dense blackletter:
        thick vertical strokes, hairline connectors, and ornate capitals.
        UnifrakturCook delivers the boldest take and suits chest and shoulder
        pieces; UnifrakturMaguntia adds softer curves that stay readable on a
        forearm. Pirata One and MedievalSharp are lighter display options for
        single words, dates, and signature flourishes.
      </p>

      <h2>FAQ</h2>
      <h3>Is the old english font generator free to use?</h3>
      <p>Yes — it runs in your browser with no signup and unlimited generations.</p>
      <h3>Can I copy the old english lettering?</h3>
      <p>
        Yes. Tap Copy under any preview and the text lands on your clipboard,
        ready to share with your tattoo artist alongside the style name.
      </p>

      <section aria-labelledby="explore-more-font-styles">
        <h2 id="explore-more-font-styles">Explore More Font Styles</h2>
        <ul className="style-links">
          {exploreLinks.map((link) => (
            <li className="style-card" key={link.href}>
              <Link href={link.href}>{link.label}</Link>
              <span>{link.note}</span>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
