import type { Metadata } from "next";
import type { CSSProperties } from "react";
import SiteFooter from "../../components/SiteFooter";
import FavoritesEntry from "../../components/FavoritesEntry";
import {
  artistPrep,
  faqHeading,
  faqs,
  fontGuide,
  hero,
  lastModified,
  meta,
  outro,
  usageExamples,
  whatIs,
  type ContentSection,
} from "../../../content/pages/old-english-tattoo-lettering/content";

export const metadata: Metadata = {
  title: meta.title,
  description: meta.description,
  alternates: { canonical: "/old-english-tattoo-lettering/" },
};

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function formatUpdated(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return `${MONTHS[month - 1]} ${day}, ${year}`;
}

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
};

const containerStyle: CSSProperties = {
  margin: "0 auto",
  maxWidth: "46rem",
  padding: "2.5rem 1.5rem 0",
};
const h1Style: CSSProperties = {
  fontSize: "2rem",
  lineHeight: 1.2,
  margin: "0 0 0.75rem",
};
const leadStyle: CSSProperties = {
  fontSize: "1.05rem",
  color: "#444",
  lineHeight: 1.6,
  margin: "0 0 1rem",
};
const ctaLinkStyle: CSSProperties = {
  display: "inline-block",
  padding: "0.6rem 1.2rem",
  background: "#111",
  color: "#fff",
  borderRadius: "6px",
  textDecoration: "none",
};
const updatedStyle: CSSProperties = {
  fontSize: "0.8rem",
  color: "#777",
  margin: "0 0 2rem",
};
const h2Style: CSSProperties = {
  fontSize: "1.4rem",
  lineHeight: 1.3,
  margin: "2.5rem 0 0.75rem",
};
const h3Style: CSSProperties = {
  fontSize: "1.05rem",
  margin: "1.5rem 0 0.5rem",
};
const pStyle: CSSProperties = {
  color: "#333",
  lineHeight: 1.7,
  margin: "0 0 0.75rem",
};

function Subsections({ items }: { items: ContentSection[] }) {
  return (
    <>
      {items.map((item) => (
        <section key={item.heading}>
          <h3 style={h3Style}>{item.heading}</h3>
          <p style={pStyle}>{item.body}</p>
        </section>
      ))}
    </>
  );
}

export default function OldEnglishTattooLetteringPage() {
  return (
    <>
      <main style={containerStyle}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
        <header>
          <h1 style={h1Style}>{hero.heading}</h1>
          <p style={leadStyle}>{hero.subheading}</p>
          <p>
            <a href={hero.cta.href} style={ctaLinkStyle}>
              {hero.cta.label}
            </a>
          </p>
          <p style={updatedStyle}>Last updated: {formatUpdated(lastModified)}</p>
        </header>

        <FavoritesEntry />

        <section>
          <h2 style={h2Style}>{whatIs.heading}</h2>
          {whatIs.paragraphs.map((paragraph, index) => (
            <p key={index} style={pStyle}>
              {paragraph}
            </p>
          ))}
          <p style={pStyle}>
            Sizing matters just as much as style here: blackletter needs more
            width than most lettering families, and the{" "}
            <a href="/tattoo-size-chart/arm">old english arm tattoo lettering</a>{" "}
            size chart gives the forearm and upper-arm ranges to check before
            you commit to a size. When the wording itself is settled, the{" "}
            <a href="/tattoo-font-generator-copy-and-paste/">tattoo font generator</a>{" "}
            renders your name or phrase as copy-and-paste text you can share
            anywhere, so you can live with the line before you book the
            appointment.
          </p>
        </section>

        <section>
          <h2 style={h2Style}>{usageExamples.heading}</h2>
          <Subsections items={usageExamples.items} />
        </section>

        <section>
          <h2 style={h2Style}>{fontGuide.heading}</h2>
          <Subsections items={fontGuide.items} />
        </section>

        <section>
          <h2 style={h2Style}>{artistPrep.heading}</h2>
          <Subsections items={artistPrep.items} />
        </section>

        <section>
          <h2 style={h2Style}>{faqHeading}</h2>
          {faqs.map((item) => (
            <div key={item.question}>
              <h3 style={h3Style}>{item.question}</h3>
              <p style={pStyle}>{item.answer}</p>
            </div>
          ))}
        </section>

        <section>
          <h2 style={h2Style}>{outro.heading}</h2>
          <p style={pStyle}>
            {outro.body} <a href={outro.ctaHref}>{outro.ctaLabel}</a>.
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
