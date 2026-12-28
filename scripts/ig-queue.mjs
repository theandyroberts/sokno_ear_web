// Build the week's Instagram drip queue from the published episode.
//   node scripts/ig-queue.mjs            → build queue for the latest episode, print for review
//   node scripts/ig-queue.mjs <slug>     → build for a specific episode
//   node scripts/ig-queue.mjs --json     → machine-readable only
//   node scripts/ig-queue.mjs --no-roundup → the old shape: a "new episode" card and every story as a single
//
// One post per story, scheduled on the day the thing actually happens (stories
// carry `days` already). The feature and any undated news post on publish day.
// Nothing is sent from here — this only stages. Approve with ig-approve.mjs.
process.env.TZ = "America/New_York"; // all slot math is SoKno-local
import fs from "node:fs";
import path from "node:path";
import { applyVenueDisplay } from "./venue-display.mjs";
import { spaceOutPosts, MIN_GAP_MIN, nextLeadWindow, placeDaySlots, assignTimingArms, timingMode, dripFloorDay, lateStartFloorOn, dayCapOn, SAME_DAY_GAP_H, MAX_VENUE_POSTS_PER_DAY, MAX_POSTS_PER_DAY, etIso, toIso } from "./ig-schedule.mjs";
import { priorRunsById, pickRepeatsToDrop, standingKeyOf, isNewDate, newDateRidesOn, MAX_REPEATS_PER_EPISODE, FRESH_AFTER_DAYS } from "./ig-repeats.mjs";
import { checkBanner } from "./ig-banner-check.mjs";
import { buildRoundup, buildVenueRoundup, pickSingles, roundupIsOn, roundupSlideTagsOn, venueCarouselsOn, MAX_SINGLES_PER_VENUE } from "./ig-roundup.mjs";
import { userTagsFor, imageTagsOn, artistTagsOn, adIsOn, abBucket, collaboratorsFor, collabInvitesOn, capInvitesPerVenue, oneInviteAWeekOn, instagramFrozen } from "./ig-container.mjs";
import { reelIsOn, buildReelPost } from "./ig-reel.mjs";

const SITE = "https://soknoear.com";
const BASE_HASHTAGS = "#SoKno #SouthKnoxville #Knoxville #SouthKnoxvilleEar";
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DEFAULT_HOUR = 9;

const args = process.argv.slice(2);
const jsonOnly = args.includes("--json");
const slugArg = args.find((a) => !a.startsWith("--"));

const episodesDir = path.join(process.cwd(), "content", "episodes");
const slug = slugArg || fs.readdirSync(episodesDir).filter((f) => f.endsWith(".json")).sort().at(-1).replace(".json", "");
// Plain venues (content/venues.json showArt+showLogo false) never get a post, a roundup slide or a reel scene.
const episode = applyVenueDisplay(JSON.parse(fs.readFileSync(path.join(episodesDir, `${slug}.json`), "utf8")), JSON.parse(fs.readFileSync(path.join(process.cwd(), "content", "venues.json"), "utf8")).venues);

const handlesPath = path.join(process.cwd(), "content", "ig-handles.json");
const registry = fs.existsSync(handlesPath) ? JSON.parse(fs.readFileSync(handlesPath, "utf8")) : { handles: {} };

// Handles Meta refuses to tag in a picture (subcode 2207018: private, or gone). Two
// sources: `noImageTag` on a registry entry, and every `droppedTags` ig-post.mjs has
// written into a queue on this box. They stay in the caption; only the image tag goes.
const untaggable = new Set(
  Object.values(registry.handles ?? {}).filter((v) => v.noImageTag).map((v) => String(v.handle ?? "").replace(/^@/, "").toLowerCase())
);
const queueDir = path.join(process.cwd(), "content", "ig-queue");
for (const f of fs.existsSync(queueDir) ? fs.readdirSync(queueDir).filter((f) => f.endsWith(".json")) : []) {
  try {
    for (const p of JSON.parse(fs.readFileSync(path.join(queueDir, f), "utf8")).posts ?? []) for (const u of p.droppedTags ?? []) untaggable.add(String(u).toLowerCase());
  } catch { /* a half-written queue is not worth failing the staging over */ }
}

/** Map a day abbreviation ("Fri") to the real date inside this episode's week. */
function dateForDay(episodeDate, dayAbbr) {
  const start = new Date(etIso(episodeDate, 12));
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    if (DOW[d.getDay()].toLowerCase() === String(dayAbbr).toLowerCase().slice(0, 3)) return d;
  }
  return start;
}

function iso(date, hour) {
  const d = new Date(date);
  d.setHours(hour, 0, 0, 0);
  return toIso(d.getTime());
}

