import type { Metadata } from "next";
import Link from "next/link";
import FontGenerator from "../../components/font-generator";

export const metadata: Metadata = {
  title: "Gothic Font Generator – Free Blackletter Tattoo Lettering",
  description:
    "Generate gothic font tattoo lettering free. Type your text, pick a blackletter style, copy the result, and explore more tattoo font styles.",
  alternates: { canonical: "/gothic-font-generator/" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Gothic Font Generator – Free Blackletter Tattoo Lettering",
    description:
      "Generate gothic font tattoo lettering free. Type your text, pick a blackletter style, copy the result, and explore more tattoo font styles.",
    url: "/gothic-font-generator/",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Gothic Font Generator – Free Blackletter Tattoo Lettering",
    description:
      "Generate gothic font tattoo lettering free. Type your text, pick a blackletter style, copy the result, and explore more tattoo font styles.",
  },
};

const pageCss = `
  @font-face { font-family: "UnifrakturCook"; src: url("/fonts/UnifrakturCook-700-normal.woff2") format("woff2"); font-weight: 700; font-style: normal; font-display: swap; }
  @font-face { font-family: "UnifrakturMaguntia"; src: url("/fonts/UnifrakturMaguntia-400-normal.woff2") format("woff2"); font-weight: 400; font-style: normal; font-display: swap; }
  @font-face { font-family: "Pirata One"; src: url("/fonts/PirataOne-400-normal.woff2") format("woff2"); font-weight: 400; font-style: normal; font-display: swap; }
  @font-face { font-family: "MedievalSharp"; src: url("/fonts/MedievalSharp-400-normal.woff2") format("woff2"); font-weight: 400; font-style: normal; font-display: swap; }
  @font-face { font-family: "Grenze Gotisch"; src: url("/fonts/GrenzeGotisch-800-normal.woff2") format("woff2"); font-weight: 800; font-style: normal; font-display: swap; }
`;

const gothicStyles = [
  {
    id: "textura",
    name: "UnifrakturCook · Textura",
    family: "'UnifrakturCook', serif",
    weight: 700,
    note: "Dense, formal blackletter",
  },
  {
    id: "fraktur",
    name: "UnifrakturMaguntia · Fraktur",
    family: "'UnifrakturMaguntia', serif",
    weight: 400,
    note: "Softer curves, easier to read",
  },
  {
    id: "pirata",
    name: "Pirata One",
    family: "'Pirata One', serif",
    weight: 400,
    note: "Playful blackletter for short words",
  },
  {
    id: "medieval",
    name: "MedievalSharp",
    family: "'MedievalSharp', serif",
    weight: 400,
    note: "Hand-cut medieval strokes",
  },
  {
    id: "grenze",
    name: "Grenze Gotisch",
    family: "'Grenze Gotisch', serif",
    weight: 800,
    note: "Heavy gothic display lettering",
  },
];

const exploreLinks = [
  {
    href: "/",
    label: "Tattoo Lettering Generator",
    note: "Back to the main tattoo lettering tool",
  },
  {
    href: "/old-english-font-generator/",
    label: "Old English Font Generator",
    note: "Classic old english tattoo lettering",
  },
];

export default function GothicFontGeneratorPage() {
  return (
    <article>
      <style dangerouslySetInnerHTML={{ __html: pageCss }} />

      <h1>Gothic Font Generator</h1>
      <p className="lead">
        This gothic font generator is part of the free{" "}
        <Link href="/">Tattoo Lettering Generator</Link> toolkit. Type any name,
        word, or date, press Generate Gothic Fonts, and the page renders your
        lettering in five gothic font styles — from dense Textura to flowing
        Fraktur — entirely in your browser. Tap a style to preview it at tattoo
        size, copy the result with one click, then explore more tattoo font
        styles below.
      </p>

      <FontGenerator
        label="Your text"
        buttonLabel="Generate Gothic Fonts"
        hint="Tap a style to preview, then copy your favorite."
        toast="Copied! Explore more tattoo font styles below."
        styles={gothicStyles}
      />

      <h2>How to Use the Gothic Font Generator</h2>
      <p>
        The gothic font generator follows the same three-step flow as every
        tattoo lettering tool on this site:
      </p>
      <ol>
        <li>Type your text — a name, a single word, or a date you want inked.</li>
        <li>
          Press <strong>Generate Gothic Fonts</strong> to render your lettering
          in every blackletter style shown above.
        </li>
        <li>
          Tap <strong>Copy</strong> on your favorite style, save it, and explore
          the tattoo font styles linked at the bottom of the page.
        </li>
      </ol>

      <h2>Popular Gothic Font Styles</h2>
      <p>
        Blackletter grew out of medieval handwriting, and nearly every gothic
        tattoo font traces back to one of three families. <strong>Textura</strong>
        {" "}
        is the densest style, built from upright strokes and diamond-shaped feet
        — it reads as the classic look people picture when they say gothic, and
        it suits bold chest or shoulder lettering. <strong>Fraktur</strong>
        {" "}
        softens those angles with curved bowls, which keeps it readable at
        smaller forearm sizes. <strong>Old English</strong> tattoo lettering is
        really Textura with a tattoo-shop pedigree: thick verticals, hairline
        connectors, and ornate capitals that shine on longer phrases. Pirata One
        and Grenze Gotisch are modern display takes on the same DNA — fun for
        single words, signatures, and logo-style marks.
      </p>

      <h2>Gothic Tattoo Ideas and Placement</h2>
      <p>
        Gothic lettering rewards commitment: the dense strokes look best at a
        generous size, on skin that stays flat. Because blackletter trades
        letter-spacing for texture, tiny text tends to blur within a few years —
        keep letters at least a couple of centimeters tall and give each word
        room to breathe.
      </p>
      <ul>
        <li>
          <strong>Forearm</strong> — the classic home for a gothic tattoo font;
          horizontal Textura bands wrap evenly around the muscle.
        </li>
        <li>
          <strong>Collarbone</strong> — short names or dates in Fraktur follow
          the natural line of the clavicle.
        </li>
        <li>
          <strong>Chest or upper back</strong> — larger pieces where ornate
          gothic capitals can spread out.
        </li>
        <li>
          <strong>Ribs and side</strong> — flowing Fraktur handles the curve
          better than boxy Textura.
        </li>
        <li>
          <strong>Hands and fingers</strong> — skip dense gothic lettering here;
          thin strokes blur fastest on high-movement skin.
        </li>
      </ul>

      <h2>FAQ</h2>
      <h3>Is this gothic font generator free?</h3>
      <p>
        Yes. The generator runs entirely in your browser — no signup, no
        watermark, and no limit on how many times you generate or copy your
        gothic lettering.
      </p>
      <h3>Can I copy the generated gothic font?</h3>
      <p>
        Yes. Every style has a Copy button that puts your text on the clipboard.
        The blackletter look is applied by the font itself, so paste the text
        into a note and send your artist the style name shown next to the
        preview.
      </p>
      <h3>Which gothic styles work best for tattoos?</h3>
      <p>
        Textura styles like UnifrakturCook hold up best on bold chest and
        shoulder pieces, Fraktur stays readable at smaller forearm sizes, and
        display faces such as Pirata One work best for single words. Whatever
        you choose, keep the letters large enough to survive healing.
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
