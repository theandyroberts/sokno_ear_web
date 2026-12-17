// Read the Ear's Umami analytics through a read-only share link.
//
//   node scripts/umami.mjs                    → last 30 days
//   node scripts/umami.mjs 2026-09-02 2026-09-08
//
// The instance is self-hosted, so there is no API key to issue — Andy created a
// share link instead (everything enabled except realtime). Getting at it needs one
// non-obvious thing, which is the whole reason this file exists:
//
//   GET /api/share/<shareId>  →  { websiteId, token, shareType, parameters }
//   then call the ordinary /api/websites/<websiteId>/… endpoints with BOTH
//     x-umami-share-token:   <token>
//     x-umami-share-context: <shareType>      ← omit this and every call 401s
//
// The context header is undocumented and does not appear in the share response's
// own field names; it was read off the dashboard's client bundle
// (SHARE_CONTEXT_HEADER) and confirmed by intercepting a live request.
//
// Config lives in /var/www/soknoear/.env as UMAMI_BASE_URL / UMAMI_SHARE_URL, or
// pass them in the environment. Metric types on this build: referrer, path,
// browser, os, device, country, city, region, channel, event. (Not url, not utm_*.)
//
// Events (since 2026-10-13): the audio player sends `audio-play` on the first press of
// play in a visit, `audio-half` past the middle and `audio-finish` at the end, each with
// the episode slug. `events(w)` returns them as { name, count }; the CLI prints them,
// so the Monday review can say how many people listened, not just how many loaded the page.
// Since 2026-12-17 (the night the engraved link marks went in) the site also sends:
//   source-click  { kind: instagram|web, host, story }   a story's source link was followed
//   share-click   { story }                              "Share this story" was pressed
//   ticket-click  { host, story, place: story|planner }  a ticket button was pressed
//   story-seen    { story }                              a story sat on screen 2 s (reach)
//   audio-quarter / audio-three-quarter { episode }      the 25% and 75% marks, beside half/finish
//   audio-left    { episode, seconds, pct }              furthest second reached when the page was left
//   plan-pick     { day, cat, option }                   a party-planner pick
//   plan-share    { day, how: sheet|copy, picks }        a game plan shared
//   plan-opened   { day }                                a shared game plan was opened
//   search        { q, results }                         a search term
// `image-expand` { src } is the picture zoom (since 2026-10). No link, ticket, reach, planner or
// search activity was counted before 2026-12-17. Per-value breakdowns (which story, which episode)
// come from GET event-data/values?event=<name>&propertyName=<field>, which the share link allows.

const DEFAULT_BASE = "https://stats.note15.com";
const TZ = "America/New_York";

/** Auth headers for a share-scoped request. The context header is the load-bearing one. */
export function shareHeaders({ token, shareType = 1 }) {
  return {
    Accept: "application/json",
    "x-umami-share-token": token,
    "x-umami-share-context": String(shareType ?? 1),
  };
}

/** Accept a full share URL or a bare id. */
export function shareIdFrom(urlOrId) {
  if (!urlOrId) throw new Error("no share URL or id given");
  if (!urlOrId.includes("/")) return urlOrId;
  const m = urlOrId.match(/\/share\/([^/?#]+)/);
  if (!m) throw new Error(`not a Umami share link: ${urlOrId}`);
  return m[1];
}

/** Inclusive local-day range → the millisecond bounds the API expects. */
export function dayWindow(from, to) {
  return {
    startAt: new Date(`${from}T00:00:00-04:00`).getTime(),
    endAt: new Date(`${to}T23:59:59-04:00`).getTime(),
  };
}

export async function connect({ base = process.env.UMAMI_BASE_URL || DEFAULT_BASE, share = process.env.UMAMI_SHARE_URL } = {}) {
  const id = shareIdFrom(share);
  const res = await fetch(`${base}/api/share/${id}`);
  if (!res.ok) throw new Error(`share lookup failed: ${res.status}`);
  const s = await res.json();
  const headers = shareHeaders(s);
  const get = async (path, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    const r = await fetch(`${base}/api/websites/${s.websiteId}/${path}?${qs}`, { headers });
    if (!r.ok) throw new Error(`${path} → ${r.status}`);
    return r.json();
  };
  return {
    websiteId: s.websiteId,
    stats: (w) => get("stats", w),
    metrics: (w, type, limit = 20) => get("metrics", { ...w, type, limit }),
    pageviews: (w, unit = "day") => get("pageviews", { ...w, unit, timezone: TZ }),
    /** Custom events in the window, most-fired first: [{ name, count }]. */
    events: async (w, limit = 50) => (await get("metrics", { ...w, type: "event", limit })).map((r) => ({ name: r.x, count: r.y })),
    /** One event's data field, summed by value: [{ value, total }], e.g. audio-play by episode. */
    eventValues: async (w, event, propertyName, limit = 100) =>
      (await get("event-data/values", { ...w, event, propertyName, limit })).map((r) => ({ value: String(r.value), total: r.total })),
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [from, to] = process.argv.slice(2);
  const end = to ?? new Date().toISOString().slice(0, 10);
  const start = from ?? new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
  const w = dayWindow(start, end);
  const u = await connect();
  const s = await u.stats(w);
  console.log(`\n★ soknoear.com — ${start} → ${end}`);
  console.log(`  ${s.visitors} visitors · ${s.visits} visits · ${s.pageviews} pageviews\n`);
  for (const type of ["referrer", "channel", "path", "device"]) {
    const rows = await u.metrics(w, type, 10);
    console.log(`  ${type}`);
    for (const r of rows) console.log(`    ${String(r.x ?? "(none)").padEnd(44)} ${r.y}`);
    console.log("");
  }
  const events = await u.events(w);
  console.log("  events (see the header of this file for what each one means; most counted only since 2026-12-17)");
  if (!events.length) console.log("    (none yet)");
  for (const e of events) console.log(`    ${String(e.name).padEnd(44)} ${e.count}`);
  console.log("");
  // The audio funnel by episode: play → quarter → half → three-quarter → finish.
  const steps = ["audio-play", "audio-quarter", "audio-half", "audio-three-quarter", "audio-finish"];
  const per = {};
  for (const ev of steps) {
    for (const r of await u.eventValues(w, ev, "episode")) {
      const ep = r.value.slice(0, 10); // "-v2" re-renders fold into their episode
      (per[ep] ??= Object.fromEntries(steps.map((s) => [s, 0])))[ev] += r.total;
    }
  }
  const eps = Object.keys(per).sort();
  if (eps.length) {
    console.log("  audio by episode (play · ¼ · ½ · ¾ · end)");
    for (const ep of eps) console.log(`    ${ep.padEnd(14)} ${steps.map((s) => String(per[ep][s]).padStart(4)).join("")}`);
    console.log("");
  }
  const left = await u.eventValues(w, "audio-left", "pct").catch(() => []);
  if (left.length) {
    const buckets = {};
    for (const r of left) { const b = Math.min(100, Math.floor(Number(r.value) / 10) * 10); buckets[b] = (buckets[b] ?? 0) + r.total; }
    console.log("  where listeners left (percent of the file reached, by tens)");
    for (const b of Object.keys(buckets).map(Number).sort((a, c) => a - c)) console.log(`    ${String(b).padStart(3)}–${String(Math.min(100, b + 9)).padEnd(4)} ${buckets[b]}`);
    console.log("");
  }
}
