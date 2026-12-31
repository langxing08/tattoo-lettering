// Writing systems hub — FAQ page-specific rework (change 增长·2026-12-31,
// strat-2026-12-31-060082e2): the FAQ items duplicated from the homepage were
// replaced with three questions unique to this page — whether a rune conversion
// is a translation, how to get Arabic text verified by a real reader, and what
// an ambigram design actually is — and the FAQ moved above the tool so answers
// come first. History: FAQ + tool rework (change 增长·2026-12-19, task_2b45e9c0082a47d7b043),
// extending the 2026-12-16 rework around 'tattoo writing systems'. The FAQ is
// now writing-system-specific end to end — nothing duplicated from the
// homepage — covering what to confirm per script before the artist, how the
// name's language picks the system, and the free-preview / paid-export
// boundary with no amounts. Each major system gained one worked example of
// its most-missed mistake (hanzi 发/髮/發, kanji 大丈夫, Greek final sigma,
// Arabic letter connection, futhark approximations), and the shared generator
// sits above the article so the input is visible at 320px and on desktop,
// with the answers below it. Still no hardcoded price: pricing, if ever
// shown, is rendered from the site's plan contract, never hardcoded here.

import TattooDesignGenerator from "../../components/tattoo-design-generator/TattooDesignGenerator";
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
.ws-tool{margin:26px 0 8px;scroll-margin-top:24px;max-width:100%}
.ws-tool > p{font-size:15px;color:#6b6455;margin:10px 0 0}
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
    example: 'For Chinese hanzi tattoo letters, the classic miss is 发: the simplified glyph is the shared form of two different traditional characters — 髮 (hair) and 發 (to issue, to launch) — so the simplified shape alone cannot tell a reader which meaning you inked. Restore the wrong ancestor and the word flips while the tattoo looks unchanged.',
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
    example: 'For a kanji tattoo, the classic miss is 大丈夫 — everyday Japanese for "no problem", but classical Chinese for "a true man". Characters shared between the two languages do not share meanings, so the same string reads as reassurance in one language and as a title in the other. Confirm the meaning in the language you are actually inking.',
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
    example: 'λόγος, the word for "word" itself, is the most-missed example: it must close with ς — the sigma that only ever ends a word — while σ carries every other position, and styling that swaps the two is wrong on sight to any Greek reader.',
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
    example: 'The most-missed example is a one-word piece like نور ("light") set in isolated forms — ن و ر with gaps between the letters. Arabic calligraphy tattoo text connects every letter into its position-shaped form, so a disconnected render can look purely decorative and still be unreadable to exactly the readers who will recognize it.',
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
    example: 'The most-missed example is a name carrying a sound the futhark never spelled: "Max" has no x rune, so the Elder Futhark rune converter approximates it letter by letter as m-a-k-s. Accept that compromise — or change the wording — while it is still a preview, not after it is skin.',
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
  {
    name: 'Morse code',
    href: '/morse-code-tattoo-generator/',
    bring: 'Your exact Latin-letter wording — names and short phrases work best.',
    render: 'Your wording converted letter by letter into dots and dashes you can check on the page.',
  },
  {
    name: 'Ambigram preview',
    href: '/ambigram-tattoo-generator/',
    bring: 'The two words the piece should read — one upright, one rotated 180°.',
    render: 'A two-input rotating preview of both words in the ambigram font styles.',
  },
];

