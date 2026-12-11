// Tattoo lettering alphabet — reference page for reading letterforms A to Z
// across the classic tattoo style families. Change 增长·12-11 adds the "Keep
// exploring" link module so this page passes internal links to the two new
// pages (/tattoo-design-generator and /tattoo-design-font-generator). No
// analytics or event surface is involved.
export const metadata = {
  title: "Tattoo Lettering Alphabet — A to Z Across Classic Tattoo Styles",
  description:
    "How to read a tattoo lettering alphabet: script, Old English, classic serif and typewriter letterforms from A to Z, the letter pairs that need extra care, and free tools to type your own wording and see the full alphabet applied.",
  alternates: { canonical: "/tattoo-lettering-alphabet" },
};

const pageCss = `
.tla-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.tla-hero h1{font-size:40px;line-height:1.15;margin:0 0 12px}
.tla-hero p{font-size:18px;color:#4c463a;margin:0}
.tla-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.tla-article p{margin:0 0 14px}
.tla-article ul{margin:0 0 16px;padding-left:22px}
.tla-article li{margin:0 0 8px}
.tla-article a{color:#6d4a1f}
.tla-chars{margin:0 0 16px;padding:12px 16px;border:1px solid #d9d2c0;border-radius:10px;background:#fffdf6;list-style:none}
.tla-chars li{margin:0 0 6px;font-size:15px}
.tla-chars li:last-child{margin-bottom:0}
.tla-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
.tla-footer a{color:#6d4a1f}
`;

