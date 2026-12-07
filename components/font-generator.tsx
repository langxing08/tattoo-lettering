"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

export type FontStyle = {
  id: string;
  name: string;
  family: string;
  weight: number;
  note: string;
};

export type FontGeneratorProps = {
  label: string;
  buttonLabel: string;
  hint: string;
  toast: string;
  styles: FontStyle[];
};

const generatorStyles = `
  .font-generator { border: 1px solid #e5e5ea; border-radius: 12px; background: #ffffff; padding: 1.25rem; display: grid; gap: 1rem; }
  .font-generator label { display: block; font-weight: 600; font-size: 0.9rem; margin-bottom: 0.375rem; }
  .font-generator input { width: 100%; padding: 0.7rem 0.9rem; font-size: 1rem; border: 1px solid #cfcfd6; border-radius: 8px; }
  .font-generator input:focus { outline: 2px solid #17181c; outline-offset: 1px; }
  .font-generator .actions { margin-top: 0.75rem; }
  .font-generator .primary { padding: 0.65rem 1.25rem; font-size: 1rem; font-weight: 700; border: 0; border-radius: 8px; background: #17181c; color: #ffffff; cursor: pointer; }
  .font-generator .primary:hover { background: #2e3038; }
  .font-generator .hint { font-size: 0.875rem; color: #666666; margin: 0; }
  .font-generator .results { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.75rem; }
  .font-generator .result { border: 1px solid #e5e5ea; border-radius: 10px; padding: 0.9rem 1rem; display: grid; grid-template-columns: 1fr auto; gap: 0.5rem 1rem; align-items: center; }
  .font-generator .preview { grid-column: 1 / -1; font-size: 1.9rem; line-height: 1.25; overflow-wrap: anywhere; }
  .font-generator .meta { display: grid; }
  .font-generator .meta small { color: #666666; font-size: 0.75rem; }
  .font-generator .result button { padding: 0.45rem 1rem; font-size: 0.875rem; font-weight: 600; border: 1px solid #17181c; border-radius: 8px; background: #ffffff; color: #17181c; cursor: pointer; }
  .font-generator .result button:hover { background: #f0f0f4; }
  .font-generator .toast { margin: 0; padding: 0.6rem 0.9rem; border-radius: 8px; background: #e7f6ec; color: #116636; font-size: 0.9rem; }
`;

export default function FontGenerator({
  label,
  buttonLabel,
  hint,
  toast,
  styles,
}: FontGeneratorProps) {
  const [text, setText] = useState("");
  const [results, setResults] = useState<FontStyle[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimer.current !== null) {
        window.clearTimeout(toastTimer.current);
      }
    };
  }, []);

  function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResults(text.trim() ? styles : []);
    setCopiedId(null);
  }

  async function copyResult(style: FontStyle) {
    try {
      await navigator.clipboard.writeText(text.trim());
      setCopiedId(style.id);
      if (toastTimer.current !== null) {
        window.clearTimeout(toastTimer.current);
      }
      toastTimer.current = window.setTimeout(() => {
        setCopiedId(null);
      }, 3000);
    } catch {
      // Clipboard API unavailable or denied: keep the preview visible so the
      // visitor can still copy the lettering manually.
    }
  }

  return (
    <section className="font-generator" aria-label="Tattoo font generator">
      <style dangerouslySetInnerHTML={{ __html: generatorStyles }} />
      <form onSubmit={generate}>
        <label htmlFor="generator-text">{label}</label>
        <input
          id="generator-text"
          name="text"
          type="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Your name, word, or date"
          autoComplete="off"
        />
        <div className="actions">
          <button type="submit" className="primary">
            {buttonLabel}
          </button>
        </div>
      </form>
      <p className="hint">{hint}</p>
      {results.length > 0 ? (
        <ul className="results">
          {results.map((style) => (
            <li className="result" key={style.id}>
              <span
                className="preview"
                style={{ fontFamily: style.family, fontWeight: style.weight }}
              >
                {text.trim()}
              </span>
              <span className="meta">
                <strong>{style.name}</strong>
                <small>{style.note}</small>
              </span>
              <button type="button" onClick={() => copyResult(style)}>
                Copy
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <div role="status" aria-live="polite">
        {copiedId !== null ? <p className="toast">{toast}</p> : null}
      </div>
    </section>
  );
}