export default function Page() {
  return (
    <main className='ws-page'>
      <style>{pageCss}</style>

      <header className='ws-hero'>
        <h1>Tattoo Writing Systems</h1>
        <p>
          Eight writing systems render on this site — Chinese hanzi, Japanese
          kanji, Korean Hangul, Greek, Arabic, runes, Morse code and an
          ambigram preview — and the generator on this page renders any text
          you have already verified in a real tattoo font.
        </p>
        <p>
          Every script you might ink is compared in one hub. The rule never
          changes: bring text you have already verified, and the tool renders
          exactly those characters, letter for letter.
        </p>
      </header>

      {/* FAQ above the tool (先答后工具): the three page-specific answers come
          first, the generator sits below them. */}
      <section id='writing-systems-faq' className='ws-article ws-faq' aria-label='Tattoo writing systems FAQ'>
        <h2>Tattoo writing systems FAQ</h2>
        <h3>Is a rune conversion a translation?</h3>
        <p>
          No — it is a letter-for-letter transcription, and the converter's
          verified behavior proves it. Type a word into the tool and it
          lowercases your input, matches two-letter sounds first — <em>th</em>{' '}
          becomes the single rune ᚦ, not ᛏ followed by ᚺ — then maps every
          remaining letter to its rune, while digits and punctuation pass
          through unchanged, because no futhark ever had numerals. Nothing in
          that chain consults meaning: runes spell the letters of the word you
          bring; they do not turn a modern word into a Norse concept. The
          mapping also has honest compromises you must check before inking — in
          the Elder Futhark row, c, k and q all map to the same rune ᚲ, and x
          has no historical rune of its own, so the converter substitutes the
          stand-in sign ᛪ and <em>Max</em> comes out ᛗᚨᛪ. Read your result
          letter by letter against the mapping table on the{' '}
          <a href='/viking-tattoo-generator/'>viking rune tattoo generator</a>{' '}
          page, in the exact futhark row you chose, and accept the
          approximations while it is still a preview.
        </p>
        <h3>How do I find someone to verify my Arabic text?</h3>
        <p>
          Work outward in three rings. First, a native Arabic reader you
          actually know — family, a friend, a colleague — checks the meaning
          and the spelling of your name or phrase. Second, if the text is
          religious, add a reader with formal training, such as an imam,
          because religious phrasing carries weight a casual reader will not
          flag. Third, if no reader is in reach, a professional translator will
          verify a single word or short phrase — a one-time check against a
          permanent tattoo. Ask whoever checks to confirm two things
          specifically: what the text means, and that the letters connect —
          Arabic letters change shape by position, and a string typed with gaps
          prints as disconnected, unreadable forms. Only after a reader signs
          off, paste the exact verified string into the{' '}
          <a href='/arabic-tattoo-generator/'>Arabic tattoo generator</a>: it
          renders your text right-to-left in an Arabic-capable font, exactly as
          given — the tool renders, the person verifies. Try the verified word
          نور (<em>light</em>) in it and the three letters appear joined in
          their connected forms; type them spaced apart and you will see the
          isolated forms — the preview shows precisely what you typed, which is
          why the check happens first.
        </p>
        <h3>What is an ambigram design?</h3>
        <p>
          An ambigram is a single piece of lettering that reads meaningfully in
          more than one orientation — most often a 180° rotation, where the
          layout reads as one word upright and another word (or the same word)
          upside down. It is a lettering craft, not a script: an ambigram only
          exists when the letterforms of the two readings can be drawn to share
          shapes, which is why ambigrams are designed, not typed. The{' '}
          <a href='/ambigram-tattoo-generator/'>ambigram tattoo generator</a>{' '}
          preview on this site works within that reality: you enter two words,
          it renders both in the ambigram font styles, and its Rotate 180°
          button flips the preview so you can read each orientation yourself
          before committing. What it does not do is invent a rotational
          ambigram from any pair of words — some pairs cannot share letterforms
          at all — so treat the preview as the checking step: confirm the flip
          reads the way you intended in the style you picked, then hand the
          confirmed pair of words to your artist, who executes the actual
          shared-form design.
        </p>
      </section>

      <FavoritesEntry />

      <section id='writing-systems-tool' className='ws-tool' aria-label='Tattoo lettering generator'>
        <TattooDesignGenerator />
        <p>
          Try any text you have already verified in the tool above, then read
          on — every section below explains the rules of the script it covers,
          and the FAQ above answers the three questions visitors ask most.
        </p>
      </section>

      <article className='ws-article'>
        <h2>What the tattoo writing systems on this site actually do</h2>
        <p>
          This hub covers the eight writing systems the site renders plus the
          rune page, and every section below answers the same four questions in
          the same order: <strong>when to use the script</strong>,{' '}
          <strong>how to verify your text before inking</strong>,{' '}
          <strong>the common pitfalls</strong>, and{' '}
          <strong>one worked example of the mistake that goes wrong most</strong>.
          The generator entry sits inside each section, so you go straight from
          reading to rendering. None of the tools translate: each one maps the
          verified characters you bring into a real tattoo font, letter for
          letter.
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
            <h3>最易错实例 · The example that goes wrong most</h3>
            <p>{s.example}</p>
            <p className='ws-entry'>
              <a href={s.href}>{s.entryLabel}</a> — {s.entryNote}
            </p>
          </section>
        ))}

        <h2>The remaining systems at a glance</h2>
        <p>
          Latin, Cyrillic, Hebrew and Korean follow the same three-part logic —
          decide the exact wording, verify it with a native reader, avoid the
          known pitfalls — and Morse code and the ambigram preview complete the
          row. All condensed here with their entries:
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
