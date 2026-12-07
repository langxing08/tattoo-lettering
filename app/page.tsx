import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: { absolute: "Tattoo Lettering Generator – Free Tattoo Font Styles" },
  description:
    "Type your text and preview free tattoo lettering styles — gothic, old english, and more. Copy your favorite tattoo font and share it with your artist.",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
};

const styleTools = [
  {
    href: "/gothic-font-generator/",
    label: "Gothic Font Generator",
    note:
      "Blackletter tattoo lettering — Textura, Fraktur, and modern gothic display faces.",
  },
  {
    href: "/old-english-font-generator/",
    label: "Old English Font Generator",
    note: "Classic old english lettering for names, dates, and signature pieces.",
  },
];

export default function HomePage() {
  return (
    <article>
      <h1>Tattoo Lettering Generator</h1>
      <p className="lead">
        Type your text once, preview it across every tattoo font style on this
        site, and copy the lettering you love. Start with the{" "}
        <Link href="/gothic-font-generator/">Gothic Font Generator</Link> below
        or pick another style — every tool runs in your browser and is free to
        use.
      </p>
      <h2>Font Styles</h2>
      <ul className="style-links">
        {styleTools.map((tool) => (
          <li className="style-card" key={tool.href}>
            <Link href={tool.href}>{tool.label}</Link>
            <span>{tool.note}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
