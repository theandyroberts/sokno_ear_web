// Per-venue display switches (Andy, 2026-12-12), set in content/venues.json:
//
//   "showArt": false    → no Ear artwork on any story at this venue
//   "showLogo": false   → no venue logo anywhere (the plain name stands in)
//
// Both off makes the venue PLAIN: its stories move to the bottom of the episode as a
// headline and text only — no artwork, logo, deck, facts, ticket, sources, share
// button or story page — and they are left out of the cards up top, the right-column
// lineup, day pages, search, the newsletter, the venue notes and every Instagram post
// (singles, the roundup, the reel). Turn either switch back on and the stories return
// to the normal flow with nothing else to change. The Pink Cactus was the first.
//
// One file for the site (lib/episodes.ts, lib/venues.ts) and the scripts (ig-queue,
// newsletter, venue-notify), so a plain venue is plain everywhere.

/** @param {any} venue */
export const artOff = (venue) => venue?.showArt === false;
/** @param {any} venue */
export const logoOff = (venue) => venue?.showLogo === false;
/** @param {any} venue */
export const isPlainVenue = (venue) => artOff(venue) && logoOff(venue);

/** Registry key for a free-text place ("The Pink Cactus · 1147 Sevier Ave"): longest alias wins. */
export function matchVenueKey(text, venues) {
  if (!text) return null;
  const hay = String(text).toLowerCase();
  let best = null;
  let bestLen = 0;
  for (const [key, v] of Object.entries(venues ?? {})) {
    for (const alias of v.match ?? []) {
      if (alias.length > bestLen && hay.includes(alias.toLowerCase())) { best = key; bestLen = alias.length; }
    }
  }
  return best;
}

/** The registry key a story belongs to: its venueKey, else its event location, else its Where fact. */
export function storyVenueKey(story, venues) {
  if (story?.venueKey && venues?.[story.venueKey]) return story.venueKey;
  const where = story?.facts?.find((f) => /^(where|venue)$/i.test(f.label))?.value;
  return matchVenueKey(story?.event?.locationName, venues) ?? matchVenueKey(where, venues);
}

export function isPlainStory(story, venues) {
  const key = storyVenueKey(story, venues);
  return Boolean(key && isPlainVenue(venues[key]));
}

/** Strip a story down to what a plain venue gets: the headline and the text. */
export function plainStory(story) {
  return {
    id: story.id, label: story.label, labelColor: story.labelColor, days: story.days,
    layout: "textOnly", title: story.title, facts: [], body: story.body,
    hideLinks: true, plain: true,
  };
}

const pointsAt = (href, ids) => {
  if (!href) return false;
  const id = href.split("#")[1] ?? href.split("/").filter(Boolean).at(-1);
  return ids.has(id);
};

/**
 * Apply the venues' switches to an episode: plain stories move to `plainStories` (and out
 * of the feature slot, the cards and the calendar); art-off venues lose their pictures.
 * Pure — returns a new episode, never touches the file.
 */
export function applyVenueDisplay(episode, venues) {
  if (!episode || !venues) return episode;
  const all = [episode.feature, ...(episode.stories ?? [])].filter(Boolean);
  const plain = all.filter((s) => isPlainStory(s, venues));
  const plainIds = new Set(plain.map((s) => s.id));
  const noArt = (s) => {
    const key = storyVenueKey(s, venues);
    if (!key || !artOff(venues[key])) return s;
    const { image, imageCaption, imageZoom, ...rest } = s;
    return { ...rest, layout: "textOnly" };
  };
  const normal = all.filter((s) => !plainIds.has(s.id)).map(noArt);
  if (!normal.length) return episode; // never leave an episode with no lead story
  // If the lead story is plain, the next story in line takes the lead.
  const [feature, ...stories] = normal;
  // A card up top is a picture, so art-off stories lose their card too.
  const artOffIds = new Set(all.filter((s) => artOff(venues[storyVenueKey(s, venues)])).map((s) => s.id));
  return {
    ...episode,
    feature,
    stories,
    plainStories: plain.map(plainStory),
    scanner: (episode.scanner ?? []).filter((c) => !pointsAt(c.href, plainIds) && !pointsAt(c.href, artOffIds)),
    sidebar: episode.sidebar
      ? { ...episode.sidebar, calendar: (episode.sidebar.calendar ?? []).filter((c) => !pointsAt(c.href, plainIds)) }
      : episode.sidebar,
  };
}