export default function Page() {
  return (
    <main className="tla-page">
      <style>{pageCss}</style>

      <header className="tla-hero">
        <h1>Tattoo Lettering Alphabet</h1>
        <p>
          Every tattoo style family has its own take on A to Z. Learn how each alphabet behaves,
          which letters cause trouble, and how to test your exact wording before it becomes
          permanent.
        </p>
      </header>

      <article className="tla-article">
        <h2>How to read a tattoo alphabet chart</h2>
        <p>
          An alphabet chart shows one style family drawn from A to Z — capitals and lowercase side
          by side. Reading it well means more than picking pretty letters: check how capitals and
          lowercase differ, how wide each letter runs, and how the letters connect. Two words can
          share the same alphabet and still read completely differently once length, case and
          spacing change.
        </p>

        <h2>The script alphabet</h2>
        <p>
          Script alphabets are built around connected lowercase strokes with dramatic capital
          swashes. Watch the join points: letters such as b, o, v and w finish with exit strokes
          designed to flow into the next character, so spacing them out breaks the word apart.
          Double letters like tt and ll need deliberate crosses and loops, and words ending in y or
          g carry long descender tails that need clear space below.
        </p>

        <h2>The Old English alphabet</h2>
        <p>
          Blackletter alphabets are dense, vertical and uniformly capitalized in most tattoo work.
          Problem pairs to check on a chart before you commit: I next to J, T next to F, and any run
          of M, N and H — at small sizes the vertical strokes merge and the word becomes unreadable.
          Old English rewards short words and larger placements such as the chest, forearm or thigh.
        </p>

        <h2>Serif and typewriter alphabets</h2>
        <p>
          Classic serif alphabets — Roman capitals with fine entry strokes — are the most timeless
          and the most legible at every size, which is why they pair so well around existing work.
          Typewriter alphabets trade ornament for clarity: even-width letters, big counters and
          stencil-flavored breaks that stay readable at tiny sizes, ideal for dates, coordinates and
          single words on fingers or behind the ear.
        </p>

        <h2>Letter pairs that always need a test</h2>
        <ul>
          <li>Double letters (tt, ll, ss, oo) — loops and crosses can collide in script styles.</li>
          <li>M, N, W, U sequences — dense in Old English, minimal in typewriter.</li>
          <li>Kerning pairs such as AV, TA and ry — one chart row rarely shows them joined.</li>
          <li>
            Descenders and ascenders (g, j, y, f, h) — they define how much vertical room the piece
            needs.
          </li>
        </ul>

        <h2>See the whole alphabet applied to your wording</h2>
        <p>
          The fastest way to judge an alphabet is on your own letters. Type your name or phrase into
          the{" "}
          <a href="/tattoo-design-generator/">tattoo design generator</a>, switch between style
          presets and watch every character redraw in real tattoo fonts. For help choosing between
          alphabets, the{" "}
          <a href="/tattoo-design-font-generator/">tattoo design font generator</a> guide covers
          size, spacing and placement fit in detail.
        </p>

        <h2>The Greek tattoo alphabet</h2>
        <p>
          A greek tattoo alphabet works well for wording you want to keep semi-private: the letters
          are real and readable to anyone who knows the script, but unfamiliar to most passers-by.
          Read the chart capital by capital and note two traps — sigma has a final form (ς) used
          only at the end of a word, and no Greek letter maps cleanly onto the English c, j, q or w
          sounds, so transliterate those deliberately instead of guessing.
        </p>
        <ul className="tla-chars">
          <li>Α α — Alpha · Β β — Beta · Γ γ — Gamma · Δ δ — Delta · Ε ε — Epsilon</li>
          <li>Ζ ζ — Zeta · Η η — Eta · Θ θ — Theta · Ι ι — Iota · Κ κ — Kappa</li>
          <li>Λ λ — Lambda · Μ μ — Mu · Ν ν — Nu · Ξ ξ — Xi · Ο ο — Omicron · Π π — Pi</li>
          <li>Ρ ρ — Rho · Σ σ/ς — Sigma · Τ τ — Tau · Υ υ — Upsilon · Φ φ — Phi</li>
          <li>Χ χ — Chi · Ψ ψ — Psi · Ω ω — Omega</li>
        </ul>
        <p>
          See it live: open the <a href="/tattoo-design-generator/">tattoo design generator</a>,
          type your word, and the Greek script renders in real tattoo fonts — copy the result or
          download a PNG for your artist.
        </p>

        <h2>How to choose Chinese tattoo letters</h2>
        <p>
          Chinese tattoo letters are whole characters, not an A-to-Z — each hanzi carries a
          meaning, so the first check is translation, not style. Decide between traditional and
          simplified forms (traditional is the more common pick for tattoos and reads closer to
          calligraphy), keep it to one or two characters, and confirm the meaning with a native
          reader before you commit: a character can look elegant and still not say what you think
          it says.
        </p>
        <ul className="tla-chars">
          <li>爱 love · 力 strength · 龙 dragon · 凤 phoenix · 心 heart · 梦 dream</li>
          <li>福 fortune · 和 harmony · 勇 courage · 家 family · 缘 fate · 道 way</li>
        </ul>
        <p>
          Preview the characters in real tattoo fonts with the{" "}
          <a href="/tattoo-design-generator/">tattoo design generator</a> — type the hanzi or the
          romanized word, switch styles, and download the PNG once it reads right.
        </p>

        <h2>Japanese kanji and kana</h2>
        <p>
          Kanji tattoo characters borrow the meaning-bearing Chinese characters but are read in
          Japanese, and they sit alongside two native syllabaries: hiragana (rounded, flowing) and
          katakana (angular, used for foreign words). The common trap is picking kanji for a word
          you only know in English — the same meaning can have several kanji with different
          nuance, and a character read one way in Chinese reads another in Japanese. If you want
          the sound of your name rather than its meaning, katakana is the safe route.
        </p>
        <ul className="tla-chars">
          <li>漢字 kanji · 夢 dream · 龍 dragon · 心 heart · 力 strength · 美 beauty</li>
          <li>Hiragana: あ い う え お · か き く け こ · さ し す せ そ</li>
          <li>Katakana: ア イ ウ エ オ · カ キ ク ケ コ · サ シ ス セ ソ</li>
        </ul>
        <p>
          Take your pick to the <a href="/tattoo-design-generator/">tattoo design generator</a>:
          type the word once and every kana or kanji rendering updates live before you export.
        </p>

        <h2>Korean tattoo letters (Hangul)</h2>
        <p>
          Korean tattoo letters come from Hangul, a featural alphabet where consonant and vowel
          signs stack into square syllable blocks. That block structure makes Hangul unusually tidy
          for tattoos: a name breaks into a handful of even blocks that align well in a single
          line. Always write your word in syllable blocks rather than isolated jamo — a lone
          consonant or vowel is not a readable letter on its own.
        </p>
        <ul className="tla-chars">
          <li>Consonants: ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅅ ㅇ ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ</li>
          <li>Vowels: ㅏ ㅑ ㅓ ㅕ ㅗ ㅛ ㅜ ㅠ ㅡ ㅣ</li>
          <li>Sample blocks: 사 랑 love · 희 망 hope · 자 유 freedom · 행 복 happiness</li>
        </ul>
        <p>
          Render your blocks with the <a href="/tattoo-design-generator/">tattoo design
          generator</a> and check the balance of each syllable at your real placement size.
        </p>

        <h2>Arabic tattoo letters and connected writing</h2>
        <p>
          Arabic tattoo letters read right to left and connect: most letters change shape depending
          on whether they sit at the start, middle or end of a word, so an Arabic phrase must be
          written with its joined forms — never assembled from isolated chart characters. Have a
          native reader confirm both the spelling and the direction before the appointment, because
          a mirrored or disjointed phrase is the most common Arabic tattoo failure.
        </p>
        <ul className="tla-chars">
          <li>ا ب ت ث ج ح خ د ذ ر ز س ش (read right to left)</li>
          <li>ص ض ط ظ ع غ ف ق ك ل م ن ه و ي</li>
          <li>Joined forms of bāʼ: بـ initial · ـبـ medial · ـب final</li>
        </ul>
        <p>
          Preview the connected script in the <a href="/tattoo-design-generator/">tattoo design
          generator</a> to see how the joins read as one line at tattoo size.
        </p>

        <h2>Viking rune tattoo letters and what they really mean</h2>
        <p>
          Viking rune tattoo letters use the Elder Futhark, a 24-rune alphabet, transliterated
          below. Treat the popular "rune meaning" lists online with suspicion — most of the
          single-word meanings attached to runes today are modern invention, and the honest use is
          a letter-for-letter transliteration of your word. Two gaps to plan around: there is no
          Elder Futhark rune for the English letter q, and the ᚦ rune covers the th sound.
        </p>
        <ul className="tla-chars">
          <li>ᚠ f · ᚢ u · ᚦ th · ᚨ a · ᚱ r · ᚲ k · ᚷ g · ᚹ w · ᚺ h · ᚾ n · ᛁ i · ᛃ j</li>
          <li>ᛇ ei · ᛈ p · ᛉ z · ᛊ s · ᛏ t · ᛒ b · ᛖ e · ᛗ m · ᛚ l · ᛜ ng · ᛞ d · ᛟ o</li>
        </ul>
        <p>
          See your name spelled rune by rune in the <a href="/tattoo-design-generator/">tattoo
          design generator</a> before you commit — transliterations read differently once drawn.
        </p>

        <h2>How to read an ambigram</h2>
        <p>
          An ambigram is a word drawn so it keeps its meaning when flipped — rotated 180 degrees,
          mirrored, or read as two different words from two angles. Not every word works: good
          candidates are short words built from pairs that rotate or mirror into each other, and
          the honest test is letter by letter. Check every flip position; if a single rotated
          letter breaks, the whole design breaks.
        </p>
        <ul className="tla-chars">
          <li>Rotation pairs: n↔u · d↔p · b↔q · m↔w · 6↔9</li>
          <li>Good candidates: single words under 7 letters, two-word flips like love·hate</li>
        </ul>
        <p>
          Sketch the flip in the <a href="/tattoo-design-generator/">tattoo design generator</a>
          first, then let a professional lettering artist bend the strokes into a true ambigram.
        </p>

        <h2>Type your word and try every writing system</h2>
        <p>
          Charts tell you the characters; the on-site preview tells you how they wear. This tattoo
          lettering alphabet now covers seven writing systems, and each section above hands off to
          the same tool: type your word or date once in the{" "}
          <a href="/tattoo-design-generator/">tattoo design generator</a>, switch between scripts
          and styles, and watch the letters redraw live in real tattoo fonts. When it reads right,
          copy the text or download the PNG and take it straight to your artist.
        </p>
        <p>
          Torn between systems? Compare the classic style families side by side on the{" "}
          <a href="/lettering-styles/">lettering styles</a> page first.
        </p>

        <h2>Keep exploring tattoo lettering</h2>
        <ul>
          <li>
            Open the <a href="/tattoo-design-generator/">tattoo design generator</a> to render your
            exact wording and export a print-ready file.
          </li>
          <li>
            Read the <a href="/tattoo-design-font-generator/">tattoo design font generator</a> guide
            for a full walkthrough on matching typefaces to placement and skin.
          </li>
          <li>
            Browse more <a href="/lettering-styles/">lettering styles</a> with examples for every
            family.
          </li>
          <li>
            Need plain-text fonts too? Try the{" "}
            <a href="/tattoo-font-generator-copy-and-paste/">tattoo font generator (copy and paste)</a>.
          </li>
        </ul>
      </article>

      <footer className="tla-footer">
        Part of tattooletter.site — free tattoo lettering tools and references. <a href="/">Back to home</a>.
      </footer>
    </main>
  );
}