/** Resolve tags → only handles present in the verified registry survive. */
function resolveTags(story) {
  const wanted = story.social?.igTags ?? [];
  const good = [];
  const unknown = [];
  for (const t of wanted) {
    const key = t.replace(/^@/, "").toLowerCase();
    const entry = Object.entries(registry.handles ?? {}).find(
      ([k, v]) => k.toLowerCase() === key || String(v.handle ?? "").replace(/^@/, "").toLowerCase() === key
    );
    if (entry && entry[1].handle) good.push(entry[1].handle.startsWith("@") ? entry[1].handle : `@${entry[1].handle}`);
    else unknown.push(t);
  }
  return { tags: [...new Set(good)], unknown };
}

/** First fact matching the earliest pattern that hits — order is the priority. */
function pickFact(story, patterns) {
  for (const re of patterns) {
    const hit = (story.facts ?? []).find((f) => re.test(f.label));
    if (hit) return hit.value;
  }
  return undefined;
}

function buildCaption(story, tags) {
  const promo = story.social?.igPromo || story.deck || story.title;
  // "When" first, then a curtain/kickoff time, then a day-labelled row as a fallback —
  // otherwise a facts strip like "Thu Jul 16 · The Merry Wives of Windsor" wins and the
  // caption advertises the play title where the time should be.
  const when = pickFact(story, [/^when$/i, /^(curtain|kickoff|showtime)$/i, /^(mon|tue|wed|thu|fri|sat|sun)/i]);
  const where = pickFact(story, [/^where$/i, /^venue$/i]);

  const lines = [story.title, "", promo];
  const bullets = [];
  if (when) bullets.push(`★ ${when}`);
  if (where) bullets.push(`★ ${where}`);
  if (bullets.length) lines.push("", ...bullets);
  lines.push("", "Full story at soknoear.com — link in bio");
  if (tags.length) lines.push("", tags.join(" "));
  lines.push("", BASE_HASHTAGS);
  return lines.join("\n");
}

/**
 * When to post so the reader can still act on it. Aim ~3h ahead of the doors.
 * A morning event is useless to promote that morning, so it gets a heads-up the
 * evening before instead. Collisions are resolved later, by placeDaySlots.
 */
function slotFor(story, dayDate) {
  let date = new Date(dayDate);
  let hour = DEFAULT_HOUR;
  const start = story.event?.startDate ? new Date(story.event.startDate) : null;
  if (start) {
    const h = start.getHours();
    if (h < 11) {
      date.setDate(date.getDate() - 1); // morning event → tell them the night before
      hour = 19;
    } else {
      hour = Math.max(8, Math.min(19, h - 3));
    }
  }
  // Only the slot it WANTS. Same-day collisions are resolved once every post is
  // known, by placeDaySlots — see the pass after the loop.
  return { date, hour };
}

const warnings = [];

// Andy's answers from the dashboard, read before anything is built: they switch the
// roundup, the image tags, the artist tags, the ad and the Reel (docs/IG-DASHBOARD.md).
let moves = [];
try {
  const { hasStore, openStore } = await import("./pub-status-store.mjs");
  if (hasStore()) {
    const { listMoves } = await import("./pub-status-lib.mjs");
    const db = await openStore();
    moves = listMoves(db, { all: true });
    db.close();
  }
} catch (e) { warnings.push(`could not read Andy's answers (${e.message}) — building with everything on`); }

const stories = [{ ...episode.feature, __isFeature: true }, ...episode.stories];
const posts = [];
const featureIds = new Set();

