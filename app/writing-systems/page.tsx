// Writing systems hub — reworked (change 增长·2026-12-16, strat-2026-12-16-060082e2)
// around the primary keyword 'tattoo writing systems', naturally carrying
// 'kanji tattoo lettering' and 'viking rune tattoo letters'. Every section
// subtitle is reworded — none is duplicated from the homepage — and each major
// system gets a section structured as 何时用 / 怎么核对 / 常见坑 with that
// system's generator entry embedded in the section body. No price appears on
// this page: pricing, if ever shown, is rendered from the site's plan contract,
// never hardcoded here.

import FavoritesEntry from "../../src/components/FavoritesEntry";

export const metadata = {
  title: 'Tattoo Writing Systems — When to Use Each Script, How to Verify It',
  description:
    'Tattoo writing systems compared: when to use Chinese characters, Japanese kanji, Greek, Arabic, runes and more, how to verify each script before inking, the pitfalls that ruin most script tattoos, and a generator entry for every system.',
  alternates: { canonical: '/writing-systems' },
};

const pageCss = `
.ws-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.ws-hero h1{font-size:40px;line-height:1.18;margin:0 0 12px}
.ws-hero p{font-size:18px;color:#4c463a;margin:0}
.ws-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.ws-article h3{font-size:16px;margin:16px 0 4px;color:#4c463a}
.ws-article p{margin:0 0 14px}
.ws-article a{color:#6d4a1f}
.ws-table-wrap{overflow-x:auto;margin:0 0 16px}
.ws-table{border-collapse:collapse;width:100%;min-width:640px;font-size:15px}
.ws-table th,.ws-table td{border:1px solid #d9d2c0;padding:9px 11px;text-align:left;vertical-align:top;background:#fffdf6}
.ws-table th{font-weight:700;background:#f3edda}
.ws-table td:first-child{white-space:nowrap;font-weight:700}
.ws-entry{border:1px solid #d9d2c0;border-radius:10px;background:#fffdf6;padding:12px 14px}
.ws-entry a{font-weight:700;color:#1c1a16;text-decoration:none}
.ws-entry a:hover{text-decoration:underline}
.ws-faq h3{font-size:17px;margin:20px 0 6px}
.ws-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
`;

