// /tattoo-price-calculator — interactive tattoo price calculator (change 2026-12-18).
// Server Component that renders content/pages/tattoo-price-calculator/content.ts and
// exports SEO metadata. The estimator itself is a small inline vanilla-JS block
// (pure frontend, no "use client" boundary) so the page can keep exporting
// `metadata`, which Client Components cannot do. The script reads the radio
// groups rendered from calculator.fields, applies hour/multiplier/rate tables
// tuned to the ranges quoted in the copy, floors the result at the shop minimum
// and rounds to the nearest $10. Its source deliberately contains no &, < or >
// characters, so the inline script renders byte-identically whether or not the
// HTML pipeline escapes inline text nodes.
import {
  meta,
  hero,
  intro,
  factorsHeading,
  priceFactors,
  calculator,
  creditsSection,
  relatedLinksHeading,
  internalLinks,
  faqHeading,
  faqs,
  outro,
} from "../../content/pages/tattoo-price-calculator/content";

export const metadata = {
  title: meta.title,
  description: meta.description,
  alternates: { canonical: "/tattoo-price-calculator" },
};

const pageCss = `
.tpc-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.tpc-hero h1{font-size:38px;line-height:1.15;margin:0 0 12px}
.tpc-hero p{font-size:18px;color:#4c463a;margin:0}
.tpc-cta{display:inline-block;margin-top:18px;padding:14px 22px;border-radius:10px;background:#1c1a16;color:#f7f3e8;font-weight:700;font-size:17px;text-decoration:none}
.tpc-cta:hover{opacity:.9}
.tpc-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.tpc-article h3{font-size:18px;margin:22px 0 6px;line-height:1.3}
.tpc-article p{margin:0 0 14px}
.tpc-article ul{margin:0 0 16px;padding-left:22px}
.tpc-article li{margin:0 0 8px}
.tpc-article a{color:#6d4a1f}
.tpc-calc{margin:28px 0;padding:22px;border:1px solid #d9d2c0;border-radius:12px;background:#faf7ee}
.tpc-calc h2{margin-top:0}
.tpc-calc fieldset{border:1px solid #d9d2c0;border-radius:10px;margin:0 0 14px;padding:10px 14px 12px;background:#fffdf6}
.tpc-calc legend{font-weight:700;padding:0 6px}
.tpc-option{display:block;margin:6px 0;font-size:15px}
.tpc-option input{margin-right:8px}
.tpc-field-hint{font-size:13px;color:#6b6455;margin:4px 0 0}
.tpc-submit{display:inline-block;margin-top:6px;padding:12px 20px;border-radius:10px;background:#1c1a16;color:#f7f3e8;font-weight:700;font-size:16px;border:none;cursor:pointer}
.tpc-submit:hover{opacity:.9}
.tpc-result{margin-top:18px;padding:16px;border-radius:10px;background:#fffdf6;border:1px solid #d9d2c0}
.tpc-result h3{margin:0 0 8px}
.tpc-range{font-size:30px;font-weight:800;margin:0 0 10px}
.tpc-hint{font-size:14px;color:#6b6455;margin:0 0 10px}
.tpc-note{font-size:13px;color:#6b6455;margin:0 0 6px}
.tpc-disclaimer{font-size:12px;color:#8a8272;margin:0}
.tpc-links{list-style:none;margin:0 0 16px;padding:0;display:grid;gap:10px}
.tpc-links li{border:1px solid #d9d2c0;border-radius:10px;background:#fffdf6;padding:12px 14px}
.tpc-links a{font-weight:700;color:#1c1a16;text-decoration:none}
.tpc-links a:hover{text-decoration:underline}
.tpc-links span{display:block;font-size:14px;color:#6b6455;margin-top:2px}
.tpc-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
.tpc-footer a{color:#6d4a1f}
`;

