// Writing systems hub — rebuilt (change 增长·2026-12-14, strat-2026-12-14-060082e2)
// around the primary keyword "tattoo writing systems". This page is a hub: it
// compares the eight writing systems this site renders and hands each visitor to
// that system's own generator. Copy is deduplicated against the homepage — no
// style blurbs, step lists or FAQ answers are reused here; the FAQ on this page
// answers per-system verification questions only. No price appears on this page:
// pricing, if ever shown, is rendered from the site's plan contract, never
// hardcoded here.

export const metadata = {
  title: "Tattoo Writing Systems — Eight Scripts, One Rule: Bring Verified Text",
  description:
    "Eight tattoo writing systems compared in one hub: what text you must bring already verified, what the generator renders, which system suits a name and which a date, plus a direct entry into each system's generator.",
  alternates: { canonical: "/writing-systems" },
};

const pageCss = `
.ws-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.ws-hero h1{font-size:40px;line-height:1.18;margin:0 0 12px}
.ws-hero p{font-size:18px;color:#4c463a;margin:0}
.ws-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.ws-article h3{font-size:17px;margin:20px 0 6px}
.ws-article h4{font-size:16px;margin:16px 0 4px;color:#4c463a}
.ws-article p{margin:0 0 14px}
.ws-article ol,.ws-article ul{margin:0 0 16px;padding-left:22px}
.ws-article li{margin:0 0 10px}
.ws-article a{color:#6d4a1f}
.ws-table-wrap{overflow-x:auto;margin:0 0 16px}
.ws-table{border-collapse:collapse;width:100%;min-width:560px;font-size:15px}
.ws-table th,.ws-table td{border:1px solid #d9d2c0;padding:9px 11px;text-align:left;vertical-align:top;background:#fffdf6}
.ws-table th{font-weight:700;background:#f3edda}
.ws-table td:first-child{white-space:nowrap;font-weight:700}
.ws-entries{list-style:none;margin:0 0 16px;padding:0;display:grid;gap:10px}
.ws-entries li{border:1px solid #d9d2c0;border-radius:10px;background:#fffdf6;padding:12px 14px}
.ws-entries a{font-weight:700;color:#1c1a16;text-decoration:none}
.ws-entries a:hover{text-decoration:underline}
.ws-entries span{display:block;font-size:14px;color:#6b6455;margin-top:2px}
.ws-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
`;

// Eight writing systems the site renders. Every entry is a link-only hub card:
// system-specific body copy lives on each system's own page/generator, not here.
const SYSTEMS = [
  {
    name: "Latin (English)",
    href: "/tattoo-design-generator/",
    bring: "Your exact English wording, spelled and punctuated the way you want it inked.",
    render: "Every lettering font in the site's library, from cursive script to blackletter.",
    fits: "Names, dates and short phrases — the widest font choice of all eight.",
    verify: "read the wording back to someone else once",
  },
  {
    name: "Greek",
    href: "/greek-tattoo-generator/",
    bring: "Greek text in the correct alphabet — including final-form sigma (ς vs σ) and any accents you want kept.",
    render: "Your verified Greek string in the Greek-capable fonts, letter for letter.",
    fits: "Single meaningful words and short names; dates are usually written as numerals instead.",
    verify: "have a Greek reader confirm the spelling, especially sigma forms",
  },
  {
    name: "Cyrillic (Russian)",
    href: "/russian-tattoo-generator/",
    bring: "Cyrillic text in Russian orthography — ё vs е, hard/soft signs and word stress choices settled in advance.",
    render: "Your verified Cyrillic string in fonts that cover the full Cyrillic set.",
    fits: "Names, single words and short mottoes; transcribed English names must be verified twice.",
    verify: "have a native reader check both letters and word boundaries",
  },
  {
    name: "Arabic",
    href: "/arabic-tattoo-generator/",
    bring: "Verified Arabic script, ideally already shaped (connected letter forms) from a source you trust.",
    render: "The verified Arabic string right-to-left in an Arabic-capable font.",
    fits: "Names and short phrases; machine-translated English into Arabic is the top source of bad tattoos.",
    verify: "have an Arabic reader confirm meaning and letter connection",
  },
  {
    name: "Hebrew",
    href: "/hebrew-tattoo-generator/",
    bring: "Hebrew text in the Hebrew alphabet, right-to-left, with vowel points only if you deliberately want them.",
    render: "Your verified Hebrew string in a Hebrew-capable font, no automatic vowel insertion.",
    fits: "Names, single words and short phrases; everyday Hebrew — not random 'mystical' strings.",
    verify: "have a Hebrew reader confirm spelling and that no letters are mirrored",
  },
  {
    name: "Chinese",
    href: "/chinese-tattoo-generator/",
    bring: "The exact characters (hanzi), confirmed to mean what you intend — one character can carry several meanings.",
    render: "The verified characters in a CJK-capable font, exactly as given.",
    fits: "One to four characters: single words, virtues and short idioms — not full sentences.",
    verify: "have a Chinese reader confirm each character's meaning in isolation and in combination",
  },
  {
    name: "Japanese",
    href: "/japanese-tattoo-generator/",
    bring: "Verified Japanese text and a decision on script: kanji for meaning, hiragana for softness, katakana for foreign names.",
    render: "Your verified kanji/kana string in a Japanese-capable font.",
    fits: "Foreign names in katakana, short concepts in kanji; mixed scripts must be decided before rendering.",
    verify: "have a Japanese reader confirm script choice and reading",
  },
  {
    name: "Korean",
    href: "/korean-tattoo-generator/",
    bring: "Verified Hangul syllable blocks — the letters combine into blocks, so wrong blocks change the word.",
    render: "Your verified Hangul string in a Korean-capable font, blocks intact.",
    fits: "Names and short phrases; romanized Korean must be converted and re-verified before inking.",
    verify: "have a Korean reader confirm syllable blocks and spelling",
  },
];

