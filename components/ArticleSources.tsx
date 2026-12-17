import * as React from "react";
import type { Source } from "@/lib/schema";
import { LinkIcon } from "@/components/LinkIcons";

// Attribution line at the foot of an article. Sources with a url render as links,
// each led by a tiny ink-and-rust mark (Instagram's glyph or a globe) so the row reads
// as links rather than footnotes (Andy, 2026-12-16); sources without one render as
// plain credit text (e.g. "Info from A. Roberts").
export function ArticleSources({ sources }: { sources?: Source[] }) {
  if (!sources || sources.length === 0) return null;
  return (
    <div
      style={{
        marginTop: "var(--space-4)",
        paddingTop: "10px",
        borderTop: "var(--border-hair) solid var(--paper-edge)",
        fontFamily: "var(--font-label)",
        fontSize: "var(--label-sm)",
        letterSpacing: "var(--tracking-label-tight)",
        textTransform: "uppercase",
        color: "var(--ink-faded)",
        display: "flex",
        flexWrap: "wrap",
        gap: "5px 14px",
        alignItems: "baseline",
      }}
    >
      <span style={{ color: "var(--rust)" }}>{sources.length > 1 ? "Sources" : "Source"}:</span>
      {sources.map((s, i) => (
        <React.Fragment key={i}>
          {s.url ? (
            <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ color: "var(--link)", whiteSpace: "normal" }}>
              <LinkIcon url={s.url} />
              {s.label}
            </a>
          ) : (
            <span>{s.label}</span>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
