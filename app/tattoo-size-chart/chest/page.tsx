import {
  hero,
  sections,
  faqHeading,
  faqs,
  outro,
} from "../../../content/pages/tattoo-size-chart-chest/content";

export const metadata = {
  title: "Chest Tattoo Size Chart: How Big Should a Chest Tattoo Be?",
  description:
    "A practical chest tattoo size chart: typical chest tattoo width and height ranges for single words, names, dates and collarbone script, how to measure the sternum and collarbone line, and how to preview your exact wording at true size before booking.",
  alternates: { canonical: "/tattoo-size-chart/chest" },
};

const pageCss = `
.ctsc-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.ctsc-hero h1{font-size:40px;line-height:1.15;margin:0 0 12px}
.ctsc-hero p{font-size:18px;color:#4c463a;margin:0}
.ctsc-cta{display:inline-block;margin-top:18px;padding:14px 22px;border-radius:10px;background:#1c1a16;color:#f7f3e8;font-weight:700;font-size:17px;text-decoration:none}
.ctsc-cta:hover{opacity:.9}
.ctsc-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.ctsc-article h3{font-size:18px;margin:22px 0 6px;line-height:1.3}
.ctsc-article p{margin:0 0 14px}
.ctsc-article ul,.ctsc-article ol{margin:0 0 16px;padding-left:22px}
.ctsc-article li{margin:0 0 8px}
.ctsc-article a{color:#6d4a1f}
.ctsc-table{width:100%;border-collapse:collapse;margin:16px 0 22px;font-size:15px}
.ctsc-table th,.ctsc-table td{border:1px solid #d9d2c0;padding:10px 12px;text-align:left;vertical-align:top}
.ctsc-table th{background:#f4efe2;font-weight:700}
.ctsc-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
.ctsc-footer a{color:#6d4a1f}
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
    <main className="ctsc-page">
      <style>{pageCss}</style>

      <header className="ctsc-hero">
        <h1>{hero.heading}</h1>
        <p>{hero.subheading}</p>
        <a className="ctsc-cta" href={hero.cta.href}>
          {hero.cta.label}
        </a>
      </header>

      <article className="ctsc-article">
        {sections.map((section) => (
          <div key={section.heading}>
            <h2>{section.heading}</h2>
            {section.paragraphs.map((paragraph, index) => (
              <Paragraphs key={index} text={paragraph} />
            ))}
            {section.table ? (
              <table className="ctsc-table">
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

        <h2>{faqHeading}</h2>
        {faqs.map((faq) => (
          <div key={faq.question}>
            <h3>{faq.question}</h3>
            <p>{faq.answer}</p>
          </div>
        ))}

        <h2>{outro.heading}</h2>
        <p>{outro.body}</p>
        <a className="ctsc-cta" href={outro.ctaHref}>
          {outro.ctaLabel}
        </a>

        <h2>Keep exploring tattoo lettering</h2>
        <ul>
          <li>
            Planning smaller wording? The{" "}
            <a href="/tattoo-size-chart/wrist">wrist tattoo size</a> chart
            covers wrap-around bands and inner-wrist width ranges.
          </li>
          <li>
            For arm placements, the{" "}
            <a href="/tattoo-size-chart/arm">arm tattoo size chart</a> lists
            forearm singles, upper-arm widths and full wrap lengths.
          </li>
          <li>
            Print your wording at real dimensions with the{" "}
            <a href="/tattoo-design-generator/">tattoo design generator</a> and
            tape it on before you book.
          </li>
        </ul>
      </article>

      <footer className="ctsc-footer">
        Part of tattooletter.site — free tattoo lettering tools and references. <a href="/">Back to home</a>.
      </footer>
    </main>
  );
}
