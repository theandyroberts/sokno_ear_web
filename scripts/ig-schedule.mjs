// Scheduling guard for the Instagram queue.
//
// Slots are computed from each story's event time, which is right when the episode
// goes out ahead of its weekend. But publish a day late (or on the episode date
// itself) and the feature/undated slots — pinned to the day before the episode date —
// are already in the past, as is the promo pair, which is stamped "now". ig-post.mjs
// fires anything overdue on the next tick, so all of them go out in one burst: a
// rate-limit risk and a spammy-looking feed.
//
// spaceOutPosts keeps the intended order and leaves comfortably-future slots alone,
// but walks anything past-due (or too tightly packed) forward into a spaced sequence.

/** Minutes between consecutive posts. Above the 15-minute cron tick, so at most one fires per tick. */
export const MIN_GAP_MIN = 20;
/** Don't post the instant the queue is approved — leave room to revoke. */
export const LEAD_MIN = 5;
/** Earliest hour a rescheduled post may land on (ET). */
export const DAY_START_HOUR = 9;
/** First hour a rescheduled post may NOT land on (ET) — 20:00 is the worst slot on record. */
export const DAY_END_HOUR = 20;
/** The lead cards' target window (ET). The four best cells in the slot table. */
export const LEAD_WINDOW_START_HOUR = 9;
export const LEAD_WINDOW_END_HOUR = 13;

/** Every slot is South Knoxville time. */
export const ET = "America/New_York";
const ET_FMT = new Intl.DateTimeFormat("en-US", {
  timeZone: ET, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", timeZoneName: "longOffset",
});

/** The wall-clock parts of an instant in South Knoxville: {day: "YYYY-MM-DD", hour, minute, offset: "-05:00"}. */
export function etParts(ms) {
  const p = Object.fromEntries(ET_FMT.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  const offset = p.timeZoneName === "GMT" ? "+00:00" : p.timeZoneName.replace("GMT", "");
  return { day: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour), minute: Number(p.minute), offset };
}

/**
 * "YYYY-MM-DDTHH:MM:00-05:00" for a South Knoxville day and hour, with the offset the
 * calendar says: -04:00 in summer time, -05:00 in winter. Until 2026-11-09 the offset
 * was the constant "-04:00", so from the night the clocks went back (Nov 1) every post
 * in the No. 21 drip went out an hour earlier than its slot said: 4 PM meant 3 PM.
 */
export function etIso(day, hour, minute = 0) {
  const [y, m, d] = day.split("-").map(Number);
  // Noon UTC-ish on that day is safely inside the day in ET, on either side of a clock change.
  const { offset } = etParts(Date.UTC(y, m - 1, d, 17));
  const p = (n) => String(n).padStart(2, "0");
  return `${day}T${p(hour)}:${p(minute)}:00${offset}`;
}

/** The ISO slot string for an instant, in South Knoxville time. */
export function toIso(ms) {
  const { day, hour, minute } = etParts(ms);
  return etIso(day, hour, minute);
}

/**
 * Nudge a timestamp forward into the daytime posting window, leaving it alone if
 * it is already inside one. Publishing after midnight used to drag the whole
 * past-due half of the queue along with it: the No. 12 drip opened at 01:45,
 * 02:00 and 02:30 because "walk it forward from now" had no floor but `now`.
 * Only ever moves forward.
 */
export function nextDaylightSlot(ms) {
  const d = new Date(ms);
  if (d.getHours() >= DAY_END_HOUR) d.setDate(d.getDate() + 1);
  else if (d.getHours() >= DAY_START_HOUR) return ms;
  d.setHours(DAY_START_HOUR, 0, 0, 0);
  return d.getTime();
}

/**
 * The next 09:00–13:00 window at or after `ms`. Used to AIM the lead cards rather
 * than just floor them: `isoPromoSlot` used to take max(now, publishDay 09:00), so a
 * 16:55 publish opened the whole drip at 17:00 — the second-worst cell on record
 * (docs/ig-reviews/2026-09-15.md, finding 7 / A9). Only ever moves forward.
 *
 * @param {number} ms
 * @param {number} [notAfterMs]  a ceiling — usually the first story's slot. If the
 *   morning target would land past it, stay put rather than pushing the drip's own
 *   stories back behind the cards that are supposed to introduce them.
 */
