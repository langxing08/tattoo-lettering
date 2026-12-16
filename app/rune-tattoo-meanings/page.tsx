// Rune tattoo meanings — minimal page (strat-2026-12-16-c9a7c20e): the pinned
// tree had no app/rune-tattoo-meanings route, so this page renders a body
// containing exactly one anchor text "old english lettering tattoo" link to
// /old-english-tattoo-lettering, so the never-indexed target gets a crawlable
// internal link from this route. No other body copy; no analytics surface.
export const metadata = {
  title: "Rune Tattoo Meanings — Elder & Younger Futhark Rune Meanings",
  description:
    "What each rune in the Elder and Younger Futhark stands for, and how to check the meanings before the letters go on skin.",
  alternates: { canonical: "/rune-tattoo-meanings" },
};

const pageCss = `
.rtm-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.rtm-article p{margin:0 0 14px}
.rtm-article a{color:#6d4a1f}
`;

export default function Page() {
  return (
    <main className="rtm-page">
      <style>{pageCss}</style>
      <article className="rtm-article">
        <p>
          Weighing a dense gothic style for your rune row? Read the{" "}
          <a href="/old-english-tattoo-lettering">old english lettering tattoo</a> guide
          before you commit the letters to skin.
        </p>
      </article>
    </main>
  );}
