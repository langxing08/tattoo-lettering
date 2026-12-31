// /alternatives/inkstudio-ai — competitor comparison page (change
// 竞品·inkstudio, task_6c9c5908cbf8415cb78f). Server-renders the structured
// inkstudio.ai vs TattooLetter Generator comparison from
// content/pages/alternatives-inkstudio-ai/content.ts: hero, side-by-side
// comparison table, deep-dive sections, FAQ and internal links. The related
// links block renders the content's internalLinks (generator homepage plus
// the companion tat.ink and BlackInk comparisons) and adds the font generator
// guide and the tattoo price calculator so the required cross-link set stays
// complete. Static output — no client fetch, no analytics surface touched.
import {
  meta,
  hero,
  intro,
  comparisonHeading,
  comparisonTable,
  sections,
  faqHeading,
  faqs,
  internalLinks,
  outro,
} from "../../../content/pages/alternatives-inkstudio-ai/content";

export const metadata = {
  title: meta.title,
  description: meta.description,
  alternates: { canonical: "/alternatives/inkstudio-ai" },
};

const pageCss = `
.alt-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.alt-hero h1{font-size:38px;line-height:1.15;margin:0 0 12px}
.alt-hero p{font-size:18px;color:#4c463a;margin:0}
.alt-cta{display:inline-block;margin-top:18px;padding:12px 20px;border-radius:10px;background:#1c1a16;color:#f7f3e8;font-weight:700;text-decoration:none}
.alt-cta:hover{opacity:.9}
.alt-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.alt-article h3{font-size:17px;margin:20px 0 6px}
.alt-article p{margin:0 0 14px}
.alt-article a{color:#6d4a1f}
.alt-tablewrap{overflow-x:auto;margin:0 0 16px}
.alt-table{width:100%;border-collapse:collapse;font-size:15px}
.alt-table th,.alt-table td{border:1px solid #d9d2c0;padding:10px 12px;text-align:left;vertical-align:top}
.alt-table thead th{background:#f3edda}
.alt-table tbody th{background:#fffdf6;width:170px}
.alt-point{border:1px solid #d9d2c0;border-radius:10px;background:#fffdf6;padding:14px 16px;margin:0 0 14px}
.alt-point h3{margin:0 0 8px;font-size:17px}
.alt-point p{margin:0 0 8px}
.alt-point p:last-child{margin-bottom:0}
.alt-links{list-style:none;margin:0 0 16px;padding:0;display:grid;gap:10px}
.alt-links li{border:1px solid #d9d2c0;border-radius:10px;background:#fffdf6;padding:12px 14px}
.alt-links a{font-weight:700;color:#1c1a16;text-decoration:none}
.alt-links a:hover{text-decoration:underline}
.alt-links span{display:block;font-size:14px;color:#6b6455;margin-top:2px}
.alt-outro{margin-top:36px}
.alt-outro h2{font-size:26px;margin:0 0 10px;line-height:1.25}
.alt-outro p{margin:0 0 14px}
.alt-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
.alt-footer a{color:#6d4a1f}
`;

// Links beyond the content's own internalLinks list: the inkstudio content
// already covers the generator homepage and both companion comparisons —
// the font generator guide and the price calculator page complete the
// required cross-link set (互链 + 首页/字体页/价格计算器页).
const EXTRA_LINKS = [
  {
    anchorText: "tattoo design font generator",
    href: "/tattoo-design-font-generator",
    context:
      "Dedicated guide page: how to choose between script, blackletter, serif and minimalist styles and judge readability at real tattoo size.",
  },
  {
    anchorText: "tattoo price calculator",
    href: "/tattoo-price-calculator",
    context:
      "Estimate what the same lettering would cost at a tattoo shop — the price baseline any tool should be judged against.",
  },
];

export default function Page() {
  const relatedLinks = [...internalLinks, ...EXTRA_LINKS];

  return (
    <main className="alt-page">
      <style>{pageCss}</style>

      <header className="alt-hero">
        <h1>{hero.heading}</h1>
        <p>{hero.subheading}</p>
        <a className="alt-cta" href={hero.cta.href}>
          {hero.cta.label}
        </a>
      </header>

      <article className="alt-article">
        <h2>{intro.heading}</h2>
        {intro.paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}

        <h2>{comparisonHeading}</h2>
        <h3>{comparisonTable.heading}</h3>
        <p>{comparisonTable.intro}</p>
        <div className="alt-tablewrap">
          <table className="alt-table">
            <thead>
              <tr>
                {comparisonTable.columns.map((column, index) => (
                  <th key={index} scope="col">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {comparisonTable.rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  <td>{row.inkstudio}</td>
                  <td>{row.ours}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {sections.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            {section.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </section>
        ))}

        <h2>{faqHeading}</h2>
        {faqs.map((faq) => (
          <div key={faq.question}>
            <h3>{faq.question}</h3>
            <p>{faq.answer}</p>
          </div>
        ))}

        <h2>Related pages and tools</h2>
        <ul className="alt-links">
          {relatedLinks.map((link) => (
            <li key={link.href}>
              <a href={link.href}>{link.anchorText}</a>
              <span>{link.context}</span>
            </li>
          ))}
        </ul>
      </article>

      <section className="alt-outro">
        <h2>{outro.heading}</h2>
        <p>{outro.body}</p>
        <a className="alt-cta" href={outro.ctaHref}>
          {outro.ctaLabel}
        </a>
      </section>

      <footer className="alt-footer">
        Part of tattooletter.site — free tattoo lettering tools and references. <a href="/">Back to home</a>.
      </footer>
    </main>
  );
}
