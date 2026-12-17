// One call to record an action in the site's web stats.
//
// Umami (self-hosted, first-party via /stats/*) is the stats we actually read, through
// scripts/umami.mjs. Its script puts `umami.track(name, data)` on window once it loads;
// before that, or in development where it isn't rendered, there is nothing to call and
// the action is simply not counted. GA4 gets the same event when its id is set.
//
// Names are kebab-case and short; Umami caps an event name at 50 characters and the
// data payload is a flat object of strings and numbers. The full list of events the site
// sends is in the header of scripts/umami.mjs, which is what reads them back.

type TrackData = Record<string, string | number | boolean>;

declare global {
  interface Window {
    umami?: { track: (name: string, data?: TrackData) => void };
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Like track(), for the moment a page is being left (pagehide, the tab going hidden).
 * Umami's own script sends with fetch, which a closing page may drop, so this posts the
 * same event straight to the stats endpoint with navigator.sendBeacon, which the browser
 * finishes after the page is gone. Falls back to track() where there is no beacon.
 * The website id and host come off the stats <script> tag that Analytics renders.
 */
export function beacon(name: string, data: TrackData = {}): void {
  if (typeof window === "undefined") return;
  try {
    const tag = document.querySelector<HTMLScriptElement>("script[data-website-id]");
    const website = tag?.dataset.websiteId;
    const host = tag?.dataset.hostUrl;
    if (website && host && typeof navigator.sendBeacon === "function") {
      const payload = {
        type: "event",
        payload: {
          website,
          hostname: window.location.hostname,
          screen: `${window.screen.width}x${window.screen.height}`,
          language: navigator.language,
          title: document.title,
          url: window.location.pathname + window.location.search,
          referrer: document.referrer,
          name,
          data,
        },
      };
      if (navigator.sendBeacon(`${host}/api/send`, new Blob([JSON.stringify(payload)], { type: "application/json" }))) return;
    }
  } catch {
    /* fall through to the ordinary route */
  }
  track(name, data);
}

export function track(name: string, data: TrackData = {}): void {
  if (typeof window === "undefined") return;
  try {
    window.umami?.track(name, data);
  } catch {
    /* a blocked or half-loaded stats script never breaks the page */
  }
  try {
    window.gtag?.("event", name, data);
  } catch {
    /* same */
  }
}
