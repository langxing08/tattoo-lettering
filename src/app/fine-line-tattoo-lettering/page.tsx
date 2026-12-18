import type { Metadata } from "next";
import type { CSSProperties } from "react";
import SiteFooter from "../../components/SiteFooter";
import FavoritesEntry from "../../components/FavoritesEntry";

export const metadata: Metadata = {
  title: "Fine Line Tattoo Lettering: Thin Script Fonts, Sizing & Artist Prep",
  description:
    "A practical guide to fine line tattoo lettering: how single-needle thin script works, what text and fonts hold up over time, how to size it for the placement, and how to hand a clean file to your artist.",
  alternates: { canonical: "/fine-line-tattoo-lettering/" },
};

const faqs = [
  {
    question: "What is fine line tattoo lettering?",
    answer:
      "Fine line lettering is script or text tattooed with a single very thin needle, producing delicate hairline strokes instead of the heavy shading of traditional styles. It reads as light and understated, which is why it is popular for small names, dates and single words on the wrist, collarbone and ribs.",
  },
  {
    question: "How small can fine line lettering be?",
    answer:
      "Single-needle work can go smaller than most styles, but below roughly half an inch of height even hairline strokes start to blur together as ink spreads under the skin over the years. Keep letters at least a few millimeters tall and preview the exact wording at real size before you commit.",
  },
  {
    question: "Does fine line lettering fade or blur faster?",
    answer:
      "Thin strokes age less forgivingly than bold ones: as skin ages and ink migrates, hairlines can widen and merge. Choosing slightly heavier stroke weights within the fine line family, avoiding extremely small sizes, and protecting the tattoo from sun all help it stay crisp longer.",
  },
  {
    question: "How do I get a fine line design to my artist?",
    answer:
      "Generate your exact text in a thin script font, export a high-resolution file on a plain background, and show it at the actual dimensions you want on skin. Confirm spelling and lettercase together, then let the artist adapt stroke weights for the placement.",
  },
];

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

export default function FineLineTattooLetteringPage() {
  return (
    <>
      <main style={containerStyle}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
        <header>
          <h1 style={h1Style}>Fine Line Tattoo Lettering Generator</h1>
          <p style={leadStyle}>
            Design fine line tattoo lettering in delicate single-needle style
            scripts, preview it at the exact size you plan to get, and export a
            clean file for your artist — free, no sign-up.
          </p>
          <p>
            <a href="/" style={ctaLinkStyle}>
              Try the free generator
            </a>
          </p>
          <p style={updatedStyle}>Last updated: December 16, 2026</p>
        </header>

        <FavoritesEntry />

        <section>
          <h2 style={h2Style}>What Is Fine Line Tattoo Lettering?</h2>
          <p style={pStyle}>
            Fine line lettering is text tattooed with a single thin needle, so
            the strokes stay hairline-delicate instead of building up the dense
            black of traditional script. The result reads as quiet and elegant —
            which is exactly why it has become the default choice for small
            names, dates, coordinates and single statement words.
          </p>
          <p style={pStyle}>
            That delicacy has a trade-off: thin strokes have less margin for
            error in both sizing and aftercare. A design that looks crisp on a
            screen can soften noticeably under the skin within a few years if
            the letters are too small or the strokes too fragile, so it pays to
            check the wording at real size before your appointment. For the
            opposite weight class, an{" "}
            <a href="/old-english-tattoo-lettering">old english lettering tattoo</a>{" "}
            sets the same wording in dense blackletter strokes that stay crisp
            where fine hairlines blur. For a style with more swing, the{" "}
            <a href="/chicano-tattoo-lettering">chicano tattoo lettering</a> guide
            traces the West-coast script traditions that fine line work often
            borrows from. For ornate nib-style flourishes, the{" "}
            <a href="/calligraphy-tattoo-lettering">calligraphy tattoo lettering</a>{" "}
            guide pairs swash-heavy scripts with placement advice, while the{" "}
            <a href="/cursive-tattoo-lettering">cursive tattoo lettering</a> guide
            compares connected script cuts that keep name tattoos legible at
            real placement sizes.
          </p>
        </section>

        <section>
          <h2 style={h2Style}>Choosing Text That Suits Fine Line Work</h2>
          <p style={pStyle}>
            Short is best. A single name, one word, a date or a motto of a few
            words keeps every letterform legible; long sentences in hairline
            script tend to collapse into a faint gray blur. Scripts with slightly
            weighted downstrokes — rather than perfectly uniform hairlines — age
            better, because they give the ink some room to spread before details
            merge.
          </p>
          <p style={pStyle}>
            Render your exact string, lettercase and punctuation included, in
            the generator before you settle on a font. Fine line lettering is
            unusually sensitive to letter spacing: tight tracking that looks
            stylish large can make adjacent letters touch once the ink settles.
          </p>
        </section>

        <section>
          <h2 style={h2Style}>Choosing Size and Placement</h2>
          <p style={pStyle}>
            Wrist, collarbone, ribs and forearm are the classic placements for
            fine line lettering, and each has a different comfortable width and
            height for a line of text. Before booking, measure the space and
            check your wording at real dimensions — a{" "}
            <a href="/tattoo-size-chart/wrist">wrist tattoo size chart</a> is
            an easy way to translate your preview into the actual millimeters
            you will wear, so the design is neither cramped nor lost on the
            skin. For forearm and upper-arm wording, the{" "}
            <a href="/tattoo-size-chart/arm">fine line arm tattoo lettering</a>{" "}
            size chart gives the width and height ranges for words, phrases and
            wraps on the arm.
          </p>
          <p style={pStyle}>
            As a working rule, keep fine line letters at least half an inch
            (roughly 12–13 mm) tall; smaller than that, even single-needle work
            blurs within a few years. If you want the text smaller, switch to a
            slightly bolder script cut rather than shrinking hairline letters.
          </p>
        </section>

        <section>
          <h2 style={h2Style}>Preparing the Design for Your Artist</h2>
          <p style={pStyle}>
            Export a high-resolution PNG of the exact lettering on a plain
            background, and show it at the size you actually want — not scaled
            up on a phone screen. Read the spelling and lettercase back to your
            artist character by character, then let them adapt stroke weights
            and spacing for your skin and placement. Your file is the reference;
            their stencil is the authority.
          </p>
        </section>

        <section>
          <h2 style={h2Style}>Fine Line Lettering FAQ</h2>
          {faqs.map((item) => (
            <div key={item.question}>
              <h3 style={h3Style}>{item.question}</h3>
              <p style={pStyle}>{item.answer}</p>
            </div>
          ))}
        </section>

        <section>
          <h2 style={h2Style}>Design Your Fine Line Lettering</h2>
          <p style={pStyle}>
            Pick a delicate script, type your exact wording, and preview it at
            the size you plan to get — then export a clean file and take it
            straight to your artist.{" "}
            <a href="/">Open the lettering generator</a>.
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
