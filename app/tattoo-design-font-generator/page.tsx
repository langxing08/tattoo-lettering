import TattooDesignFontPreview from "../../components/tattoo-font-preview/TattooDesignFontPreview";
import {
  hero,
  intro,
  sections,
  checklist,
  embedPlaceholder,
  faqHeading,
  faqs,
  outro,
} from "../../content/pages/tattoo-design-font-generator/content";

export const metadata = {
  title: "Tattoo Design Font Generator: How to Choose the Right Font for Your Tattoo",
  description:
    "A practical guide to choosing tattoo design fonts: style categories, readability, size and spacing, placement fit, common mistakes, and a pre-appointment checklist — plus a free tattoo design font generator to preview your exact wording.",
  alternates: { canonical: "/tattoo-design-font-generator" },
};

const pageCss = `
.tdfg-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.tdfg-hero h1{font-size:40px;line-height:1.15;margin:0 0 12px}
.tdfg-hero p{font-size:18px;color:#4c463a;margin:0}
.tdfg-cta{display:inline-block;margin-top:18px;padding:14px 22px;border-radius:10px;background:#1c1a16;color:#f7f3e8;font-weight:700;font-size:17px;text-decoration:none}
.tdfg-cta:hover{opacity:.9}
.tdfg-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.tdfg-article h3{font-size:18px;margin:22px 0 6px;line-height:1.3}
.tdfg-article p{margin:0 0 14px}
.tdfg-article ul{margin:0 0 16px;padding-left:22px}
.tdfg-article li{margin:0 0 8px}
.tdfg-article a{color:#6d4a1f}
.tdfg-embed{margin:20px 0 8px}
.tdfg-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
.tdfg-footer a{color:#6d4a1f}
`;

// Stored guide paragraphs may contain blank-line separated blocks; render each
// block as its own <p> so the guide keeps its intended paragraph breaks.
function Paragraphs({ text }: { text: string }) {
  const blocks = text
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter((block) => block.length > 0);
  return (
    <>
      {blocks.map((block, index) => (
        <p key={index}>{block}</p>
      ))}
    </>
  );
}

export default function Page() {
  return (
    <main className="tdfg-page">
      <style>{pageCss}</style>

      <header className="tdfg-hero">
        <h1>{hero.heading}</h1>
        <p>{hero.subheading}</p>
        <a className="tdfg-cta" href={hero.cta.href}>
          {hero.cta.label}
        </a>
      </header>

      <article className="tdfg-article">
        <h2>{intro.heading}</h2>
        {intro.paragraphs.map((paragraph, index) => (
          <Paragraphs key={index} text={paragraph} />
        ))}

        {sections.map((section) => (
          <div key={section.heading}>
            <h2>{section.heading}</h2>
            {section.paragraphs.map((paragraph, index) => (
              <Paragraphs key={index} text={paragraph} />
            ))}
          </div>
        ))}

        <h2>{checklist.heading}</h2>
        <ul>
          {checklist.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <h2>{embedPlaceholder.heading}</h2>
        <p>
          Type any name, word or date below and the sample board re-renders it in real fonts from
          the site library — the same library the full generator uses. Use it to shortlist a style
          direction, then take your wording to the tool for ink, background and export controls.
        </p>
        <div className="tdfg-embed" id="font-preview">
          <TattooDesignFontPreview />
        </div>

        <h2>{faqHeading}</h2>
        {faqs.map((faq) => (
          <div key={faq.question}>
            <h3>{faq.question}</h3>
            <p>{faq.answer}</p>
          </div>
        ))}

        <h2>{outro.heading}</h2>
        <p>{outro.body}</p>
        <a className="tdfg-cta" href={outro.ctaHref}>
          {outro.ctaLabel}
        </a>

        <h2>Keep exploring tattoo lettering</h2>
        <ul>
          <li>
            Open the <a href="/tattoo-design-generator/">tattoo design generator</a> to render your
            exact wording and export a print-ready file.
          </li>
          <li>
            Lettering a name? The{" "}
            <a href="/name-tattoo-fonts-generator/">name tattoo fonts generator</a> previews your
            name in dedicated name-tattoo fonts so you can shortlist a style first.
          </li>
          <li>Browse more <a href="/lettering-styles/">lettering styles</a> with examples for every family.</li>
          <li>Want dense gothic caps for a name or motto? The <a href="/old-english-tattoo-lettering">old english tattoo lettering</a> guide shows which blackletter cuts stay readable at tattoo size.</li>
          <li>Pick characters from the <a href="/tattoo-lettering-alphabet/">tattoo lettering alphabet</a>.</li>
          <li>Need plain-text fonts too? Try the <a href="/tattoo-font-generator-copy-and-paste/">tattoo font generator (copy and paste)</a>.</li>
          <li>
            Budgeting the appointment? The <a href="/tattoo-price-calculator">tattoo price calculator</a> estimates what your finished lettering will cost at the shop.
          </li>
          <li>
            Comparing tools? See the <a href="/alternatives/tat-ink-ai">TattooLetter Generator vs tat.ink</a> and <a href="/alternatives/blackink-ai">TattooLetter.site vs BlackInk AI</a> comparisons.
          </li>
        </ul>
      </article>

      <footer className="tdfg-footer">
        Part of tattooletter.site — free tattoo lettering tools and references. <a href="/">Back to home</a>.
      </footer>
    </main>
  );
}