// Estimation model (kept in the page, not the content file): billed hours per
// size band x placement/complexity multipliers x artist rate bracket, floored
// at the shop minimum, rounded to the nearest $10. Tuned so the corner cases
// land on the ranges already quoted in the copy: a one-word budget piece sits
// at the shop minimum, a medium phrase at a standard shop lands in the low
// hundreds, and a multi-hour specialist wrap can pass four figures.
const calculatorScript = `
(function () {
  var HOURS = { small: [0.5, 0.75], medium: [1, 1.75], large: [1.75, 2.75], wrap: [2.5, 4] };
  var PLACE = { easy: 1, moderate: 1.1, hard: 1.25 };
  var STYLE = { simple: 1, medium: 1.15, ornate: 1.3 };
  var RATES = {
    budget: { min: 80, lo: 100, hi: 150 },
    standard: { min: 120, lo: 150, hi: 200 },
    specialist: { min: 150, lo: 200, hi: 300 }
  };
  var root = document.getElementById("tpc-form");
  var range = document.getElementById("tpc-range");
  var hint = document.getElementById("tpc-hint");
  if (!root) return;
  function pick(name) {
    var chosen = root.querySelector('input[name="' + name + '"]:checked');
    return chosen ? chosen.value : "";
  }
  function usd(n) {
    return "$" + Math.round(n / 10) * 10;
  }
  function estimate() {
    var size = pick("size");
    var place = pick("placement");
    var style = pick("complexity");
    var rate = pick("rate");
    if (!size || !place || !style || !rate) {
      range.textContent = "—";
      hint.hidden = false;
      return;
    }
    var hours = HOURS[size];
    var mult = PLACE[place] * STYLE[style];
    var r = RATES[rate];
    var lo = Math.max(r.min, hours[0] * r.lo * mult);
    var hi = Math.max(r.min, hours[1] * r.hi * mult);
    range.textContent = usd(lo) + " – " + usd(hi);
    hint.hidden = true;
  }
  root.addEventListener("change", estimate);
  var button = document.getElementById("tpc-submit");
  if (button) button.addEventListener("click", estimate);
})();
`;

const CALCULATOR_FIELDS = ["size", "placement", "complexity", "rate"] as const;

export default function Page() {
  return (
    <main className="tpc-page">
      <style>{pageCss}</style>

      <header className="tpc-hero">
        <h1>{hero.heading}</h1>
        <p>{hero.subheading}</p>
        <a className="tpc-cta" href={hero.cta.href}>
          {hero.cta.label}
        </a>
      </header>

      <article className="tpc-article">
        <h2>{intro.heading}</h2>
        {intro.paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}

        <h2>{factorsHeading}</h2>
        {priceFactors.map((factor) => (
          <div key={factor.id} id={factor.id}>
            <h3>{factor.heading}</h3>
            {factor.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        ))}

        <div className="tpc-calc" id="price-calculator">
          <h2>{calculator.heading}</h2>
          <p>{calculator.intro}</p>
          <div id="tpc-form">
            {CALCULATOR_FIELDS.map((fieldKey) => {
              const field = calculator.fields[fieldKey];
              return (
                <fieldset key={fieldKey} className="tpc-field">
                  <legend>{field.label}</legend>
                  {field.options.map((option) => (
                    <label key={option.value} className="tpc-option">
                      <input type="radio" name={fieldKey} value={option.value} />
                      {option.label}
                    </label>
                  ))}
                  <p className="tpc-field-hint">{field.hint}</p>
                </fieldset>
              );
            })}
            <button className="tpc-submit" id="tpc-submit" type="button">
              {calculator.submitLabel}
            </button>
            <div className="tpc-result">
              <h3>{calculator.resultHeading}</h3>
              <p className="tpc-range" id="tpc-range" aria-live="polite">
                —
              </p>
              <p className="tpc-hint" id="tpc-hint">
                Choose one option in each group above — the estimated range updates as
                you switch.
              </p>
              <p className="tpc-note">{calculator.resultNote}</p>
              <p className="tpc-disclaimer">{calculator.disclaimer}</p>
              <noscript>
                <p className="tpc-field-hint">
                  Turn on JavaScript to use the interactive calculator.
                </p>
              </noscript>
            </div>
          </div>
        </div>

        <h2>{creditsSection.heading}</h2>
        {creditsSection.paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}

        <h2>{relatedLinksHeading}</h2>
        <ul className="tpc-links">
          {internalLinks.map((link) => (
            <li key={link.href}>
              <a href={link.href}>{link.anchorText}</a>
              <span>{link.context}</span>
            </li>
          ))}
        </ul>
        <p>
          Not sure how wide your wording will run? The{" "}
          <a href="/tattoo-size-chart/arm">arm tattoo size chart</a> lists typical
          lettering widths for forearm and upper-arm placements before you collect
          quotes.
        </p>

        <h2>{faqHeading}</h2>
        {faqs.map((faq) => (
          <div key={faq.question}>
            <h3>{faq.question}</h3>
            <p>{faq.answer}</p>
          </div>
        ))}

        <h2>{outro.heading}</h2>
        <p>{outro.body}</p>
        <a className="tpc-cta" href={outro.ctaHref}>
          {outro.ctaLabel}
        </a>
      </article>

      <script>{calculatorScript}</script>

      <footer className="tpc-footer">
        Part of tattooletter.site — free tattoo lettering tools and references.{" "}
        <a href="/">Back to home</a>.
      </footer>
    </main>
  );
}
