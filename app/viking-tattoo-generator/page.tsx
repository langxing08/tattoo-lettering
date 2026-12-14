import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Viking & Rune Tattoo Generator — Elder & Younger Futhark',
  description:
    'Convert your words into Elder Futhark, Younger Futhark, long-branch and short-twig runes, then preview and compare the styles before you ink.',
};

const styles = [
  {
    id: 'elder-futhark',
    name: 'Elder Futhark',
    note: 'The oldest runic row — the classic choice for name and word tattoos.',
  },
  {
    id: 'younger-futhark',
    name: 'Younger Futhark',
    note: 'The historical Viking Age row with long-branch and short-twig variants.',
  },
  {
    id: 'dotted',
    name: 'Dotted runes',
    note: 'Added dots separate similar sounds, useful for modern names.',
  },
];

export default function VikingTattooGeneratorPage() {
  return (
    <main>
      <h1>Viking &amp; Rune Tattoo Generator</h1>
      <p>
        Type a word or a name and render it in real runic rows. The mapping below is a
        letter-for-letter conversion, never a translation: runes stand for sounds and
        letters, not for meanings.
      </p>

      <section id="generator">
        <h2>Render your text in runes</h2>
        <div
          id="tool"
          data-tool="lettering"
          data-runes="true"
          /* src/runes.js exposes window.tlgRunes and re-renders this tool per style */
        />
        <p>
          Pick a row to see your text letter by letter. Elder Futhark covers 24 runes;
          Younger Futhark reuses some runes for several sounds, which is why dotted
          variants exist for modern words.
        </p>
      </section>

      <section id="styles">
        <h2>Which runic row fits your tattoo</h2>
        <ul>
          {styles.map((s) => (
            <li key={s.id}>
              <strong>{s.name}</strong> — {s.note}
            </li>
          ))}
        </ul>
      </section>

      <section id="meanings">
        <h2>What your runes actually say</h2>
        <p>
          Each rune in the rows above carries its own story — some stood for gods, some
          for values like travel or growth. Before you commit a runic tattoo, read the{' '}
          <Link href="/rune-tattoo-meanings">rune tattoo meanings</Link> guide so you
          know exactly which symbols end up on your skin and why.
        </p>
        <p>
          Remember: a runic conversion changes how a word looks, not what it means. If
          you want a symbol chosen for its meaning rather than its letter value, start
          from the individual rune meanings instead.
        </p>
      </section>

      <section id="before-you-ink">
        <h2>Before you ink</h2>
        <p>
          Runes were carved in straight strokes, so keep lines clean and letters
          separated. Compare your rendered text in at least two rows, screenshot the
          version you like, and bring the exact character output to your tattoo artist
          rather than a redrawn approximation.
        </p>
      </section>
    </main>
  );
}