// Per-system decision guides (change 增长·2026-12-16): each system is split into
// 何时用 / 怎么核对 / 常见坑, and each part's body carries that system's own
// generator entry link. Keyed by href so rendering stays aligned with SYSTEMS.
const GUIDES = {
  "/tattoo-design-generator/": {
    entry: "tattoo design generator",
    when: "英文名、日期与短句本来就是拉丁字母，无需换写系统——这里也是八者中字体选择最宽的一档。",
    check: "英文同样要核对：把逐字拼写、大小写和标点读给另一个人听一遍，确认后再渲染。",
    pitfall: "最常见的坑是错拼直接上墨——导出前放大预览逐字母读一遍，别靠语感扫读。",
  },
  "/greek-tattoo-generator/": {
    entry: "Greek tattoo generator",
    when: "希腊语单词与名字适合直接以希腊字母呈现；日期通常写数字，不必硬译成希腊文。",
    check: "请希腊语读者确认拼写，尤其是词尾 ς 与 σ 的形式，以及是否保留重音符号。",
    pitfall: "机器音译是重灾区——字符看似正确、词形却错，渲染器不会替你纠正。",
  },
  "/russian-tattoo-generator/": {
    entry: "Russian tattoo generator",
    when: "俄语名字、单词与短格言适合西里尔字母；英文转写过来的名字必须先通过双重核对。",
    check: "由母语读者检查字母与词界，特别确认 ё 与 e 的取舍、硬音与软音符号的位置。",
    pitfall: "手写风格音译常把词合并或拆开，漏掉 ё 也最常见——两者都会改变含义。",
  },
  "/arabic-tattoo-generator/": {
    entry: "Arabic tattoo generator",
    when: "阿拉伯语名字与短句适合右起连写的阿拉伯文；机器翻译的英文句子不要直接带进来。",
    check: "由阿拉伯语读者确认含义，并逐词确认字母连写形态是否正确。",
    pitfall: "最大的坑是机器翻译——语境与连写全被忽略，字符对、词不对。",
  },
  "/hebrew-tattoo-generator/": {
    entry: "Hebrew tattoo generator",
    when: "希伯来语名字、单词与短句适合从右向左的希伯来文；是否加元音点要先做决定。",
    check: "由希伯来语读者确认拼写，并确认没有字母被镜像或方向颠倒。",
    pitfall: "从『神秘学』页面随手抄来的字符串常是不存在的词；日常希伯来文通常不加元音点。",
  },
  "/chinese-tattoo-generator/": {
    entry: "Chinese tattoo generator",
    when: "一到四个汉字的单词、美德词与短成语最适合汉字纹身；整句中文不建议。",
    check: "请中文读者逐字确认单字含义，再确认组合后的含义——单字与成词可能不同。",
    pitfall: "只查单字不查组合是最常踩的坑；另一个是误把日文汉字当中文用。",
  },
  "/japanese-tattoo-generator/": {
    entry: "Japanese tattoo generator",
    when: "外来名用片假名、概念用汉字，动笔前就要定下脚本——上一段说的 kanji tattoo lettering 正是这条路线。",
    check: "由日语读者确认脚本选择（汉字、平假名或片假名）与读音；换脚本就要重新核对。",
    pitfall: "把汉字当『通用亚洲符号』是最大误区——同一字形在中文与日语里的含义、读音都不同。",
  },
  "/korean-tattoo-generator/": {
    entry: "Korean tattoo generator",
    when: "韩语名字与短句适合谚文音节块；罗马音必须先转成韩文并复核再进渲染。",
    check: "由韩语读者把音节块逐个读回，确认拼写与块组合无误。",
    pitfall: "字母组合成块，敲错块就是错词而不是错字；预览时留意块是否被字体拆散。",
  },
};

