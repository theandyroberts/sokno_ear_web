import * as React from "react";

/**
 * Tiny two-colour marks that sit in front of a story's links (Andy, 2026-12-16:
 * the source links "run together and look more like footnotes"). Each is drawn in
 * the Ear's ink and rust only. They started at 1em, the label's own height, but at
 * that size Andy could not tell what they were, so they run at twice the label font
 * (2em), centred on the line of text beside them.
 *
 *  • Instagram — the rounded frame in ink, the lens and the dot in rust
 *  • web       — a globe: the ring in ink, equator and meridian in rust
 *  • share     — three joined nodes: the links in ink, the nodes in rust
 */
const INK = "var(--ink-black)";
const RUST = "var(--rust)";

const base: React.CSSProperties = {
  width: "2em",
  height: "2em",
  verticalAlign: "middle",
  marginRight: "0.5em",
  flex: "none",
  display: "inline-block",
};

type IconProps = { style?: React.CSSProperties };

function Svg({ style, children }: IconProps & { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false" style={{ ...base, ...style }}>
      {children}
    </svg>
  );
}

export function InstagramIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="1.6" y="1.6" width="12.8" height="12.8" rx="3.6" fill="none" stroke={INK} strokeWidth="1.7" />
      <circle cx="8" cy="8" r="2.9" fill="none" stroke={RUST} strokeWidth="1.7" />
      <circle cx="11.6" cy="4.4" r="1.05" fill={RUST} />
    </Svg>
  );
}

export function WebIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="8" cy="8" r="6.4" fill="none" stroke={INK} strokeWidth="1.7" />
      <path d="M1.9 8h12.2M8 1.7c-2.5 2.3-2.5 10.3 0 12.6M8 1.7c2.5 2.3 2.5 10.3 0 12.6" fill="none" stroke={RUST} strokeWidth="1.5" strokeLinecap="round" />
    </Svg>
  );
}

export function ShareIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12.2 3.4 3.9 7.9M3.9 8.3l8.3 4.5" fill="none" stroke={INK} strokeWidth="1.7" />
      <circle cx="12.3" cy="3.1" r="2.3" fill={RUST} />
      <circle cx="3.7" cy="8.1" r="2.3" fill={RUST} />
      <circle cx="12.3" cy="13" r="2.3" fill={RUST} />
    </Svg>
  );
}

/** The mark for an outbound link: Instagram's own for an Instagram URL, the globe for any other site. */
export function LinkIcon({ url, style }: { url: string } & IconProps) {
  return /(^|\.)instagram\.com\//i.test(url) ? <InstagramIcon style={style} /> : <WebIcon style={style} />;
}
