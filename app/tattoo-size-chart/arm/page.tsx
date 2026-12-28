import {
  hero,
  intro,
  sections,
  printPreview,
  faqHeadingPlaceholder,
  faqs,
  outro,
} from "../../../content/pages/tattoo-size-chart-arm/content";

export const metadata = {
  title: "Arm Tattoo Size Chart: Forearm and Upper Arm Lettering Sizes",
  description:
    "A practical arm tattoo size chart: forearm tattoo size for single words and full wraps, upper arm tattoo size and curvature effects, how to measure along your arm, and how to print a true-size preview before booking.",
  alternates: { canonical: "/tattoo-size-chart/arm" },
};

const pageCss = `
.atsc-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.atsc-hero h1{font-size:40px;line-height:1.15;margin:0 0 12px}
.atsc-hero p{font-size:18px;color:#4c463a;margin:0}
.atsc-cta{display:inline-block;margin-top:18px;padding:14px 22px;border-radius:10px;background:#1c1a16;color:#f7f3e8;font-weight:700;font-size:17px;text-decoration:none}
.atsc-cta:hover{opacity:.9}
.atsc-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.atsc-article h3{font-size:18px;margin:22px 0 6px;line-height:1.3}
.atsc-article p{margin:0 0 14px}
.atsc-article ul,.atsc-article ol{margin:0 0 16px;padding-left:22px}
.atsc-article li{margin:0 0 8px}
.atsc-article a{color:#6d4a1f}
.atsc-table{width:100%;border-collapse:collapse;margin:16px 0 22px;font-size:15px}
.atsc-table th,.atsc-table td{border:1px solid #d9d2c0;padding:10px 12px;text-align:left;vertical-align:top}
.atsc-table th{background:#f4efe2;font-weight:700}
.atsc-preview{margin:28px 0;padding:22px;border:1px solid #d9d2c0;border-radius:12px;background:#faf7ee}
.atsc-preview h2{margin-top:0}
.atsc-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
.atsc-footer a{color:#6d4a1f}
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
    <main className="atsc-page">
      <style>{pageCss}</style>

      <header className="atsc-hero">
        <h1>{hero.heading}</h1>
        <p>{hero.subheading}</p>
        <a className="atsc-cta" href={hero.cta.href}>
          {hero.cta.label}
        </a>
      </header>

      <article className="atsc-article">
        <h2>{intro.heading}</h2>
        <Paragraphs text={intro.paragraphs[0]} />

        {sections.map((section) => (
          <div key={section.heading}>
            <h2>{section.heading}</h2>
            {section.paragraphs.map((paragraph, index) => (
              <Paragraphs key={index} text={paragraph} />
            ))}
            {section.table ? (
              <table className="atsc-table">
                <thead>
                  <tr>
                    {section.table.columns.map((column) => (
                      <th key={column}>{column}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {section.table.rows.map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {row.map((cell, cellIndex) => (
                        <td key={cellIndex}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : null}
            {section.cta ? (
              <p>
                {section.cta.text}{" "}
                <a href={section.cta.href}>{section.cta.label}</a>.
              </p>
            ) : null}
          </div>
        ))}

        <div className="atsc-preview" id="true-size-preview">
          <h2>{printPreview.heading}</h2>
          <ol>
            {printPreview.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p>{printPreview.note}</p>
          <a className="atsc-cta" href={printPreview.cta.href}>
            {printPreview.cta.label}
          </a>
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
        <a className="atsc-cta" href={outro.ctaHref}>
          {outro.ctaLabel}
        </a>

        <h2>Keep exploring tattoo lettering</h2>
        <ul>
          <li>
            Print your wording at real dimensions with the{" "}
            <a href="/tattoo-design-generator/">tattoo design generator</a> and tape it on before
            you book.
          </li>
          <li>Browse more <a href="/lettering-styles/">tattoo lettering styles</a> with examples for every family.</li>
          <li>
            Planning delicate script? The{" "}
            <a href="/fine-line-tattoo-lettering">fine line tattoo lettering</a>{" "}
            guide shows which hairline wording survives at real arm sizes.
          </li>
          <li>
            Prefer bold statement caps? The{" "}
            <a href="/old-english-tattoo-lettering">old english tattoo lettering</a>{" "}
            guide covers blackletter sizing on flat arm placements.
          </li>
          <li>Pick characters from the <a href="/tattoo-lettering-alphabet/">tattoo lettering alphabet</a>.</li>
          <li>Need plain-text fonts too? Try the <a href="/tattoo-font-generator-copy-and-paste/">tattoo font generator (copy and paste)</a>.</li>
          <li>
            Drafting wording first? The{" "}
            <a href="/tattoo-text-generator">tattoo text generator</a> renders
            names, dates and phrases in real tattoo fonts before you size them.
          </li>
          <li>
            Going narrower? Check the <a href="/tattoo-size-chart/wrist">wrist tattoo size</a> chart for wrap-around wrist widths.
          </li>
        </ul>
      </article>

      <footer className="atsc-footer">
        Part of tattooletter.site — free tattoo lettering tools and references. <a href="/">Back to home</a>.
      </footer>
    </main>
  );
}
