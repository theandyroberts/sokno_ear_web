"use client";
import * as React from "react";
import { track } from "@/lib/track";

/**
 * Counts a story as read-to when its section has been on screen for a couple of
 * seconds (`story-seen` with the story id, once per page load; since 2026-12-17,
 * Andy: nothing said which stories readers scroll to). Sits inside the story's
 * <section>; it draws nothing and watches the section it is in. A glance while
 * scrolling past does not count: the section must stay at least 30% in view for
 * two seconds. No IntersectionObserver (an old browser, the test page) means no
 * count, never an error.
 */
export function StorySeen({ story }: { story: string }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  React.useEffect(() => {
    const el = ref.current?.closest("section, article") ?? ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    let timer: number | undefined;
    let done = false;
    const io = new IntersectionObserver(([entry]) => {
      if (done) return;
      if (entry.isIntersecting) {
        timer = window.setTimeout(() => {
          done = true;
          track("story-seen", { story });
          io.disconnect();
        }, 2000);
      } else {
        window.clearTimeout(timer);
      }
    }, { threshold: 0.3 });
    io.observe(el);
    return () => { window.clearTimeout(timer); io.disconnect(); };
  }, [story]);
  return <span ref={ref} hidden data-story-seen={story} />;
}
