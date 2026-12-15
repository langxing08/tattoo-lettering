import TattooDesignGenerator from "../../components/tattoo-design-generator/TattooDesignGenerator";
import {
  hero,
  intro,
  sections,
  checklist,
  letterChart,
  placements,
  embed,
  faqHeading,
  faqs,
  outro,
} from "../../content/pages/morse-code-tattoo-generator/content";

export const metadata = {
  title: "Morse Code Tattoo Generator: Turn Any Word into Dots and Dashes",
  description:
    "A practical guide to morse code tattoos: how the encoding works with letter-by-letter examples, how to use a morse code tattoo generator to translate your word or date, dot-and-dash style and font ideas, custom design inspiration, placement notes, and answers to the questions people actually ask.",
  alternates: { canonical: "/morse-code-tattoo-generator" },
};

const pageCss = `
.mctg-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.mctg-hero h1{font-size:40px;line-height:1.15;margin:0 0 12px}
.mctg-hero p{font-size:18px;color:#4c463a;margin:0}
.mctg-cta{display:inline-block;margin-top:18px;padding:14px 22px;border-radius:10px;background:#1c1a16;color:#f7f3e8;font-weight:700;font-size:17px;text-decoration:none}
.mctg-cta:hover{opacity:.9}
.mctg-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.mctg-article h3{font-size:18px;margin:22px 0 6px;line-height:1.3}
.mctg-article p{margin:0 0 14px}
.mctg-article ul{margin:0 0 16px;padding-left:22px}
.mctg-article li{margin:0 0 8px}
.mctg-article a{color:#6d4a1f}
.mctg-tool{margin:18px 0 8px;scroll-margin-top:24px}
.mctg-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
.mctg-footer a{color:#6d4a1f}
.mctg-chart{width:100%;border-collapse:collapse;margin:0 0 18px}
.mctg-chart td{border:1px solid #d9d2c0;padding:6px 10px;text-align:center;font-size:15px}
.mctg-placements{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px;margin:0 0 16px;padding:0;list-style:none}
.mctg-placements li{border:1px solid #d9d2c0;border-radius:10px;background:#fffdf6;padding:14px 16px}
.mctg-placements strong{display:block;margin-bottom:8px}
.mctg-line{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:2px;font-size:18px;margin:0 0 8px;overflow-wrap:anywhere}
.mctg-placements span{display:block;font-size:14px;color:#6b6455}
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
    <main className="mctg-page">
      <style>{pageCss}</style>

      <header className="mctg-hero">
        <h1>{hero.heading}</h1>
        <p>{hero.subheading}</p>
        <a className="mctg-cta" href={hero.cta.href}>
          {hero.cta.label}
        </a>
      </header>

      <article className="mctg-article">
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

        <h2>{letterChart.heading}</h2>
        <p>{letterChart.intro}</p>
        <table className="mctg-chart" aria-label="Morse code letter chart">
          <tbody>
            {letterChart.letters.map((row, rowIndex) => (
              <tr key={`letter-${rowIndex}`}>
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <table className="mctg-chart" aria-label="Morse code number chart">
          <tbody>
            {letterChart.digits.map((row, rowIndex) => (
              <tr key={`digit-${rowIndex}`}>
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        <h2>{placements.heading}</h2>
        <p>{placements.intro}</p>
        <ul className="mctg-placements">
          {placements.items.map((item) => (
            <li key={item.name}>
              <strong>{item.name}</strong>
              <p className="mctg-line">{item.pattern}</p>
              <span>{item.note}</span>
            </li>
          ))}
        </ul>

        <h2>{embed.heading}</h2>
        <p>{embed.body}</p>
        <div id="morse-preview" className="mctg-tool" aria-label="Tattoo design generator">
          <TattooDesignGenerator />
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
        <a className="mctg-cta" href={outro.ctaHref}>
          {outro.ctaLabel}
        </a>

        <h2>Keep exploring tattoo lettering</h2>
        <ul>
          <li>
            Render your wording in real fonts with the{" "}
            <a href="/tattoo-design-generator/">tattoo design generator</a> and export a
            print-ready file.
          </li>
          <li>
            Planning forearm or upper-arm ink? Check the{" "}
            <a href="/tattoo-size-chart/arm">arm tattoo size chart</a> for exact dimension
            guidance.
          </li>
          <li>
            Love delicate linework? Read the guide to{" "}
            <a href="/fine-line-tattoo-lettering">fine line tattoo lettering</a>.
          </li>
          <li>
            Browse more <a href="/lettering-styles/">lettering styles</a> with examples for
            every family.
          </li>
          <li>
            Pick characters from the <a href="/tattoo-lettering-alphabet/">tattoo lettering alphabet</a>.
          </li>
        </ul>
      </article>

      <footer className="mctg-footer">
        Part of tattooletter.site — free tattoo lettering tools and references. <a href="/">Back to home</a>.
      </footer>
    </main>
  );
}