for (const s of stories) {
  if (!s.image) continue;
  if (s.social?.igSkip) continue;

  // Feature + undated news announce on publish day; dated items post around their event.
  const firstDay = s.days?.[0];
  const dated = !s.__isFeature && firstDay;
  // Publish day itself — never the day before. Stamping these a day early is what
  // opened four consecutive drips on a Tuesday for a Thursday–Sunday episode.
  const dayDate = dated
    ? dateForDay(episode.date, firstDay)
    : new Date(etIso(episode.date, 12));

  const { date, hour } = dated
    ? slotFor(s, dayDate)
    : slotFor({ ...s, event: undefined }, dayDate);

  const { tags, unknown } = resolveTags(s);
  if (unknown.length) warnings.push(`${s.id}: no verified handle for ${unknown.join(", ")} — tag dropped`);
  if (!s.social?.igTags?.length) warnings.push(`${s.id}: no igTags set — posting untagged`);

  // The banner has to stand on its own: a venue reshares the image, not the caption.
  for (const p of checkBanner({
    lines: s.social?.igBanner,
    tags: s.social?.igTags,
    dated: Boolean(dated),
    handles: registry.handles,
    skip: Boolean(s.social?.igBannerSkipCheck),
  })) warnings.push(`${s.id}: ${p.message}`);

  // Prefer the titled banner version (scripts/ig-banners.py) when it exists.
  const bannerRel = `/assets/ig/${episode.slug}/${s.id}.jpg`;
  const hasBanner = fs.existsSync(path.join(process.cwd(), "public", bannerRel));

  // Every tagged story banner also carries the venue as an in-image `user_tags`
  // mention. Three weeks of a 50/50 split (Sep 16 – Oct 4) read tagged 9.0 against
  // untagged 6.6 reach a post, ahead every week, and the account's weekly non-follower
  // reach tracked the number of tagged posts (7, 5, 1 with 4, 5, 1 of them). Decided
  // in docs/ig-reviews/2026-10-05.md. Since 2026-10-12 every verified handle the story
  // names goes in the picture, not only the venue (Andy: "tags the venue and artist";
  // the No. 17 posts that reached hundreds were the ones with a tagged audience).
  const userTags = userTagsFor(tags, { everyone: artistTagsOn(moves), untaggable });
  // Since 2026-11-25 the venue is also invited as a collaborator (collaboratorsFor): a
  // tag lands in its "tagged" tab, an invite asks it to carry the post on its own grid.
  // No. 23 read 505 on 20 tagged posts with one share, after 1,763 and ten; the tag is
  // seen and not acted on. Andy's "Don't" on `collab-invites` keeps tags only.
  const collaborators = collabInvitesOn(moves) ? collaboratorsFor(tags, { untaggable }) : undefined;

  if (s.__isFeature) featureIds.add(s.id);
  posts.push({
    id: s.id,
    title: s.title,
    standingKey: standingKeyOf(s),
    postAt: iso(date, hour),
    imageUrl: `${SITE}${hasBanner ? bannerRel : s.image}`,
    permalink: `${SITE}/${episode.slug}/${s.id}`,
    caption: buildCaption(s, tags),
    tags,
    // Whether this post is pinned to a real event time. ig-post.mjs drops a DATED
    // post whose slot has gone stale (the event has started — posting it is worse
    // than silence) but always publishes an undated one late.
    dated: Boolean(dated),
    ...(userTags ? { userTags } : {}),
    ...(collaborators ? { collaborators } : {}),
    status: "pending",
  });
}

// ── Standing-item cap. A story whose id has already run in an earlier episode is a
// repeat; at most one rides the drip per week, rotating so the same banner does not
// go out with the same caption four weeks running. The episode still carries all of
// them — this only thins the Instagram queue. See scripts/ig-repeats.mjs.
// Counted by standing KEY, not id, so a retitle no longer resets the counter (A10).
const archive = fs
  .readdirSync(episodesDir)
  .filter((f) => f.endsWith(".json"))
  .map((f) => {
    const ep = JSON.parse(fs.readFileSync(path.join(episodesDir, f), "utf8"));
    return { date: ep.date, keys: [ep.feature, ...(ep.stories ?? [])].filter(Boolean).map(standingKeyOf) };
  });
const history = priorRunsById(archive, episode.date);
const declaredStanding = stories.filter((s) => s.social?.standing).map(standingKeyOf);
// Since 2026-11-30 a dated story on a new date is a new post, not a repeat (isNewDate):
// the cap held two Ijams classes in No. 24 two weeks after their first run. Andy's
// "Don't" on `new-date-rides` restores the old cap.
const freshOpts = { datedKeys: new Set(posts.filter((p) => p.dated).map((p) => p.standingKey)), currentDate: episode.date, newDateRides: newDateRidesOn(moves) };
for (const p of posts) {
  if (isNewDate(p.standingKey, history, freshOpts) && !declaredStanding.includes(p.standingKey)) {
    const h = history.get(p.standingKey);
    warnings.push(`${p.standingKey}: ran ${h.runs}× (last ${h.lastRun}), a new date more than ${FRESH_AFTER_DAYS} days on — rides as a new post, not a repeat`);
  }
}
if (!freshOpts.newDateRides) warnings.push("repeats: every dated repeat is capped — Andy answered “Don't” to “a class on a new date is a new post” on the dashboard");
const droppedKeys = pickRepeatsToDrop(posts.map((p) => p.standingKey), history, { standingKeys: declaredStanding, ...freshOpts });
if (droppedKeys.length) {
  for (const key of droppedKeys) {
    const h = history.get(key);
    const post = posts.find((p) => p.standingKey === key);
    const alias = post && post.id !== key ? ` (as "${post.id}")` : "";
    warnings.push(h
      ? `${key}${alias}: standing item, ran ${h.runs}× (last ${h.lastRun}) — held out of the drip (cap ${MAX_REPEATS_PER_EPISODE}/week)`
      : `${key}${alias}: declared standing — held out of the drip (cap ${MAX_REPEATS_PER_EPISODE}/week)`);
  }
  for (let i = posts.length - 1; i >= 0; i--) if (droppedKeys.includes(posts[i].standingKey)) posts.splice(i, 1);
}

