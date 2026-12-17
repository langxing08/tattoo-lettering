// FavoritesEntry.tsx — 收藏夹统一入口小组件（change「保存换注册漏斗」第 2 步）。
// 客户端组件：挂载后经 src/lib/saved-designs.ts 的 getSavedDesigns() 读取本地保存数，
// 有保存时在入口上显示「N saved」计数（storage / visibilitychange 时刷新）；无保存或
// SSR 首屏只显示入口链接本身，服务端与首次客户端渲染一致，无 hydration 风险。
// 链接固定指向 /favorites（收藏夹页由同 change 的兄弟任务提供）。本组件只做入口与
// 计数展示：不写存储、不发统计事件、不改任何宿主页面的主体内容。
"use client";

import { useEffect, useState } from "react";
import { getSavedDesigns } from "../lib/saved-designs";

// 样式沿用站内既有视觉令牌（#d9d2c0 边框 / #fffdf6 底 / #6b6455 弱化文字），
// 字体随宿主页面继承；类名带 tlg- 前缀避免与各页面自身样式冲突。
const favCss = `
.tlg-fav-entry{margin:18px 0 4px}
.tlg-fav-link{display:inline-flex;align-items:center;gap:8px;padding:10px 16px;border:1px solid #d9d2c0;border-radius:10px;background:#fffdf6;color:#1c1a16;font-weight:700;font-size:15px;line-height:1.4;text-decoration:none}
.tlg-fav-link:hover{text-decoration:underline}
.tlg-fav-count{font-weight:400;font-size:13px;color:#6b6455}
`;

export default function FavoritesEntry() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const refresh = () => setCount(getSavedDesigns().length);
    refresh();
    window.addEventListener("storage", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  return (
    <div className="tlg-fav-entry">
      <style>{favCss}</style>
      <a className="tlg-fav-link" href="/favorites">
        <span aria-hidden="true">♥</span> Saved designs
        {count > 0 ? (
          <span className="tlg-fav-count">· {count} saved</span>
        ) : null}
      </a>
    </div>
  );
}
