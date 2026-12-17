// app/favorites/page.tsx — 收藏夹页（change「保存换注册漏斗」第 2 步：收藏夹入口承接）。
// 读取 src/lib/saved-designs.ts 写入的本地快照（免注册、7 天），每条渲染一张卡片：
// 文字 / 字体 / 保存时间 / 剩余天数，并支持逐条删除。空态即注册引导：注册仅需邮箱，
// 注册后保存永久不过期。SSR 安全：localStorage 只在挂载后的 useEffect 里读取，
// 构建期 HTML（designs 仍为 null）与客户端首帧完全一致，不会出现水合错误。
// 本页不新增任何统计标签，也不改动免费复制与 PNG/SVG 下载主流程。
import { useEffect, useState } from "react";
import { getSavedDesigns, removeDesign, SAVED_DESIGNS_TTL_DAYS } from "../../src/lib/saved-designs";
import type { SavedDesign } from "../../src/lib/saved-designs";

export const metadata = {
  title: "Saved Tattoo Designs — Your Favorites | Tattoo Lettering Generator",
  description:
    "Your saved tattoo lettering designs, kept in this browser for 7 days — no account needed. Register with just an email to keep them forever.",
  alternates: { canonical: "/favorites" },
};

const pageCss = `
.favorites-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.favorites-hero h1{font-size:36px;line-height:1.2;margin:0 0 10px}
.favorites-hero p{font-size:17px;color:#4c463a;margin:0}
.favorites-status{margin:26px 0 0;font-size:15px;color:#6b6455}
.favorites-list{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:14px}
.favorites-card{border:1px solid #d9d2c0;border-radius:12px;background:#fffdf6;padding:16px 18px}
.favorites-word{margin:0 0 10px;font-size:30px;line-height:1.25;white-space:pre-wrap;overflow-wrap:anywhere}
.favorites-meta{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:14px;color:#6b6455;margin:0 0 12px}
.favorites-meta strong{color:#4c463a;font-weight:600}
.favorites-days{color:#6d4a1f;font-weight:700}
.favorites-del{appearance:none;border:1px solid #d9d2c0;border-radius:8px;background:#fffdf6;padding:8px 14px;font-size:14px;font-weight:700;color:#8c2f22;cursor:pointer}
.favorites-del:hover{border-color:#8c2f22}
.favorites-more{margin:18px 0 0;font-size:15px}
.favorites-more a{color:#6d4a1f;font-weight:700;text-decoration:none}
.favorites-more a:hover{text-decoration:underline}
.favorites-banner{margin:22px 0 0;border:1px solid #e4d7ba;border-radius:12px;background:#fdf6e3;padding:14px 16px;font-size:15px;color:#4c463a}
.favorites-banner strong{color:#1c1a16}
.favorites-empty{margin:14px 0 0;border:1px dashed #c9bfa3;border-radius:12px;background:#fffdf6;padding:24px 20px}
.favorites-empty h2{font-size:21px;margin:0 0 8px}
.favorites-empty p{margin:0 0 10px;font-size:15px;color:#4c463a}
.favorites-signup{margin:18px 0 0;border-top:1px solid #e4d7ba;padding-top:14px}
.favorites-signup h3{font-size:17px;margin:0 0 6px}
.favorites-cta{display:inline-block;margin-top:8px;padding:12px 20px;border-radius:10px;background:#1c1a16;color:#f7f3e8;font-weight:700;text-decoration:none}
.favorites-cta:hover{opacity:.9}
.favorites-footer{margin-top:44px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
@media(max-width:560px){.favorites-hero h1{font-size:29px}.favorites-word{font-size:24px}}
`;

const DAY_MS = 24 * 60 * 60 * 1000;

// 只在挂载后（useEffect 写入 state 之后）对卡片调用：en-US 日期格式化与剩余天数
// 倒计时不会出现在构建期 HTML 里，避免服务端/客户端 locale 或时钟差异造成水合不一致。
function formatDate(iso: string): string {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return "";
  return new Date(t).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function remainingDaysLabel(design: SavedDesign): string {
  const t = Date.parse(design.expiresAt);
  if (Number.isNaN(t)) return "Expires soon";
  const days = Math.max(0, Math.ceil((t - Date.now()) / DAY_MS));
  if (days <= 0) return "Expires today";
  return days === 1 ? "1 day left" : `${days} days left`;
}

export default function Page() {
  // null = 尚未挂载（构建期与客户端首帧共用此状态）；[] = 已读取且为空。
  const [designs, setDesigns] = useState<SavedDesign[] | null>(null);

  useEffect(() => {
    setDesigns(getSavedDesigns());
  }, []);

  function handleDelete(id: string) {
    if (removeDesign(id)) {
      setDesigns((prev) => (prev ? prev.filter((d) => d.id !== id) : prev));
    }
  }

  return (
    <main className="favorites-page">
      <style>{pageCss}</style>

      <header className="favorites-hero">
        <h1>Your saved tattoo designs</h1>
        <p>
          Designs you save from the generator stay in this browser for {SAVED_DESIGNS_TTL_DAYS} days —
          no account needed. Come back within a week and they are still here.
        </p>
      </header>

      {designs === null ? (
        <p className="favorites-status">Checking this browser for saved designs…</p>
      ) : designs.length > 0 ? (
        <div className="favorites-body">
          <p className="favorites-status">
            {designs.length} saved design{designs.length === 1 ? "" : "s"}, newest first — stored only in this browser.
          </p>
          <ul className="favorites-list">
            {designs.map((design) => (
              <li key={design.id} className="favorites-card">
                <p className="favorites-word">{design.text}</p>
                <div className="favorites-meta">
                  <span>
                    <strong>Font:</strong> {design.font ? design.font : "Generator default"}
                  </span>
                  {design.style ? (
                    <span>
                      <strong>Style:</strong> {design.style}
                    </span>
                  ) : null}
                  <span>
                    <strong>Saved:</strong> {formatDate(design.createdAt)}
                  </span>
                  <span className="favorites-days">{remainingDaysLabel(design)}</span>
                </div>
                <button
                  type="button"
                  className="favorites-del"
                  onClick={() => handleDelete(design.id)}
                  aria-label={`Delete saved design: ${design.text}`}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
          <p className="favorites-more">
            <a href="/#lettering-generator">Open the generator to save another design</a>
          </p>
          <p className="favorites-banner">
            <strong>Want these forever?</strong> Registration takes only an email address — account saves
            never expire, while these local saves disappear after {SAVED_DESIGNS_TTL_DAYS} days.
          </p>
        </div>
      ) : (
        <section className="favorites-empty">
          <h2>No saved designs yet</h2>
          <p>
            Type your name in the generator and press Save — the design is kept in this browser
            for 7 days. No account, no watermark, and the free copy plus PNG or SVG downloads
            stay exactly the same.
          </p>
          <div className="favorites-signup">
            <h3>Keep your designs forever — free</h3>
            <p>
              Registration needs only an email address. With an account, saves stop expiring
              after 7 days and become permanent instead of living in a single browser.
            </p>
          </div>
          <a className="favorites-cta" href="/#lettering-generator">
            Open the tattoo lettering generator
          </a>
        </section>
      )}

      <footer className="favorites-footer">
        Part of tattooletter.site — free tattoo lettering tools and references.
      </footer>
    </main>
  );
}