// ── The weekend roundup. One carousel carries the whole episode and replaces the
// "new episode" card. Every story keeps its single post as well (since 2026-10-05;
// before that a venue kept three and the rest went out as one carousel of its own —
// see venueCarouselsOn). Off when Andy answered "Don't" to the move
// on the dashboard, when --no-roundup is passed, when the cover card hasn't been
// drawn, or when this queue already went out the old way (restaging a past week must
// never publish a roundup for it). See scripts/ig-roundup.mjs.
const queuePath = path.join(process.cwd(), "content", "ig-queue", `${episode.slug}.json`);
let prevQueue = null;
try { prevQueue = JSON.parse(fs.readFileSync(queuePath, "utf8")); } catch { /* first staging */ }
const wentOutTheOldWay = Boolean(prevQueue?.posts?.some((p) => p.id === "episode-drop" && p.status !== "pending"));

if (!collabInvitesOn(moves)) warnings.push("collaborator invites off (decided 2026-12-16: 26 sent in three weeks, none accepted) — the venue is tagged, not invited; Andy's “Don't” on collab-invites-off puts them back");

// Andy answering "Don't" to tagging every picture puts the old 50/50 split back.
if (!imageTagsOn(moves)) {
  for (const p of posts) {
    if (!p.userTags) continue;
    p.abGroup = abBucket(p.id) ? "img-tagged" : "control";
    if (p.abGroup === "control") delete p.userTags;
  }
  warnings.push("image tags on half the posts — Andy answered “Don't” to tagging every picture");
}

const assetUrl = (id) => `${SITE}/assets/ig/${episode.slug}/${id}.jpg`;
const hasAsset = (id) => fs.existsSync(path.join(process.cwd(), "public", "assets", "ig", episode.slug, `${id}.jpg`));
let roundup = null;
if (args.includes("--no-roundup")) warnings.push("roundup off (--no-roundup)");
else if (!roundupIsOn(moves)) warnings.push("roundup off — Andy answered “Don't” on the dashboard");
else if (wentOutTheOldWay) warnings.push("roundup off — this week already went out with the episode card");
else if (!hasAsset("episode-drop")) warnings.push("roundup off — no cover card (run scripts/ig-promos.py)");
else {
  const { fold } = pickSingles(posts.map((p) => ({ id: p.id, tags: p.tags, feature: featureIds.has(p.id) })));
  const withBanner = stories.filter((s) => s.image && !s.social?.igSkip && hasAsset(s.id));
  roundup = buildRoundup({
    episode,
    stories: withBanner,
    bannerUrl: (s) => assetUrl(s.id),
    coverUrl: assetUrl("episode-drop"),
    tagsOf: (s) => resolveTags(s).tags,
    // Each slide tagged with its own venue (and act), as the single banner is, unless
    // Andy answered Don't on "roundup-slide-tags" (2026-11-09).
    ...(roundupSlideTagsOn(moves) ? { slideTagsOf: (s) => userTagsFor(resolveTags(s).tags, { everyone: artistTagsOn(moves), untaggable }) } : {}),
    hashtags: BASE_HASHTAGS,
  });
  if (roundup && !roundupSlideTagsOn(moves)) warnings.push("roundup slides untagged — Andy answered “Don't” on the dashboard");
  if (!roundup) warnings.push("roundup off — fewer than three stories have a banner");
  else if (!venueCarouselsOn(moves)) {
    // Since 2026-10-05 every story keeps its single post: a venue's carousel read 4
    // where the singles it replaced read three times that. See venueCarouselsOn.
    warnings.push(`every story keeps its single post — the roundup rides on top (${fold.length} would have folded)`);
  } else {
    // A venue's folded stories go out together, in one carousel of their own. A story
    // only leaves the singles if a carousel really carries it.
    const byVenue = new Map();
    for (const id of fold) {
      const handle = posts.find((x) => x.id === id).tags[0];
      byVenue.set(handle, [...(byVenue.get(handle) ?? []), id]);
    }
    for (const [handle, ids] of byVenue) {
      const [key, entry] = Object.entries(registry.handles ?? {}).find(([, v]) => v.handle === handle) ?? [];
      const folded = withBanner.filter((s) => ids.includes(s.id));
      const vr = key && buildVenueRoundup({
        key, name: entry.copyName ?? entry.name ?? handle, handle, episode,
        stories: folded, bannerUrl: (s) => assetUrl(s.id), hashtags: BASE_HASHTAGS,
      });
      if (!vr) continue; // one story on its own keeps its single post
      const slots = posts.filter((x) => vr.stories.includes(x.id)).map((x) => x.postAt).sort();
      for (let i = posts.length - 1; i >= 0; i--) if (vr.stories.includes(posts[i].id)) posts.splice(i, 1);
      // It goes out the morning of the first thing in it (never before publish day).
      const day = slots[0].slice(0, 10) < episode.date ? episode.date : slots[0].slice(0, 10);
      posts.push({ ...vr, postAt: etIso(day, DEFAULT_HOUR), permalink: `${SITE}/${episode.slug}`, dated: false, status: "pending" });
      warnings.push(`${handle}: ${MAX_SINGLES_PER_VENUE} single posts this week, and ${vr.stories.length} more in one carousel (${vr.stories.join(", ")})`);
    }
  }
}