export function nextLeadWindow(ms, notAfterMs = Infinity) {
  const d = new Date(ms);
  if (d.getHours() >= LEAD_WINDOW_END_HOUR) {
    d.setDate(d.getDate() + 1);
    d.setHours(LEAD_WINDOW_START_HOUR, 0, 0, 0);
  } else if (d.getHours() < LEAD_WINDOW_START_HOUR) {
    d.setHours(LEAD_WINDOW_START_HOUR, 0, 0, 0);
  } else {
    return ms; // already inside the window
  }
  return d.getTime() > notAfterMs ? ms : d.getTime();
}

/**
 * Posts flagged `lead` always open the run — the weekly promo pair announces the
 * episode and the tip line, so they have to land before the stories they introduce.
 * Ties among them break on `leadOrder`. Everything else follows in time order.
 *
 * @param {Array<{postAt: string, lead?: boolean, leadOrder?: number}>} posts
 * @param {number} nowMs
 * @returns {{posts: Array, moved: number}} new array; `moved` counts rescheduled posts
 */
export function spaceOutPosts(posts, nowMs = Date.now(), opts = {}) {
  const gap = (opts.minGapMin ?? MIN_GAP_MIN) * 60000;
  const lead = (opts.leadMin ?? LEAD_MIN) * 60000;

  let earliest = nowMs + lead;
  let moved = 0;

  const byTime = (a, b) => a.postAt.localeCompare(b.postAt);
  const leaders = posts.filter((p) => p.lead).sort((a, b) => (a.leadOrder ?? 0) - (b.leadOrder ?? 0) || byTime(a, b));
  const rest = posts.filter((p) => !p.lead).sort(byTime);

  const out = [...leaders, ...rest]
    .map((p) => {
      const wanted = new Date(p.postAt).getTime();
      // A slot the editor chose is left exactly as written, whatever hour it names.
      // Only a post we are already moving gets pulled into the daytime window.
      let when = Math.max(wanted, earliest);
      if (when !== wanted) when = nextDaylightSlot(when);
      earliest = when + gap;
      if (when === wanted) return p;
      moved += 1;
      return { ...p, postAt: toIso(when), rescheduledFrom: p.postAt };
    });

  return { posts: out, moved };
}

/** Hours between two story posts on the same day. Collisions used to shift +1h. */
export const SAME_DAY_GAP_H = 2;
/** Earliest hour a story post may walk back to. */
export const EARLIEST_STORY_HOUR = 8;
/** Evening-before slots tried, in order, for a post that finds no room on its own morning. */
export const EVENING_SPILL_HOURS = [21, 18];