// Major systems, each with its own when-to-use / how-to-verify / pitfalls
// section and an embedded generator entry. Order follows the hub brief:
// Chinese, Japanese, Greek, Arabic, runes.
const SYSTEM_SECTIONS = [
  {
    id: 'chinese-hanzi',
    name: 'Chinese characters (hanzi)',
    href: '/chinese-tattoo-generator/',
    entryLabel: 'Open the Chinese tattoo generator',
    entryNote: 'it renders your verified hanzi in a CJK-capable font, exactly as given.',
    when: 'One to four characters — a single virtue, a two-character word, or a short idiom. Chinese is the densest script here, so a longer English idea should be condensed by a bilingual person, not pasted through a translator.',
    verify: 'Ask a Chinese reader to confirm each character alone and in combination — a character that means one thing by itself can mean another in a pair. Settle simplified versus traditional up front, because the generator renders exactly the forms you bring.',
    pitfalls: 'Choosing characters for their look alone is the classic failure: a graceful glyph can carry an awkward or vulgar meaning. Machine translation comes second — it ignores idiom and register — and stacking four characters in the hope they read as a sentence almost never works.',
  },
  {
    id: 'japanese-kanji',
    name: 'Japanese (kanji and kana)',
    href: '/japanese-tattoo-generator/',
    entryLabel: 'Open the Japanese tattoo generator',
    entryNote: 'it renders your verified kanji and kana string in a Japanese-capable font.',
    when: 'Kanji for concepts — strength, love, a single-word motto — and katakana for foreign names. This kanji/kana split is what makes kanji tattoo lettering its own craft: the characters overlap with Chinese, but the reading and the script choice follow Japanese rules.',
    verify: 'Decide the script with a Japanese reader before rendering — kanji for meaning, katakana for names, hiragana for softness — and have the reading confirmed too. A character shared with Chinese can carry a different reading in Japanese.',
    pitfalls: 'Assuming the Chinese meaning transfers unchanged is the top mistake. Switching script after previewing is the second — that is re-verification, not restyling. And mixed kanji-katakana strings that no Japanese reader has checked read as gibberish to exactly the people who will recognize them.',
  },
  {
    id: 'greek',
    name: 'Greek',
    href: '/greek-tattoo-generator/',
    entryLabel: 'Open the Greek tattoo generator',
    entryNote: 'it renders your verified Greek string letter for letter, final sigma and accents intact.',
    when: 'Single meaningful words and short names — freedom, wisdom, a family name spelled natively. Dates are usually written as numerals rather than translated into Greek words.',
    verify: 'Have a Greek reader confirm the spelling, paying attention to sigma: ς ends words and σ appears everywhere else, and swapping them is instantly visible to anyone who reads the language. Decide together whether you are keeping accents.',
    pitfalls: 'Machine transliteration of English names produces plausible-looking but wrong letter sequences. All-caps or all-lowercase styling that misplaces ς comes next, followed by random accent marks added purely for looks.',
  },
  {
    id: 'arabic',
    name: 'Arabic',
    href: '/arabic-tattoo-generator/',
    entryLabel: 'Open the Arabic tattoo generator',
    entryNote: 'it renders your verified Arabic string right-to-left in an Arabic-capable font.',
    when: 'Names and short phrases set right-to-left. The calligraphic tradition makes even one word carry weight, which is why Arabic is a popular pick — and why errors are so visible.',
    verify: 'An Arabic reader must confirm both the meaning and that the letters connect into properly shaped words: Arabic letters change form by position, and rendering without proper shaping prints broken, disconnected forms.',
    pitfalls: 'Machine-translated English is the single biggest source of bad Arabic tattoos. Reversed or disconnected letterforms come next — the piece can look decorative while being unreadable. Religious phrases carry extra weight, so never bring one unverified.',
  },
  {
    id: 'runes',
    name: 'Runes (Elder and Younger Futhark)',
    href: '/viking-tattoo-generator/',
    entryLabel: 'Open the viking rune tattoo generator',
    entryNote: 'it converts your Latin text with a letter-by-letter rune mapping you can verify on the page.',
    when: 'Heritage and coded-look pieces: a name or short word spelled in a futhark row. Viking rune tattoo letters spell sounds the way an alphabet does — runes are a writing system, not a symbol language.',
    verify: 'Check the conversion letter by letter against the mapping table on the rune page, in the exact futhark row you chose. Rune sets do not cover every English sound, so the mapping for letters like q or x is an approximation — confirm the compromises are ones you accept.',
    pitfalls: 'Expecting translation instead of spelling: runes will not turn a modern word into a Norse concept, they only spell its letters. Mixing rows from different centuries in one word, and inventing bind runes with no historical basis, are the other two.',
  },
];

// The remaining systems the site renders, condensed into one table with their
// generator entries embedded in the rows.
const OTHER_SYSTEMS = [
  {
    name: 'Latin (English)',
    href: '/tattoo-design-generator/',
    bring: 'Your exact English wording, spelled and punctuated the way you want it inked.',
    render: 'Every lettering font in the site library, from cursive script to blackletter.',
  },
  {
    name: 'Cyrillic (Russian)',
    href: '/russian-tattoo-generator/',
    bring: 'Cyrillic text in Russian orthography — ё vs е and the hard/soft signs settled in advance.',
    render: 'Your verified Cyrillic string in fonts covering the full Cyrillic set.',
  },
  {
    name: 'Hebrew',
    href: '/hebrew-tattoo-generator/',
    bring: 'Hebrew text right-to-left, with vowel points only if you deliberately want them.',
    render: 'Your verified Hebrew string in a Hebrew-capable font, nothing added.',
  },
  {
    name: 'Korean',
    href: '/korean-tattoo-generator/',
    bring: 'Verified Hangul syllable blocks — a wrong block is a wrong word, not a typo.',
    render: 'Your verified Hangul string in a Korean-capable font, blocks intact.',
  },
];