// ── The floor: publish day, or the staging day when the week is staged after it
// (dripFloorDay in scripts/ig-schedule.mjs). No. 27 was staged at 01:05 the day after
// its date and nine posts whose day-before slots had passed were walked into that
// morning twenty minutes apart; they read half the usual. A post too close to move
// now keeps its own day and hour. Andy's "No, don't" on `late-start-spread` keeps the
// old floor.
const floorDay = dripFloorDay(episode.date, Date.now(), { on: lateStartFloorOn(moves) });
if (floorDay !== episode.date) {
  warnings.push(`late start: staged on ${floorDay}, after the episode's ${episode.date} — a dated post whose day-before has passed keeps its own day and hour instead of piling into this morning`);
}

// ── Timing: every dated post goes out the day before (assignTimingArms in
// scripts/ig-schedule.mjs). The rule since 2026-11-23, when four weeks of the half-and-
// half test read early shared 9 of 27 against day-of 6 of 27, ahead three weeks of four
// (the share is the reach). Runs before the spacing pass so an early post is spaced
// against whatever else is on its new day. The arm is kept on the post for the Monday
// review. Andy's answers on the dashboard: "Don't" on `all-posts-early` keeps the split
// running; "Don't" on `early-posts` puts every dated post back to its day-of slot.
{
  const mode = timingMode(moves);
  const dated = posts.filter((p) => p.dated);
  const arms = assignTimingArms(
    dated.map((p) => ({ key: p.id, day: p.postAt.slice(0, 10), hour: Number(p.postAt.slice(11, 13)), venue: p.tags[0]?.toLowerCase() })),
    { floorDay, flip: Number(episode.number) % 2 === 1, mode },
  );
  for (const p of dated) {
    const a = arms.get(p.id);
    p.timingArm = a.arm;
    p.postAt = etIso(a.day, a.hour);
  }
  const n = (arm) => dated.filter((p) => p.timingArm === arm).length;
  const room = n("no-room") ? `, ${n("no-room")} too close to publish to move` : "";
  if (mode === "day-of") warnings.push("timing: every dated post goes out day-of — Andy answered “Don't” to posting early on the dashboard");
  else if (mode === "split") warnings.push(`timing test (Andy answered “Don't” to making early the rule): ${n("early")} posts the day before, ${n("day-of")} day-of${room}`);
  else warnings.push(`timing: ${n("early")} dated posts go out the day before${room}`);
}

