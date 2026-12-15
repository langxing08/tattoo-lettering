import type { CSSProperties } from "react";

// Site-wide footer.
// The SaaSLineup badge is a required directory-listing badge for the owner:
// exact destination URL (with ?ref=badge), exact badge image, alt text
// "Featured on SaaSLineup", fixed 182x46 size, and a dofollow link
// (i.e. no "nofollow" token) so the directory listing counts the link.

const SAASLINEUP_BADGE_URL =
  "https://saaslineup.com/product/tattoo-lettering-generator?ref=badge";
const SAASLINEUP_BADGE_IMAGE =
  "https://saaslineup.com/badge/tattoo-lettering-generator.svg";

const footerStyle: CSSProperties = {
  marginTop: "4rem",
  borderTop: "1px solid #e6e6e6",
  padding: "2rem 1.5rem",
  textAlign: "center",
  fontSize: "0.875rem",
  color: "#555",
};
const navStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: "1.25rem",
  justifyContent: "center",
  marginBottom: "1.25rem",
};
const linkStyle: CSSProperties = { color: "#555" };
const badgeWrapperStyle: CSSProperties = { margin: "0 0 1rem" };
const copyrightStyle: CSSProperties = { margin: 0 };

export default function SiteFooter() {
  return (
    <footer style={footerStyle}>
      <nav aria-label="Footer" style={navStyle}>
        <a href="/" style={linkStyle}>
          Tattoo Lettering Generator
        </a>
        <a href="/old-english-tattoo-lettering/" style={linkStyle}>
          Old English Lettering
        </a>
        <a href="/fine-line-tattoo-lettering" style={linkStyle}>
          Fine Line Tattoo Lettering
        </a>
      </nav>
      <p style={badgeWrapperStyle}>
        <a
          href={SAASLINEUP_BADGE_URL}
          rel="dofollow"
          aria-label="Featured on SaaSLineup"
        >
          <img
            src={SAASLINEUP_BADGE_IMAGE}
            alt="Featured on SaaSLineup"
            width={182}
            height={46}
            loading="lazy"
            decoding="async"
          />
        </a>
      </p>
      <p style={copyrightStyle}>
        © {new Date().getFullYear()} tattooletter.site — tattoo lettering
        generator for gothic, blackletter and script fonts.
      </p>
    </footer>
  );
}