export default function Page() {
  return (
    <main className='ws-page'>
      <style>{pageCss}</style>

      <header className='ws-hero'>
        <h1>Tattoo Writing Systems</h1>
        <p>
          Every script you might ink — hanzi, kanji, Greek letters, Arabic, runes
          and more — compared in one hub. The rule never changes: bring text you
          have already verified, and the generator renders exactly those
          characters in a real tattoo font.
        </p>
      </header>

      <FavoritesEntry />

      <article className='ws-article'>
        <h2>What the tattoo writing systems on this site actually do</h2>
        <p>
          This hub covers the eight writing systems the site renders plus the
          rune page, and every section below answers the same three questions in
          the same order: <strong>when to use the script</strong>,{' '}
          <strong>how to verify your text before inking</strong>, and{' '}
          <strong>the common pitfalls</strong> that ruin most writing-system
          tattoos. The generator entry sits inside each section, so you go
          straight from reading to rendering. None of the tools translate: each
          one maps the verified characters you bring into a real tattoo font,
          letter for letter.
        </p>

        {SYSTEM_SECTIONS.map((s) => (
          <section key={s.id} id={s.id}>
            <h2>{s.name}</h2>
            <h3>何时用 · When to use it</h3>
            <p>{s.when}</p>
            <h3>怎么核对 · How to verify it before inking</h3>
            <p>{s.verify}</p>
            <h3>常见坑 · Common pitfalls</h3>
            <p>{s.pitfalls}</p>
            <p className='ws-entry'>
              <a href={s.href}>{s.entryLabel}</a> — {s.entryNote}
            </p>
          </section>
        ))}

        <h2>The remaining systems at a glance</h2>
        <p>
          Latin, Cyrillic, Hebrew and Korean follow the same three-part logic —
          decide the exact wording, verify it with a native reader, avoid the
          known pitfalls — condensed here with their entries:
        </p>
        <div className='ws-table-wrap'>
          <table className='ws-table'>
            <thead>
              <tr>
                <th scope='col'>System</th>
                <th scope='col'>What you bring (verified)</th>
                <th scope='col'>What we render</th>
                <th scope='col'>Generator entry</th>
              </tr>
            </thead>
            <tbody>
              {OTHER_SYSTEMS.map((s) => (
                <tr key={s.name}>
                  <td>{s.name}</td>
                  <td>{s.bring}</td>
                  <td>{s.render}</td>
                  <td>
                    <a href={s.href}>open generator</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2>Tattoo writing systems FAQ</h2>
        <div className='ws-faq'>
          <h3>Which writing system is the safest choice for a tattoo?</h3>
          <p>
            Whichever one you or a trusted native reader can verify. The script
            itself is not the risk — unverified text is. A misspelled English
            word and a wrong hanzi character fail for the same reason: nobody
            checked before inking.
          </p>
          <h3>Do these generators translate my text?</h3>
          <p>
            No — deliberately. Every generator on this site renders exactly the
            characters you bring, in a real font. Translation is where most
            writing-system tattoos go wrong, so the decision stays yours and a
            native reader confirms it before rendering.
          </p>
          <h3>Do I need a native reader for every script?</h3>
          <p>
            For any script you cannot read fluently yourself, yes — that covers
            Greek sigma forms, Cyrillic е/ё, Arabic letter connection, Hebrew
            vowel points and kanji readings. One short check catches the
            mistakes that would otherwise last forever on skin.
          </p>
          <h3>Can I get the look of a script without its meaning?</h3>
          <p>
            Not with these systems — they render real characters, so the meaning
            comes with them. If you want decorative letterforms rather than a
            foreign script, compare families on the lettering styles page
            instead.
          </p>
        </div>

        <p>
          Still choosing a typeface rather than a script? Compare families on
          the <a href='/lettering-styles/'>tattoo lettering styles</a> page, or
          browse letter by letter in the{' '}
          <a href='/tattoo-lettering-alphabet/'>tattoo lettering alphabet</a>. For the
          Latin-letter styles themselves, there are dedicated guides to{' '}
          <a href='/old-english-tattoo-lettering/'>Old English tattoo lettering</a> and{' '}
          <a href='/fine-line-tattoo-lettering/'>fine line tattoo lettering</a> — sizing,
          spacing and how each style behaves once inked.
        </p>
      </article>

      <footer className='ws-footer'>
        Part of tattooletter.site — free tattoo lettering tools and references.
      </footer>
    </main>
  );
}