// ── Same-day spacing (A15) and the venue cap (A16). Stories were stamped with the
// slot they wanted and a collision walked +1h, so a busy Sunday went out
// 08:00/09:00/10:00/11:00. Resolve all of them at once instead: two hours apart,
// collisions walk earlier, overflow goes out the evening before. And no venue gets
// more than two posts a day — No. 15 spaced three and four Ijams banners properly
// and they still read 2, 2, 7 and 2, 6, 5, 1. Runs after the standing cap so a
// held-out repeat never takes a slot. See placeDaySlots in scripts/ig-schedule.mjs.
// And no day gets more than four story posts (MAX_POSTS_PER_DAY, the Dec 28 review:
// days with three or four posts read a median 46, days with five or six 36.5). Andy's
// "No, don't" on `four-posts-a-day` turns the day cap off.
{
  const maxPerDay = dayCapOn(moves) ? MAX_POSTS_PER_DAY : 0;
  if (!maxPerDay) warnings.push("day cap off — Andy answered “No, don't” to four posts a day on the dashboard");
  const slots = placeDaySlots(
    posts.map((p) => ({
      key: p.id,
      day: p.postAt.slice(0, 10),
      hour: Number(p.postAt.slice(11, 13)),
      venue: p.tags[0]?.toLowerCase(),
    })),
    { floorDay, maxPerDay },
  );
  for (const p of posts) {
    const s = slots.get(p.id);
    const next = etIso(s.day, s.hour);
    const moved = `(${p.postAt.slice(5, 16)} → ${next.slice(5, 16)})`;
    const why = s.venueCapped
      ? `to keep ${p.tags[0]} to ${MAX_VENUE_POSTS_PER_DAY} posts a day`
      : s.dayCapped
        ? `to keep the day to ${maxPerDay} posts`
        : `to keep ${SAME_DAY_GAP_H}h between same-day posts`;
    if (s.how === "over-venue-cap" || (s.how === "fallback" && s.venueCapped)) {
      warnings.push(`${p.id}: ${p.tags[0]} already has ${MAX_VENUE_POSTS_PER_DAY} posts on every day from publish day on — left on its own day, over the cap${next !== p.postAt ? ` ${moved}` : ""}`);
    } else if (s.how === "over-day-cap" || (s.how === "fallback" && s.dayCapped)) {
      warnings.push(`${p.id}: every day from publish day on already has ${maxPerDay} posts — left on its own day, over the day cap${next !== p.postAt ? ` ${moved}` : ""}`);
    } else if (next !== p.postAt) {
      const where = s.how === "days-before" ? "moved earlier in the week"
        : s.how === "evening-before" || s.how === "day-before" ? "moved to the day before"
        : s.how === "earlier" ? "moved earlier"
        : "shifted";
      warnings.push(`${p.id}: ${where} ${why} ${moved}`);
    }
    p.postAt = next;
  }
}

// ── One invite a week per venue (capInvitesPerVenue in scripts/ig-container.mjs). Two
// weeks of inviting every post (Nov 25 – Dec 6) sent eighteen invites and none was
// accepted; Ijams had three requests in one week and answered none. A venue's first
// story post of the week keeps the invite, its later posts carry the tag alone. Runs
// after the slots are final, because "first" is by postAt. Andy's "Don't" on
// `one-invite-a-week` puts the invite back on every post.
if (collabInvitesOn(moves)) {
  if (oneInviteAWeekOn(moves)) {
    const held = capInvitesPerVenue(posts);
    for (const p of held) warnings.push(`${p.id}: @${p.inviteHeld.join(" @")} already invited on an earlier post this week — tagged, not invited`);
  } else {
    warnings.push("every post invites its venue — Andy answered “Don't” to one invite a week on the dashboard");
  }
}

// ── Weekly promo pair (scripts/ig-promos.py). These OPEN the drip — they announce the
// episode and the tip line, so they must land before the stories they introduce.
// spaceOutPosts honours `lead`/`leadOrder` regardless of the clock times below.
// A9: aim at the next 09:00–13:00 window after the publish (the best cells in the
// slot table), so a 16:55 publish opens the drip the next morning, not at 17:00.
// Andy (2026-10-21): aim from the publish itself, never from the episode's date.
// The old floor was "episode date, 09:00", so No. 19, published Monday 16:37,
// skipped Tuesday's window and waited for Wednesday 09:01, a day behind the site.
// An after-midnight publish (No. 12 opened at 01:45) still waits for 09:00.
//
// The ceiling matters: leads are placed first and spaceOutPosts walks everything
// after them, so a lead pushed to tomorrow morning would drag tonight's stories
// along with it. Clamp the target to just before the earliest story so the cards
// still open the run without displacing the run.
const earliestStoryMs = posts.length
  ? Math.min(...posts.map((p) => new Date(p.postAt).getTime()))
  : Infinity;
// Room for the two lead cards plus a gap before the first story.
const promoCeiling = earliestStoryMs === Infinity
  ? Infinity
  : earliestStoryMs - 3 * MIN_GAP_MIN * 60000;

