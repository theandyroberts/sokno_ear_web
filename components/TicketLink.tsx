"use client";
import type { z } from "zod";
import type { Ticket } from "@/lib/schema";
import { track } from "@/lib/track";

/** Reuse the venue artwork and supply each event's destination in its content data.
 *  Every press is counted: `ticket-click` with the ticket site's host, the story (or
 *  planner option) it sat on and where on the site it was (story facts box or the
 *  party planner), since 2026-12-17; it is the one click a venue cares about. */
export function TicketLink({ href, image, alt, showCaption = true, story, place = "story" }: z.infer<typeof Ticket> & { showCaption?: boolean; story?: string; place?: "story" | "planner" }) {
  let host = "";
  try { host = new URL(href).hostname.replace(/^www\./, ""); } catch { /* relative href: no host to report */ }
  const onClick = () => track("ticket-click", { host, story: story ?? "", place });
  const onAux = (e: React.MouseEvent<HTMLAnchorElement>) => { if (e.button === 1) onClick(); };
  return (
    <div className="ear-ticket">
      <a className="ear-ticket-link" href={href} target="_blank" rel="noopener noreferrer"
        aria-label={`${alt} (opens in a new tab)`} onClick={onClick} onAuxClick={onAux}>
        {/* Native SVG image keeps its lettering sharp at every size. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt={alt} width={800} height={440} />
        {showCaption && <span className="ear-ticket-caption">Get tickets <span aria-hidden="true">↗</span></span>}
      </a>
    </div>
  );
}
