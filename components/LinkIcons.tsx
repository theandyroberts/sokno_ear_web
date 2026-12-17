import * as React from "react";

/**
 * The marks that sit in front of a story's links (Andy, 2026-12-16: the source
 * links "run together and look more like footnotes"). The first cut was three
 * hand-coded SVGs; Andy found them "simplistic and bland", so these are engravings
 * made in ChatGPT in the Ear's own style, cut off their cream paper and two-toned
 * in ink and rust by scripts/link-icons.py (prompts in content/link-icons.art.json):
 *
 *  • Instagram — the rounded frame in ink, the lens and the dot in rust
 *  • web       — a hatched globe with a rust equator and meridian
 *  • share     — three rust discs joined by two ink bars
 *
 * Each runs at 4.3em of the label font, about 52 px, the middle size on the contact
 * sheet Andy picked from (1em was too small to tell apart, 2em still too small to
 * enjoy), centred on the line of text beside it; the PNGs are 160 px so they stay
 * crisp on a retina screen.
 */
const base: React.CSSProperties = {
  width: "4.3em",
  height: "4.3em",
  verticalAlign: "middle",
  marginRight: "0.5em",
  flex: "none",
  display: "inline-block",
};

type IconProps = { style?: React.CSSProperties };

function Mark({ src, style }: IconProps & { src: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" aria-hidden="true" width={160} height={160} style={{ ...base, ...style }} />;
}

export function InstagramIcon(props: IconProps) {
  return <Mark src="/assets/icons/link-instagram.png" {...props} />;
}

export function WebIcon(props: IconProps) {
  return <Mark src="/assets/icons/link-web.png" {...props} />;
}

export function ShareIcon(props: IconProps) {
  return <Mark src="/assets/icons/link-share.png" {...props} />;
}

/** The mark for an outbound link: Instagram's own for an Instagram URL, the globe for any other site. */
export function LinkIcon({ url, style }: { url: string } & IconProps) {
  return /(^|\.)instagram\.com\//i.test(url) ? <InstagramIcon style={style} /> : <WebIcon style={style} />;
}
