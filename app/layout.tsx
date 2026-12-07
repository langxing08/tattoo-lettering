import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";

export const metadata: Metadata = {
  metadataBase: new URL("https://tattooletter.site"),
  title: "Tattoo Lettering Generator – Free Tattoo Font Styles",
  description:
    "Free tattoo lettering generator: type your text, preview tattoo font styles, copy your favorite lettering, and explore more tattoo fonts.",
};

const footerLinks = [
  { href: "/", label: "Tattoo Lettering Generator" },
  { href: "/gothic-font-generator/", label: "Gothic Font Generator" },
  { href: "/old-english-font-generator/", label: "Old English Font Generator" },
];

const baseStyles = `
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    line-height: 1.65;
    color: #17181c;
    background: #fafafa;
  }
  a { color: inherit; }
  .site-shell { max-width: 46rem; margin: 0 auto; padding-left: 1.25rem; padding-right: 1.25rem; }
  .site-header { border-bottom: 1px solid #e5e5ea; background: #ffffff; }
  .site-header .site-shell {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.5rem;
    padding-top: 1rem;
    padding-bottom: 1rem;
  }
  .site-logo { font-weight: 700; letter-spacing: 0.01em; text-decoration: none; }
  .site-nav { display: flex; gap: 1rem; flex-wrap: wrap; }
  .site-nav a { font-size: 0.875rem; color: #444444; text-decoration: none; }
  .site-nav a:hover { color: #17181c; text-decoration: underline; }
  main { padding-top: 2rem; padding-bottom: 3rem; }
  article h1 { font-size: clamp(1.9rem, 4vw, 2.5rem); line-height: 1.15; margin: 0 0 1rem; }
  article h2 { font-size: 1.35rem; line-height: 1.3; margin: 2.25rem 0 0.75rem; }
  article h3 { font-size: 1.05rem; margin: 1.5rem 0 0.35rem; }
  article p { color: #333333; margin: 0.6rem 0; }
  .lead { font-size: 1.05rem; }
  .style-links {
    list-style: none;
    margin: 1.25rem 0 0;
    padding: 0;
    display: grid;
    gap: 0.75rem;
    grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
  }
  .style-card {
    border: 1px solid #e5e5ea;
    border-radius: 12px;
    background: #ffffff;
    padding: 1rem 1.25rem;
    display: grid;
    gap: 0.25rem;
  }
  .style-card a { font-weight: 700; text-decoration: none; }
  .style-card a:hover { text-decoration: underline; }
  .style-card span { font-size: 0.875rem; color: #555555; }
  .site-footer { border-top: 1px solid #e5e5ea; background: #ffffff; }
  .site-footer .site-shell {
    padding-top: 1.5rem;
    padding-bottom: 1.5rem;
    font-size: 0.875rem;
    color: #555555;
  }
  .site-footer nav { display: flex; gap: 1.25rem; flex-wrap: wrap; margin-bottom: 0.75rem; }
  .site-footer a { text-decoration: none; }
  .site-footer a:hover { text-decoration: underline; }
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <style dangerouslySetInnerHTML={{ __html: baseStyles }} />
        <header className="site-header">
          <div className="site-shell">
            <Link className="site-logo" href="/">
              Tattoo Lettering Generator
            </Link>
            <nav className="site-nav" aria-label="Primary">
              <Link href="/gothic-font-generator/">Gothic Fonts</Link>
              <Link href="/old-english-font-generator/">Old English</Link>
            </nav>
          </div>
        </header>
        <main className="site-shell">{children}</main>
        <footer className="site-footer">
          <div className="site-shell">
            <nav aria-label="Footer">
              {footerLinks.map((link) => (
                <Link key={link.href} href={link.href}>
                  {link.label}
                </Link>
              ))}
            </nav>
            <p>© 2026 tattooletter.site · Free tattoo font tools, no signup required.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
