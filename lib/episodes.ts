import fs from "node:fs";
import path from "node:path";
import { EpisodeSchema, type Episode } from "./schema";
import { loadVenues } from "./venues";
import { applyVenueDisplay } from "@/scripts/venue-display.mjs";

const DEFAULT_DIR = path.join(process.cwd(), "content", "episodes");
const DRAFTS_DIR = path.join(process.cwd(), "content", "drafts");

export function loadEpisodes(dir: string = DEFAULT_DIR): Episode[] {
  if (!fs.existsSync(dir)) return [];
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));
  // Each venue's showArt/showLogo switches (content/venues.json) apply here, once, so every
  // page that reads an episode — home, story pages, day pages, search — sees the same thing.
  const venues = loadVenues();
  const episodes = files.map((f) => {
    const raw = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    return applyVenueDisplay(EpisodeSchema.parse(raw), venues);
  });
  return episodes.sort((a, b) => (a.slug < b.slug ? 1 : -1));
}

export function getLatest(dir?: string): Episode {
  const all = loadEpisodes(dir);
  if (all.length === 0) throw new Error("No episodes found");
  return all[0];
}

export function getBySlug(dir: string | undefined, slug: string): Episode | null {
  return loadEpisodes(dir).find((e) => e.slug === slug) ?? null;
}

export function getPast(dir?: string): Episode[] {
  return loadEpisodes(dir).slice(1);
}

/** The queued, unpublished episode (content/drafts) — shown only at /next, never indexed. */
export function getNext(): Episode | null {
  return loadEpisodes(DRAFTS_DIR)[0] ?? null;
}

/** A draft episode by slug — lets story deep links resolve before publish (noindex). */
export function getDraftBySlug(slug: string): Episode | null {
  return loadEpisodes(DRAFTS_DIR).find((e) => e.slug === slug) ?? null;
}

/** Reorder an episode so `storyId` is the feature and everything else shuffles down. Null if not found. */
export function promoteStory(episode: Episode, storyId: string): Episode | null {
  const all = [episode.feature, ...episode.stories];
  const promoted = all.find((s) => s.id === storyId);
  if (!promoted) return null;
  return { ...episode, feature: promoted, stories: all.filter((s) => s.id !== storyId) };
}

const LEAD_DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
/** The calendar days (YYYY-MM-DD) a story runs: its weekday names counted forward from the
 *  episode date (a Wednesday). No days = the whole week, which never rotates out. */
function storyDates(episodeDate: string, days: string[] | undefined): string[] | null {
  const start = new Date(`${episodeDate}T12:00:00Z`);
  const offs = (days ?? []).map((d) => LEAD_DOW.indexOf(String(d).slice(0, 3))).filter((i) => i > -1)
    .map((i) => (i - start.getUTCDay() + 7) % 7);
  if (!offs.length) return null;
  return offs.sort((a, b) => a - b).map((o) => new Date(start.getTime() + o * 86400000).toISOString().slice(0, 10));
}

/**
 * The home page's lead follows the weekend (Andy, 2026-12-22). Once the lead story's last
 * day has passed, the next story still to come takes the top slot, with its own square
 * picture as it is: no 3:2 art is made for it. A Thursday lead gives way to a Friday
 * story, then Saturday's, then Sunday's; a lead that runs all weekend never moves.
 *
 * The pick: soonest next day; on a tie the story with the fewest days (a one-night event
 * beats an all-weekend one); then page order. Never a standing item, a text-only story or
 * The 808. The finished lead goes to the bottom of the stories. Once the whole weekend is
 * over, the last day's story stays on top until the next episode publishes: a Monday
 * visitor should not meet Saturday night's headline again (Andy, 2026-12-28). Pure; only
 * the home page calls it, so the episode's own address, the archive and every shared link
 * keep the order as published.
 */
export function rotateLead(episode: Episode, now: number = Date.now()): Episode {
  const today = new Date(now).toLocaleDateString("en-CA", { timeZone: "America/New_York" });
  const lead = storyDates(episode.date, episode.feature.days);
  if (!lead || lead[lead.length - 1] >= today) return episode;
  const picks = episode.stories
    .map((s, i) => {
      const next = storyDates(episode.date, s.days)?.find((d) => d >= today);
      return { s, i, next, span: s.days?.length ?? 9 };
    })
    .filter(({ s }) => s.image && s.layout !== "textOnly" && !s.social?.standing && s.venueKey !== "the-808");
  const upcoming = picks.filter((p) => p.next)
    .sort((a, b) => (a.next! < b.next! ? -1 : a.next! > b.next! ? 1 : a.span - b.span || a.i - b.i));
  // The weekend is over: the story from its last day holds the top (latest last day, then
  // the fewest days, then page order), as long as it ran later than the lead did.
  const latest = picks.map((p) => ({ ...p, last: storyDates(episode.date, p.s.days)?.slice(-1)[0] }))
    .filter((p) => p.last && p.last > lead[lead.length - 1])
    .sort((a, b) => (a.last! > b.last! ? -1 : a.last! < b.last! ? 1 : a.span - b.span || a.i - b.i));
  const pick = upcoming[0] ?? latest[0];
  if (!pick) return episode; // nothing ran after the lead: the episode stands as published
  const feature = pick.s;
  return { ...episode, feature, stories: [...episode.stories.filter((s) => s.id !== feature.id), episode.feature] };
}

const CAL_MONTHS: Record<string, number> = {
  JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5,
  JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11,
};
const CAL_WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/**
 * Weekday abbreviation ("Thu") for a sidebar calendar row.
 *
 * Rows carry only a month abbrev and a day ("AUG" / "20") — no year — so the year
 * comes from the episode. A row that would land far in the past is read as next
 * year's instead (a late-December episode teasing a January date). Returns
 * undefined for anything unparseable so callers can mark the row undatable rather
 * than filing it under a wrong day.
 */
export function calendarRowDay(month: string, day: string, episodeDate: string): string | undefined {
  const m = CAL_MONTHS[month.trim().toUpperCase().slice(0, 3)];
  const d = Number(String(day).trim());
  if (m === undefined || !Number.isInteger(d) || d < 1 || d > 31) return undefined;

  const ep = new Date(`${episodeDate}T00:00:00`);
  if (Number.isNaN(ep.getTime())) return undefined;

  let dt = new Date(ep.getFullYear(), m, d);
  // More than ~6 months behind the episode reads as next year, not last year.
  if (dt.getTime() < ep.getTime() - 180 * 86400000) dt = new Date(ep.getFullYear() + 1, m, d);
  // JS rolls Feb 31 into March — reject rather than report the rolled-over day.
  if (dt.getMonth() !== m || dt.getDate() !== d) return undefined;

  return CAL_WEEKDAYS[dt.getDay()];
}
