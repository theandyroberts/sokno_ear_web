// The research pass's guard rails, as pure functions so they can be tested.
//
// Why this exists: No. 16 was researched from venue websites alone and ran nine Ijams
// Park stories on the weekend a music venue opened on Sevier Avenue, First Friday filled
// Old Sevier, and a play closed at the Borderland Playhouse. None of it was on a website;
// all of it was on the Old Sevier District's Instagram (Andy, 2026-10-02). A routine that
// says "check Old Sevier" is not enough. This makes skipping a source a failed check.

/** Stories in an episode, feature first. */
export function allStories(episode) {
  return [episode.feature, ...(episode.stories ?? [])].filter(Boolean);
}

/** Story count per location pill. */
export function districtTable(episode) {
  const table = {};
  for (const s of allStories(episode)) table[s.label] = (table[s.label] ?? 0) + 1;
  return table;
}

/**
 * @param {{ _rules: any, sources: any[] }} registry  content/sources.json
 * @param {{ checked?: Record<string, any>, leads?: any[], quiet?: Record<string, string> } | null} log
 *        content/research/<slug>.json
 * @param {any} episode  the draft
 * @returns {{ errors: string[], warnings: string[], table: Record<string, number> }}
 */
/** Episodes from this date on must say who the act is (or that there is none). */
export const ACT_GATE_FROM = "2026-10-21";