export default function Page() {
  return (
    <main className="ws-page">
      <style>{pageCss}</style>

      <header className="ws-hero">
        <h1>Tattoo Writing Systems</h1>
        <p>
          Eight writing systems, one hub. Whatever script you are planning to ink, the
          rule is the same: bring text you have already verified, and the generator
          renders exactly those characters in a real tattoo font.
        </p>
      </header>

      <article className="ws-article">
        {/* ① The rule that defines this hub */}
        <h2>One hub, eight writing systems compared</h2>
        <p>
          This site renders eight writing systems: Latin (English), Greek, Cyrillic
          (Russian), Arabic, Hebrew, Chinese, Japanese and Korean. Across all of them
          the rule never changes — <strong>the generator renders what you bring, and
          nothing else</strong>. It does not translate, transliterate, invent or
          "suggest" wording. That is deliberate: most failed writing-system tattoos
          start with text that was guessed — a machine translation pasted from a
          search result, a name transliterated by ear, a character picked because it
          looked good. A font renderer cannot fix wrong text; it can only make wrong
          text look confident.
        </p>
        <ol>
          <li>
            <strong>Decide the exact wording first</strong> — meaning, spelling and
            script — and have a reader of that language confirm it.
          </li>
          <li>
            <strong>Bring that verified string</strong> to the system's generator
            listed below.
          </li>
          <li>
            <strong>Render, preview and export</strong> the design with the font
            embedded, then hand the file to your artist.
          </li>
        </ol>

        {/* ② Bring vs render, compared across all eight */}
        <h2>Compared: what you bring vs what we render</h2>
        <p>
          Each system puts a different burden on you before the tool does anything.
          The table below is the whole hub in one view: your responsibility on the
          left, the renderer's guarantee on the right.
        </p>
        <div className="ws-table-wrap">
          <table className="ws-table">
            <thead>
              <tr>
                <th scope="col">System</th>
                <th scope="col">What you bring (verified)</th>
                <th scope="col">What we render</th>
              </tr>
            </thead>
            <tbody>
              {SYSTEMS.map((s) => (
                <tr key={s.name}>
                  <td>{s.name}</td>
                  <td>{s.bring}</td>
                  <td>{s.render}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Notice the pattern: the renderer's side is always the same — your exact
          characters in a real font file. Only your side of the table changes. That
          is why the verification step is yours, and why every system below names
          the specific check a reader of that language should do.
        </p>

        {/* ③ Name vs date routing */}
        <h2>Which system suits a name, which a date</h2>
        <p>
          Names and dates stress different systems. A name must be identifiable, so
          it favors scripts with an established way to write foreign names; a date is
          numeric or calendrical, so it often should not enter a foreign script at
          all.
        </p>
        <ul>
          <li>
            <strong>Latin</strong> carries both without conversion — any name and any
            date format works as typed.
          </li>
          <li>
            <strong>Greek, Cyrillic, Arabic, Hebrew, Korean</strong> handle names
            well once transliteration is verified; for dates, prefer numerals in the
            recipient's own convention rather than translating the calendar.
          </li>
          <li>
            <strong>Japanese</strong> splits the job: foreign names go in katakana,
            concepts in kanji — decide which before rendering.
          </li>
          <li>
            <strong>Chinese</strong> suits verified single words and short idioms;
            dates as characters require choosing a calendar and format first, which
            is a decision, not a translation.
          </li>
        </ul>
        <p>
          If your wording is a date in numbers, size matters more than script — the
          arm and wrist charts have the measurements:
          <a href="/tattoo-size-chart/arm">arm</a> and{" "}
          <a href="/tattoo-size-chart/wrist#wrist-tattoo-size">wrist</a>.
        </p>

        {/* ④ Page-specific FAQ: per-system verification questions only */}
        <h2>FAQ: the one verification check that matters most</h2>
        <p>
          Every question below is the one verification question that matters for its
          system — the check that catches the most failed tattoos. General how-it-
          works questions live on the generator pages, not here.
        </p>
        <div>
          <h3>Greek: how do I verify sigma and accents before a tattoo?</h3>
          <p>
            Have a Greek reader check the word with final sigma (ς) in its correct
            position and confirm whether you are keeping accents. The generator will
            not place ς for you — it renders the character you brought.
          </p>
          <h3>Cyrillic: what should a Russian reader check first?</h3>
          <p>
            Word boundaries and the е/ё distinction. Handwritten-style transliteration
            often merges or splits words, and ё is frequently dropped — both change
            meaning on skin.
          </p>
          <h3>Arabic: why does machine-translated Arabic fail so often?</h3>
          <p>
            Because automatic translation ignores context and letter connection. An
            Arabic reader must confirm both the meaning and that the characters form
            connected words before the string goes into the generator.
          </p>
          <h3>Hebrew: should the tattoo include vowel points (nikkud)?</h3>
          <p>
            Usually no — everyday Hebrew omits them. Decide deliberately, then bring
            the string with or without points exactly as verified; the renderer adds
            nothing.
          </p>
          <h3>Chinese: how many characters is safe to bring?</h3>
          <p>
            One to four, each verified alone and in combination. A character that
            means one thing alone can mean another in a pair — that combination check
            is the verification step.
          </p>
          <h3>Japanese: who decides between kanji, hiragana and katakana?</h3>
          <p>
            You do, with a Japanese reader, before rendering. Katakana is the default
            for foreign names; switching script after previewing means re-verifying,
            not just restyling.
          </p>
          <h3>Korean: what breaks when Hangul is typed incorrectly?</h3>
          <p>
            The syllable blocks. Korean letters combine into blocks, so a wrong block
            is a wrong word, not a typo. A Korean reader should read the blocks back
            before the string is rendered.
          </p>
          <h3>Latin: does English still need verification?</h3>
          <p>
            Only lightly, but it does: read the exact wording, spelling and
            punctuation back to one other person before exporting. Misspelled English
            is the most common permanent mistake of all.
          </p>
        </div>

        {/* ⑤ Per-system decision guide: 何时用 / 怎么核对 / 常见坑 (增长·2026-12-16) */}
        <h2>每个书写系统：何时用 / 怎么核对 / 常见坑</h2>
        <p>
          八个系统逐个拆开：什么场合用它、渲染前怎么核对、最容易踩的坑各是什么。
          比如走汉字方向，就是典型的{" "}
          <a href="/japanese-tattoo-generator/">kanji tattoo lettering</a>{" "}
          场景——先定脚本，再把核对过的文本带进生成器。
        </p>
        {SYSTEMS.map((s) => {
          const g = GUIDES[s.href];
          return (
            <div key={s.name}>
              <h3>{s.name}</h3>
              <h4>何时用</h4>
              <p>
                {g.when}
                {" "}生成器入口：<a href={s.href}>{g.entry}</a>。
              </p>
              <h4>怎么核对</h4>
              <p>
                {g.check}
                {" "}核对无误后从 <a href={s.href}>{g.entry}</a> 进入渲染与导出。
              </p>
              <h4>常见坑</h4>
              <p>
                {g.pitfall}
                {" "}拿不准就回到 <a href={s.href}>{g.entry}</a> 重渲一版对比。
              </p>
            </div>
          );
        })}
        <p>
          卢恩字母不在这八个系统之列——它是符号与读音并用的独立体系。逐字对照符号含义，
          请看 <a href="/rune-tattoo-meanings">viking rune tattoo letters</a>{" "}
          的参考，再决定是否上墨。
        </p>

        {/* ⑥ Entries into each system's generator */}
        <h2>Direct entries into all eight generators</h2>
        <p>
          Bring your verified text straight in. Each entry opens that system's
          generator, where the font, preview and export tools live:
        </p>
        <ul className="ws-entries">
          {SYSTEMS.map((s) => (
            <li key={s.name}>
              <a href={s.href}>{s.name} tattoo generator</a>
              <span>
                Before you render: {s.verify}. Best fit: {s.fits}
              </span>
            </li>
          ))}
        </ul>
        <p>
          Still choosing a typeface rather than a script? Compare families on the{" "}
          <a href="/lettering-styles/">tattoo lettering styles</a> page, or browse
          letter by letter in the{" "}
          <a href="/tattoo-lettering-alphabet/">tattoo lettering alphabet</a>.
        </p>
      </article>

      <footer className="ws-footer">
        Part of tattooletter.site — free tattoo lettering tools and references.
      </footer>
    </main>
  );
}
