// legal-md.mjs — convert 墨盾 legal-pages/*.md (v0 定稿) into .prose article inner HTML.
// 排版装配 only: markdown structure → existing .prose markup. 条款文字逐字保留，不做任何改写。
// Supported subset (as authored by modun): H1 (page title, consumed by prosePage),
// "## X" → <h3>, blank-line-separated paragraphs, "- " bullet lists,
// [text](url) links, **bold**. No other markdown is expected in these files.

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// inline markdown → HTML (input must already be HTML-escaped)
function inline(md) {
  return md
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

export function legalInner(mdText) {
  const lines = mdText.split(/\r?\n/);
  const out = [];
  let ul = null;      // open <ul> buffer
  let para = [];      // open paragraph buffer (consecutive plain lines)
  let seenH1 = false;
  let firstPara = true;

  const flushUl = () => { if (ul) { out.push('<ul>' + ul.join('\n') + '</ul>'); ul = null; } };
  const flushPara = () => {
    if (!para.length) return;
    const text = para.join(' ');
    // first body paragraph of modun's pages is the "Last updated" line → meta-line styling
    if (firstPara && /^Last updated:/.test(text)) {
      out.push('<p class="meta-line">' + inline(escapeHtml(text)) + '</p>');
      firstPara = false;
    } else {
      out.push('<p>' + inline(escapeHtml(text)) + '</p>');
    }
    para = [];
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { flushUl(); flushPara(); continue; }
    if (/^#\s+/.test(line) && !seenH1) { seenH1 = true; flushUl(); flushPara(); continue; } // H1 rendered by prosePage
    if (/^##\s+/.test(line)) {
      flushUl(); flushPara();
      out.push('<h3>' + inline(escapeHtml(line.replace(/^##\s+/, ''))) + '</h3>');
      continue;
    }
    if (/^-\s+/.test(line)) {
      flushPara();
      if (!ul) ul = [];
      ul.push('<li>' + inline(escapeHtml(line.replace(/^-\s+/, ''))) + '</li>');
      continue;
    }
    flushUl();
    para.push(line);
  }
  flushUl();
  flushPara();
  return out.join('\n');
}

// plain-text form of an md body line, for verification (strip md syntax the converter expands)
export function mdLineText(line) {
  return line
    .replace(/^#\s+/, '')
    .replace(/^##\s+/, '')
    .replace(/^-\s+/, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .trim();
}