export function checkResearch(registry, log, episode, handles = null, contacts = null) {
  const errors = [];
  const warnings = [];
  const rules = registry._rules ?? {};
  const table = districtTable(episode);
  const ids = new Set(allStories(episode).map((s) => s.id));

  if (!log) {
    errors.push("no research log for this episode: content/research/<slug>.json");
    return { errors, warnings, table };
  }
  const checked = log.checked ?? {};

  // 1. Every weekly source was looked at.
  for (const src of registry.sources) {
    if (src.weekly === false) continue;
    const c = checked[src.key];
    if (!c) {
      errors.push(`not checked: ${src.name} (${src.key})`);
    } else if (c.unreadable) {
      const line = `could not read ${src.name}: ${c.unreadable}`;
      if (src.hub) errors.push(`${line} — the hub has to be read; find another way in`);
      else warnings.push(line);
    } else if (src.instagram && !src.gated && c.how === "web") {
      errors.push(`${src.name}: only the website was read; its events are on @${src.instagram}`);
    }
  }

  // 2. Every lead ended up somewhere.
  for (const lead of log.leads ?? []) {
    if (lead.story) {
      if (!ids.has(lead.story)) errors.push(`lead "${lead.what}" points at story "${lead.story}", which is not in the episode`);
    } else if (!lead.skipped) {
      errors.push(`lead "${lead.what}" is neither a story nor skipped with a reason`);
    }
  }
  const hub = registry.sources.find((s) => s.hub);
  if (hub && checked[hub.key] && !checked[hub.key].unreadable && !(log.leads ?? []).some((l) => l.source === hub.key)) {
    warnings.push(`no leads logged from ${hub.name}; it posts every week`);
  }

  // 2b. Excluded places never appear (Andy, 2026-11-27: SoKno Sourdough is out of the Ear
  //     for good — no story, mention, tag or party stop). Searches the whole draft, so a
  //     passing mention in another venue's story or an Instagram tag fails it too.
  const draftText = JSON.stringify(episode).toLowerCase();
  for (const ex of rules.excluded ?? []) {
    const hit = (ex.names ?? []).find((n) => draftText.includes(String(n).toLowerCase()));
    if (hit || draftText.includes(`"${ex.key}"`)) errors.push(`the draft mentions ${ex.names?.[0] ?? ex.key} ("${hit ?? ex.key}"); it is excluded from the Ear: ${ex.why}`);
  }

  // 3. The week is spread across the beat.
  const total = allStories(episode).length;
  const ijams = table["Ijams Nature Center"] ?? 0;
  const oldSevier = table["Old Sevier"] ?? 0;
  if (rules.ijamsMaxStories != null && ijams > rules.ijamsMaxStories) {
    errors.push(`${ijams} Ijams Nature Center stories; the most in one episode is ${rules.ijamsMaxStories}. Keep the park's biggest things and drop the weekly classes`);
  } else if (rules.ijamsMaxShare != null && total >= 6 && ijams / total > rules.ijamsMaxShare) {
    errors.push(`Ijams Nature Center is ${ijams} of ${total} stories; it may be a third at most`);
  }
  if (rules.oldSevierMinStories != null && oldSevier < rules.oldSevierMinStories) {
    const why = log.quiet?.["Old Sevier"];
    if (why) warnings.push(`Old Sevier has ${oldSevier} stories (logged as a quiet week: ${why})`);
    else errors.push(`Old Sevier has ${oldSevier} stories; it needs at least ${rules.oldSevierMinStories}, or a reason under "quiet" in the log`);
  }

  // 4. Every story names its act, or says there is none (Andy, 2026-10-09: "tags the
  //    venue and artist"). No. 18 ran the artist-tag code with no artist in any story:
  //    the rule was in the task and nothing refused a draft that skipped it. This does.
  if (String(episode.date ?? "") >= ACT_GATE_FROM) {
    for (const s of allStories(episode)) {
      const social = s.social ?? {};
      const act = social.igAct;
      if (!act || typeof act !== "object") {
        errors.push(`${s.id}: no social.igAct — name the act's handle key ({ key }) or say why there is none ({ none: "…" })`);
      } else if (act.key) {
        if (!(social.igTags ?? []).includes(act.key)) errors.push(`${s.id}: the act "${act.key}" is not in social.igTags, so the picture won't tag them`);
        if (handles && !handles[act.key]) errors.push(`${s.id}: the act "${act.key}" is not in content/ig-handles.json — add it, verified from the venue's post or the act's own profile`);
      } else if (!act.none || String(act.none).trim().length < 3) {
        errors.push(`${s.id}: social.igAct needs a key or a reason under "none"`);
      }
      // Everything tagged gets a note (Andy, 2026-12-08), so every tag needs a contact
      // record: by key, by Instagram handle, or through a contact's aliases. No record
      // means nobody researched a route; the fix is research, never dropping the tag.
      if (contacts) {
        const norm = (v) => String(v ?? "").replace(/^@/, "").toLowerCase();
        const known = new Set();
        for (const [k, c] of Object.entries(contacts)) { known.add(norm(k)); if (c.instagram) known.add(norm(c.instagram)); for (const a of c.aliases ?? []) known.add(norm(a)); }
        for (const tag of social.igTags ?? []) {
          const k = norm(tag);
          const handle = norm(handles?.[k]?.handle);
          if (!known.has(k) && !(handle && known.has(handle))) errors.push(`${s.id}: "${tag}" is tagged but has no record in content/contacts.json — research a route (site, email, form, DM) and add one; everything tagged gets a note`);
        }
      }
    }
  }

  // 5. Decks are one thought, nine words at most, and optional (Andy, 2026-10-26: "WAAAAY
  //    too much text after the headline"; No. 20's first drafts ran 25-37 words).
  if (String(episode.date ?? "") >= DECK_CAP_FROM) {
    for (const s of allStories(episode)) {
      const words = String(s.deck ?? "").trim().split(/\s+/).filter(Boolean).length;
      if (words > DECK_MAX_WORDS) errors.push(`${s.id}: the deck is ${words} words; the cap is ${DECK_MAX_WORDS}. One thought that adds to the headline, or no deck at all`);
    }
  }

  return { errors, warnings, table };
}

/** Episodes from this date on keep decks to DECK_MAX_WORDS words (or none). */
export const DECK_CAP_FROM = "2026-10-28";
export const DECK_MAX_WORDS = 9;