function dayBefore(day) {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

/** Posts naming the same venue on one day. A third reads like the feed repeating itself. */
export const MAX_VENUE_POSTS_PER_DAY = 2;
/** No more than this many story posts on one day, whoever they are about (the Dec 28
 *  review: since No. 17, days with three or four posts read a median 46 and an unshared
 *  42; days with five or six read 36.5 and 34, over 80 and 58 posts). The posts closest
 *  to their events keep the day; the earliest-wanted move to the day before, like a
 *  venue's third. Lead cards (roundup, teaser, Reel) are placed separately and do not
 *  count. 0 turns the cap off. */
export const MAX_POSTS_PER_DAY = 4;
/** How many days back a post held off its day by the venue cap may look for room. */
export const VENUE_SPILL_DAYS = 3;

/**
 * Place story posts so no two on the same day land within SAME_DAY_GAP_H of each other,
 * and no venue gets more than MAX_VENUE_POSTS_PER_DAY posts on one day.
 *
 * Each post comes in with the slot it WANTS (its event time minus ~3h). The old rule
 * walked a collision one hour LATER, which on a busy day stacks the posts back-to-back
 * and eats into the lead time. No. 14's Sunday went out 08:00 / 09:00 / 10:00 / 11:00,
 * four Ijams banners in a row, and read 4, 5, 2 and 5 — four of the week's five worst
 * (docs/ig-reviews/2026-09-21.md, finding 3 / A15).
 *
 * Now, per day, latest-wanted first: a collision walks EARLIER, which only ever adds
 * lead time. A post with no room left above EARLIEST_STORY_HOUR goes out the evening
 * before (EVENING_SPILL_HOURS), the same "tell them the night before" rule morning
 * events already follow, or failing that any open hour that day. Only if the whole
 * day before is full does it fall back to the old behaviour: the first free hour at
 * or after the slot it wanted.
 *
 * The venue cap (A16) came out of No. 15. Two hours between posts was not enough when
 * the posts were all the same venue: Thursday carried three Ijams banners and Saturday
 * four, every one of them 2h+ apart, and they read 2, 2, 7 and 2, 6, 5, 1 against 6.3
 * for the rest of the week. On record, a banner on a day carrying three or more from
 * one venue averages 4.4; on a day carrying one or two, 9.1 (docs/ig-reviews/
 * 2026-09-28.md, finding 2). A post held off its day by the cap goes out earlier in the week — the
 * evening before first, then further back, never before `floorDay`. Nothing is ever
 * dropped: if the whole week is at the cap the post keeps its own day and comes back
 * marked "over-venue-cap" so the builder can say so.
 *
 * Pure and timezone-free: days are "YYYY-MM-DD" strings, hours are local integers.
 *
 * @param {Array<{key: string, day: string, hour: number, venue?: string}>} items
 *   `venue` is whatever identifies the place (the first tag). Posts without one are
 *   only ever spaced by the clock.
 * @param {{maxPerVenuePerDay?: number, maxPerDay?: number, floorDay?: string}} [opts]
 *   `floorDay` is the earliest day a capped post may move to — publish day.
 *   `maxPerDay` is the day cap (MAX_POSTS_PER_DAY); 0 turns it off.
 * @returns {Map<string, {day: string, hour: number, how: "as-wanted"|"earlier"|"evening-before"|"day-before"|"days-before"|"over-venue-cap"|"over-day-cap"|"fallback", venueCapped?: boolean, dayCapped?: boolean}>}
 */
export function placeDaySlots(items, opts = {}) {
  const maxVenue = opts.maxPerVenuePerDay ?? MAX_VENUE_POSTS_PER_DAY;
  const maxDay = opts.maxPerDay ?? MAX_POSTS_PER_DAY;
  const placed = new Map(); // day → hours[]
  const venues = new Map(); // day → venue[]
  const out = new Map();
  const hoursOn = (day) => placed.get(day) ?? [];
  const fits = (day, h) => hoursOn(day).every((x) => Math.abs(x - h) >= SAME_DAY_GAP_H);
  const venueRoom = (day, venue) =>
    !venue || (venues.get(day) ?? []).filter((v) => v === venue).length < maxVenue;
  const dayRoom = (day) => !maxDay || hoursOn(day).length < maxDay;
  const put = (it, day, hour, how, venueCapped, dayCapped) => {
    placed.set(day, [...hoursOn(day), hour]);
    if (it.venue) venues.set(day, [...(venues.get(day) ?? []), it.venue]);
    out.set(it.key, { day, hour, how, ...(venueCapped ? { venueCapped: true } : {}), ...(dayCapped ? { dayCapped: true } : {}) });
  };
  /** Walk down from `from` to the first hour that fits on `day`, or undefined. */
  const walkEarlier = (day, from) => {
    let h = from;
    while (h >= EARLIEST_STORY_HOUR && !fits(day, h)) h -= 1;
    return h >= EARLIEST_STORY_HOUR ? h : undefined;
  };

  const days = [...new Set(items.map((i) => i.day))].sort();
  for (const day of days) {
    // Latest-wanted first, so the post closest to its event keeps its slot and the
    // earlier ones make room by moving earlier still. Key breaks ties for stability.
    const todays = items
      .filter((i) => i.day === day)
      .sort((a, b) => b.hour - a.hour || a.key.localeCompare(b.key));
    for (const it of todays) {
      // Held off a day by the venue cap or the day cap, as opposed to by the clock.
      // Only a capped post looks further back than the day before.
      let venueCapped = !venueRoom(day, it.venue);
      let dayCapped = !dayRoom(day);
      let capped = venueCapped || dayCapped;
      if (!capped) {
        const h = walkEarlier(day, it.hour);
        if (h !== undefined) {
          put(it, day, h, h === it.hour ? "as-wanted" : "earlier");
          continue;
        }
      }

      let landed = false;
      let prev = day;
      for (let back = 1; back <= VENUE_SPILL_DAYS && !landed; back++) {
        if (back > 1 && !capped) break;
        prev = dayBefore(prev);
        if (capped && opts.floorDay && prev < opts.floorDay) break;
        if (!venueRoom(prev, it.venue)) { capped = venueCapped = true; continue; }
        if (!dayRoom(prev)) { capped = dayCapped = true; continue; }
        const eve = EVENING_SPILL_HOURS.find((eh) => fits(prev, eh));
        // Evening full: any open hour that day, latest first — "this weekend" still
        // lands ahead of the event, which beats a fourth post in a row on the day.
        const h = eve ?? walkEarlier(prev, Math.max(...EVENING_SPILL_HOURS) - 1);
        if (h === undefined) continue;
        put(it, prev, h, back > 1 ? "days-before" : eve !== undefined ? "evening-before" : "day-before", venueCapped, dayCapped);
        landed = true;
      }
      if (landed) continue;

      // No day under the cap. Keep its own day rather than drop it, and say so.
      if (capped) {
        const h = walkEarlier(day, it.hour);
        if (h !== undefined) { put(it, day, h, venueCapped ? "over-venue-cap" : "over-day-cap", venueCapped, dayCapped); continue; }
      }
      let f = it.hour;
      while (hoursOn(day).includes(f)) f += 1;
      put(it, day, f, "fallback", venueCapped, dayCapped);
    }
  }
  return out;
}

/**
 * The timing test (Andy, 2026-10-23: "the Insta posts all seem to be going out
 * day-of… test sending some out earlier so the venue and artist have time to
 * reshare"). Every dated post used to go out ~3h before doors on the day, so the
 * record could not say whether a day's notice gets more reshares; the only posts that
 * ever went out days ahead were features. Half the dated posts now go out exactly 24
 * hours before their day-of slot (same hour, day before), so the only thing the arms
 * differ in is the notice; the other half stay as they were. A first cut moved them
 * to 11:00 the day before and crowded publish-day morning: the feature got pushed to
 * Tuesday night.
 *
 * Split by venue so a venue's willingness to reshare lands in both arms: posts are
 * sorted by venue, then time, and alternate. `flip` swaps the arms (the builder passes
 * the episode number's parity) so a venue with one post a week gets both over two
 * weeks. A post whose day before is earlier than `floorDay` (publish day) can't go
 * early and stays day-of, outside the test.
 *
 * Pure and timezone-free, like placeDaySlots: days are "YYYY-MM-DD", hours local.
 *
 * @param {Array<{key: string, day: string, hour: number, venue?: string}>} items  the dated posts
 * @param {{floorDay?: string, flip?: boolean, mode?: "all-early"|"split"|"day-of"}} [opts]
 *   `mode` defaults to "all-early", the rule since 2026-11-23 (timingMode); "split" is the
 *   test as it ran, "day-of" the old way.
 * @returns {Map<string, {arm: "early"|"day-of"|"no-room", day: string, hour: number}>}
 */
/** The dashboard move that ran the timing test (Oct 28 – Nov 22). Andy's "Don't" puts
 *  every dated post back to its day-of slot. */
export const EARLY_POSTS_MOVE = "early-posts";
/** The move that made a day early the rule (decided 2026-11-23): every dated post goes
 *  out 24 hours before its old slot. Andy's "Don't" keeps the half-and-half split running. */
export const ALL_EARLY_MOVE = "all-posts-early";

export function earlyPostsOn(moves) {
  return !(moves ?? []).some((m) => m.key === EARLY_POSTS_MOVE && m.answer === "no");
}

/**
 * How the dated posts are timed, from Andy's answers on the dashboard:
 *   "all-early" — the rule since 2026-11-23: every dated post goes out the day before.
 *                 Four weeks of the split read early shared 9 of 27 (33%) against day-of
 *                 6 of 27 (22%), ahead three weeks of four; the share is the reach.
 *   "split"     — the test as it ran: half early, half day-of, flipping each week
 *                 (Andy answered "Don't" to making it the rule).
 *   "day-of"    — the old way, nothing moved (Andy answered "Don't" to the test itself).
 * @returns {"all-early"|"split"|"day-of"}
 */
export function timingMode(moves) {
  if (!earlyPostsOn(moves)) return "day-of";
  if ((moves ?? []).some((m) => m.key === ALL_EARLY_MOVE && m.answer === "no")) return "split";
  return "all-early";
}

/** The dashboard action item for the late-start floor (2026-12-21). Andy's "No, don't"
 *  goes back to walking every past-due post forward into the staging morning. */
export const LATE_START_MOVE = "late-start-spread";
export function lateStartFloorOn(moves) {
  return !(moves ?? []).some((m) => m.key === LATE_START_MOVE && m.answer === "no");
}

/** The dashboard action item for the day cap (2026-12-28): no more than four story
 *  posts a day. Andy's "No, don't" lets a day hold as many as the venue cap allows. */
export const DAY_CAP_MOVE = "four-posts-a-day";
export function dayCapOn(moves) {
  return !(moves ?? []).some((m) => m.key === DAY_CAP_MOVE && m.answer === "no");
}

/**
 * The earliest day a dated post may be moved to: publish day, or the staging day when
 * the week is staged after its publish day. No. 27 (dated Wed Dec 16) was staged and
 * approved at 01:05 on Thursday Dec 17; every Thursday post's day-before slot was already
 * past, so spaceOutPosts walked nine posts into Thursday's lead window twenty minutes
 * apart (09:00–11:45) and they read 15–56, median 28, against a floor in the mid-forties
 * the weeks before. With the floor on the staging day, assignTimingArms keeps a post whose
 * day-before is gone on its own day and hour ("no-room"), and placeDaySlots spaces that
 * day at two hours like any other.
 *
 * @param {string} episodeDate "YYYY-MM-DD", publish day
 * @param {number} [nowMs] the staging instant
 * @param {{on?: boolean}} [opts] `on: false` (Andy's "No, don't") keeps the old floor
 */
export function dripFloorDay(episodeDate, nowMs = Date.now(), opts = {}) {
  if (opts.on === false) return episodeDate;
  const today = etParts(nowMs).day;
  return today > episodeDate ? today : episodeDate;
}

export function assignTimingArms(items, opts = {}) {
  const { floorDay, flip = false, mode = "all-early" } = opts;
  const dayBefore = (day) => {
    const [y, m, d] = day.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d - 1)).toISOString().slice(0, 10);
  };
  const out = new Map();
  const eligible = [];
  for (const it of items) {
    if (mode === "day-of") out.set(it.key, { arm: "day-of", day: it.day, hour: it.hour });
    else if (floorDay && dayBefore(it.day) < floorDay) out.set(it.key, { arm: "no-room", day: it.day, hour: it.hour });
    else eligible.push(it);
  }
  eligible.sort((a, b) =>
    (a.venue ?? "~").localeCompare(b.venue ?? "~") || a.day.localeCompare(b.day) || a.hour - b.hour || a.key.localeCompare(b.key));
  eligible.forEach((it, i) => {
    const early = mode === "all-early" || (i % 2 === 0) !== flip;
    out.set(it.key, early
      ? { arm: "early", day: dayBefore(it.day), hour: it.hour }
      : { arm: "day-of", day: it.day, hour: it.hour });
  });
  return out;
}