function isoPromoSlot(min) {
  return toIso(nextLeadWindow(Date.now(), promoCeiling) + min * 60000);
}
const promoDir = path.join(process.cwd(), "public", "assets", "ig", episode.slug);
const storyTitles = episode.stories.slice(0, 3).map((s) => s.title.split(" — ")[0].split(":")[0]);
const PROMOS = [
  {
    id: "call-the-ear",
    title: "Call the Ear (weekly ad)",
    offset: 0,
    caption: [
      "Know about a show, a pop-up, a grand opening, a food or drink special?",
      "",
      "Call or text the SoKno Ear: 865-252-6500",
      "",
      "A realtime AI assistant answers 24/7, takes the details in one quick conversation, and the city desk takes it from there. No forms, no waiting.",
      "",
      BASE_HASHTAGS,
    ].join("\n"),
  },
  {
    id: "episode-drop",
    title: `New episode (No. ${episode.number})`,
    offset: 1,
    caption: [
      `Episode No. ${episode.number} of The South Knoxville Ear is up — your ${episode.shortDate ?? ""} weekend, all in one place.`,
      "",
      `This week: ${episode.feature.title}. Plus ${storyTitles.join(", ")}, and more.`,
      "",
      "Read it and hear the audio briefing — link in bio",
      "",
      BASE_HASHTAGS,
    ].join("\n"),
  },
];
if (!adIsOn(moves)) warnings.push("the Call-the-Ear ad is off until Andy says otherwise (AD_HELD in ig-container.mjs)");
for (const pr of PROMOS) {
  const rel = `/assets/ig/${episode.slug}/${pr.id}.jpg`;
  if (!fs.existsSync(path.join(process.cwd(), "public", rel))) continue;
  // Held while the phone line changes — but a restage never erases an ad that already went out.
  if (pr.id === "call-the-ear" && !adIsOn(moves) && !prevQueue?.posts?.some((p) => p.id === pr.id && p.status && p.status !== "pending")) continue;
  if (pr.id === "episode-drop" && roundup) {
    // The roundup takes the episode card's place, and its slot, at the head of the drip.
    posts.push({
      ...roundup,
      fallbackCaption: pr.caption,
      postAt: isoPromoSlot(pr.offset),
      permalink: SITE,
      lead: true,
      leadOrder: pr.offset,
      status: "pending",
    });
    continue;
  }
  posts.push({
    id: pr.id,
    title: pr.title,
    postAt: isoPromoSlot(pr.offset),
    imageUrl: `${SITE}${rel}`,
    permalink: SITE,
    caption: pr.caption,
    tags: [],
    lead: true,
    leadOrder: pr.offset,
    status: "pending",
  });
}

// ── The teaser (scripts/ig-promos.py → teaser.jpg). The week's engravings as one
// contact sheet with no text: a guess-what's-on puzzle that follows the new-episode
// post and comes before the single stories (Andy, 2026-10-21). Four hours after the
// lead card, pulled earlier if a story is due sooner; leadOrder keeps it second.
const TEASER_LINES = [
  "Everything happening in SoKno this week, in one picture. How many can you guess?",
  "Guess what's up in the Dirty South this weekend.",
  "A dozen things happening in South Knoxville this week. Can you name them all?",
  "Something for every night in SoKno this week. Guess what's on.",
];
if (fs.existsSync(path.join(promoDir, "teaser.jpg"))) {
  const leadAt = new Date(isoPromoSlot(1)).getTime();
  const at = Math.max(leadAt + MIN_GAP_MIN * 60000, Math.min(leadAt + 4 * 3600000, earliestStoryMs - MIN_GAP_MIN * 60000));
  posts.push({
    id: "teaser",
    title: `Guess the week (No. ${episode.number})`,
    postAt: toIso(at),
    imageUrl: `${SITE}/assets/ig/${episode.slug}/teaser.jpg`,
    permalink: SITE,
    caption: [TEASER_LINES[episode.number % TEASER_LINES.length], "", "Go to SoKnoEar.com for the details.", "", BASE_HASHTAGS].join("\n"),
    tags: [],
    lead: true,
    leadOrder: 2,
    status: "pending",
  });
}

// ── The weekly Reel (scripts/ig-reel.py cuts it at publish; scripts/ig-reel.mjs is the
// entry). Publish day, 13:00, after the lead pair. Out since 2026-11-02 unless Andy
// answers "Don't" on `reel-comes-out`; also off when there is no mp4, or when this week
// already went out before a Reel was cut for it (restaging a posted week must never add
// a post to it).
{
  const reelRel = `/assets/ig/${episode.slug}/reel.mp4`;
  const hasReel = fs.existsSync(path.join(process.cwd(), "public", reelRel));
  const weekIsOut = Boolean(prevQueue?.posts?.some((p) => p.status === "posted"));
  const hadReel = Boolean(prevQueue?.posts?.some((p) => p.id === "reel"));
  // REEL_LATE=1 adds a Reel to a week already under way (Andy asked for No. 21's on Nov 3).
  if (!reelIsOn(moves)) warnings.push("no Reel");
  else if (!hasReel) warnings.push("no Reel — public/assets/ig/<slug>/reel.mp4 not built (make it with /brag-slim)");
  else if (weekIsOut && !hadReel && !process.env.REEL_LATE) warnings.push("Reel not added — this week already went out without one (REEL_LATE=1 adds it)");
  else {
    let cut = {};
    try { cut = JSON.parse(fs.readFileSync(path.join(process.cwd(), "public", "assets", "ig", episode.slug, "reel.json"), "utf8")); } catch { /* an older cut */ }
    posts.push(buildReelPost({
      episode,
      videoUrl: `${SITE}${reelRel}`,
      coverUrl: `${SITE}/assets/ig/${episode.slug}/reel.jpg`,
      hashtags: BASE_HASHTAGS,
      site: SITE,
      seconds: cut.seconds,
      stories: cut.stories,
    }));
  }
}

