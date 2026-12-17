"use client";
import * as React from "react";
import { track } from "@/lib/track";
import { LinkIcon } from "@/components/LinkIcons";

/** One outbound source link at the foot of a story, counted when it is fired.
 *
 *  Umami gets `source-click` with the kind of link (instagram or web), the site's
 *  host and the story id, so the Monday review can say how often readers follow a
 *  story out to Instagram or a venue's site. Counting started 2026-12-17, the night
 *  the engraved link marks went in (Andy wanted to compare click rates with them);
 *  there is no before-number, the links were never counted until then. */
export function SourceLink({ href, label, story }: { href: string; label: string; story?: string }) {
  let host = "";
  try {
    host = new URL(href).hostname.replace(/^www\./, "");
  } catch {
    /* a relative or odd href still works as a link; it just carries no host */
  }
  const kind = /(^|\.)instagram\.com$/i.test(host) ? "instagram" : "web";
  const onClick = () => track("source-click", { kind, host, story: story ?? "" });
  // A middle click opens the link too; a right click only opens the menu, so it is not a click.
  const onAux = (e: React.MouseEvent<HTMLAnchorElement>) => { if (e.button === 1) onClick(); };
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" onClick={onClick} onAuxClick={onAux} style={{ color: "var(--link)", whiteSpace: "normal" }}>
      <LinkIcon url={href} />
      {label}
    </a>
  );
}