// Never let a burst out the door: past-due and tightly-packed slots get walked
// forward so at most one post fires per cron tick. See scripts/ig-schedule.mjs.
const { posts: spacedPosts, moved } = spaceOutPosts(posts, Date.now());
if (moved) warnings.push(`${moved} post(s) were past due or too tightly packed — rescheduled to keep ${MIN_GAP_MIN} min between posts`);

// Instagram is frozen (Andy, 2026-12-11) until he answers "Go ahead" on the dashboard
// move `instagram-restart`: the week is staged so it is ready, but never approved.
const frozen = instagramFrozen(moves);
if (frozen) warnings.push("INSTAGRAM FROZEN (Andy, 2026-12-11) — staged, not approved; nothing posts until he answers Go ahead on “Start the drip again”, then scripts/ig-freeze.sh thaw on the VPS and ig-approve.mjs --force");

const queue = {
  slug: episode.slug,
  episode: `Vol. ${episode.volume} — No. ${episode.number}`,
  approved: false,
  posts: spacedPosts,
  ...(frozen ? { pausedAt: new Date().toISOString(), pausedNote: "Instagram frozen (Andy, 2026-12-11). Answer Go ahead on the dashboard move instagram-restart, then scripts/ig-freeze.sh thaw and ig-approve.mjs --force." } : {}),
};

const outDir = path.join(process.cwd(), "content", "ig-queue");
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, `${episode.slug}.json`);

// Restage-safe merge: NEVER reset what already happened. If a queue exists for this
// slug, carry forward approval + the status of any post that isn't still pending —
// without this, restaging after edits would re-post the whole week.
if (fs.existsSync(outPath)) {
  try {
    const prev = JSON.parse(fs.readFileSync(outPath, "utf8"));
    queue.approved = frozen ? false : (prev.approved ?? false);
    let kept = 0;
    for (const p of queue.posts) {
      const old = (prev.posts ?? []).find((o) => o.id === p.id);
      if (old && old.status && old.status !== "pending") {
        p.status = old.status;
        if (old.igMediaId) p.igMediaId = old.igMediaId;
        if (old.postedAt) p.postedAt = old.postedAt;
        if (old.error) p.error = old.error;
        kept++;
      }
    }
    if (kept) console.log(`  (merge: preserved ${kept} already-posted/skipped status(es); approved=${queue.approved})`);
  } catch { /* unreadable previous queue — stage fresh */ }
}
fs.writeFileSync(outPath, JSON.stringify(queue, null, 2) + "\n");

if (jsonOnly) {
  console.log(JSON.stringify(queue, null, 2));
} else {
  console.log(`\n★ Instagram queue — ${queue.episode} (${posts.length} posts)`);
  console.log(`  staged at ${path.relative(process.cwd(), outPath)} · approved: ${queue.approved}\n`);
  for (const p of posts) {
    const when = new Date(p.postAt);
    console.log("─".repeat(64));
    console.log(`${DOW[when.getDay()]} ${when.toLocaleDateString("en-US", { month: "short", day: "numeric" })} · ${when.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}   [${p.id}]`);
    console.log(p.slides?.length ? `carousel: ${p.slides.length} slides — ${p.stories.join(", ")}` : `image: ${p.imageUrl}`);
    console.log(`tags:  ${p.tags.length ? p.tags.join(" ") : "(none)"}`);
    console.log("");
    console.log(p.caption.split("\n").map((l) => "  " + l).join("\n"));
    console.log("");
  }
  console.log("─".repeat(64));
  if (warnings.length) {
    console.log("\n⚠ warnings:");
    for (const w of warnings) console.log(`  · ${w}`);
  }
  console.log(`\nApprove with:  node scripts/ig-approve.mjs ${episode.slug}\n`);
}
