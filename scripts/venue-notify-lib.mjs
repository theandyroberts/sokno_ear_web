// The pure half of scripts/venue-notify.mjs: which venues an episode mentions, who
// gets a note this week, and what the note says. No I/O here, so tests can drive it.
//
// The rule (Andy, 2026-09-23): every venue the Ear covers gets told, every week.
// FIRST contact with a venue is a draft Andy sends himself, from his own account —
// a relationship starts with a person. Once `introduced` is set on the contact,
// the weekly note goes out automatically at publish.

export const SITE = "https://soknoear.com";
export const IG_PROFILE = "https://www.instagram.com/soknoear/";

// Andy gets a copy of each outreach send unless he is already a recipient
// (including the default preview). Reply-To alone does not deliver a copy.
export function outreachBcc(to) {
  const andy = "andy@note15.com";
  const recipients = (Array.isArray(to) ? to : [to])
    // Keep quoted display names together when accepting a recipient list.
    .flatMap((value) => String(value ?? "").match(/(?:"(?:\\.|[^"\\])*"|<[^<>]*>|[^,;])+/g) ?? [])
    .map((value) => (value.match(/<([^<>]+)>/)?.[1] ?? value).trim().toLowerCase());
  return recipients.includes(andy) ? undefined : [andy];
}

export const SIGNATURE = [
  "Andy Roberts",
  "",
  "310-292-4925 andy@note15.com",
  "Editor, The South Knoxville Ear — South Knoxville Events & Rumors",
  "Note Fifteen Marketing",
  "soknoear.com · @soknoear",
].join("\n");

/**
 * Every venue an episode references, with the stories that reference it.
 * Primary signal is `social.igTags` (keys shared with content/ig-handles.json and
 * content/contacts.json). Fallback is the contact's `match` strings against the
 * story's Where/Venue facts and title — for stories that were never tagged.
 *
 * @returns {{ venues: Map<string, {key: string, stories: Array}>, unresolved: Array<{id: string, where: string}> }}
 */
export function resolveVenues(episode, contacts) {
  const stories = [episode.feature ? { ...episode.feature, __isFeature: true } : null, ...(episode.stories ?? [])].filter(Boolean);
  const venues = new Map();
  const unresolved = [];
  // Instagram tags with no contact behind them (Andy, 2026-12-04: Firenze opened at
  // Kern's, was tagged, and got no first-contact note because the story filed under
  // Kern's alone). Listed so a new business can be added to contacts.json.
  const taggedUnknown = [];
  const add = (key, story) => {
    if (!venues.has(key)) venues.set(key, { key, stories: [] });
    const v = venues.get(key);
    if (!v.stories.some((s) => s.id === story.id)) v.stories.push(story);
  };

  for (const s of stories) {
    const keys = new Set();
    for (const t of s.social?.igTags ?? []) {
      const k = String(t).replace(/^@/, "").toLowerCase();
      if (contacts[k]) keys.add(k);
      else {
        const norm = (v) => String(v ?? "").replace(/^@/, "").toLowerCase();
        // A handle, or an alias: a person whose own tag belongs with their business
        // (Justin Chavez → The Comedy Sphere), so one note covers both.
        const byHandle = Object.entries(contacts).find(([, c]) => norm(c.instagram) === k || (c.aliases ?? []).some((a) => norm(a) === k));
        if (byHandle) keys.add(byHandle[0]);
        else taggedUnknown.push({ id: s.id, tag: k });
      }
    }
    const where = (s.facts ?? []).filter((f) => /^(where|venue)$/i.test(f.label ?? "")).map((f) => f.value).join(" · ");
    const hay = `${where} ${s.title ?? ""}`.toLowerCase();
    for (const [k, c] of Object.entries(contacts)) {
      if (keys.has(k)) continue;
      if ((c.match ?? []).some((m) => m && hay.includes(String(m).toLowerCase()))) keys.add(k);
    }
    if (!keys.size && where) unresolved.push({ id: s.id, where });
    for (const k of keys) add(k, s);
  }
  // Lead with a story that's about the venue alone (Andy, 2026-10-27): the Halloween
  // pub crawl went to seven venues as their first link, and none of them could find
  // themselves in it. Stories shared with other venues sink; episode order otherwise.
  const shared = new Map();
  for (const v of venues.values()) for (const s of v.stories) shared.set(s.id, (shared.get(s.id) ?? 0) + 1);
  for (const v of venues.values()) v.stories.sort((a, b) => shared.get(a.id) - shared.get(b.id));
  return { venues, unresolved, taggedUnknown };
}

const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/**
 * The last calendar day (YYYY-MM-DD) a story's event runs, from its `days` —
 * weekday names counted forward from the episode date (a Wednesday). A story
 * with no days runs the whole Wed–Sun week.
 */
export function lastEventDay(episode, story) {
  const start = new Date(`${episode.date}T12:00:00Z`);
  const offsets = (story.days ?? []).map((d) => DOW.indexOf(String(d).slice(0, 3))).filter((i) => i > -1)
    .map((i) => (i - start.getUTCDay() + 7) % 7);
  const off = offsets.length ? Math.max(...offsets) : 4;
  return new Date(start.getTime() + off * 86400000).toISOString().slice(0, 10);
}

/**
 * The point of a venue note is a reason to reshare BEFORE the event (Andy,
 * 2026-09-25). Keep only stories whose last day is today or later, in Knoxville time.
 */
export function upcomingStories(episode, stories, now = Date.now()) {
  const today = new Date(now).toLocaleDateString("en-CA", { timeZone: "America/New_York" });
  return stories.filter((s) => lastEventDay(episode, s) >= today);
}

/**
 * Decide what happens for each venue this week.
 *   send     — introduced, has an email, not already notified for this slug; `cc` rides along
 *   draft    — no `introduced` date yet: write the note for Andy to send himself
 *   no-email — introduced (or not) but nothing to send to; Andy DMs or we find one
 *   done     — already sent for this episode
 */
export function planNotifications(venues, contacts, sentLog = {}) {
  const plan = [];
  for (const v of venues.values()) {
    const c = contacts[v.key] ?? {};
    const to = c.to ?? c.email ?? null;
    let action;
    if (sentLog[v.key]) action = "done";
    else if (!c.introduced) action = "draft";
    else if (!to) action = "no-email";
    else action = "send";
    const cc = Array.isArray(c.cc) ? c.cc.filter(Boolean) : c.cc ? [c.cc] : [];
    plan.push({ key: v.key, name: c.name ?? v.key, to, cc, action, stories: v.stories, contact: c });
  }
  return plan.sort((a, b) => a.name.localeCompare(b.name));
}

export const storyUrl = (episode, s) => `${SITE}/${episode.slug}/${s.id}`;

const TZ = "America/New_York";
const DAY_NAMES = { Sun: "Sunday", Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday" };
/** "Friday around 10 AM", in Knoxville time, from a queue slot. */
export function whenLine(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const weekday = new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: TZ }).format(d);
  const hour = new Intl.DateTimeFormat("en-US", { hour: "numeric", timeZone: TZ }).format(d);
  return `${weekday} around ${hour}`;
}
/** "Saturday" for a story's first listed day, else "this weekend". */
const eventDay = (s) => DAY_NAMES[String(s.days?.[0] ?? "").slice(0, 3)] ?? "this weekend";
const shortTitle = (s) => s.social?.igBanner?.[0] ?? s.title;

const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const FONT = "font-family:Georgia,'Times New Roman',serif;";
const P = `margin:0;${FONT}font-size:16px;line-height:1.55;color:#171512;`;
const A = `style="color:#A94A34;"`;
const cell = (inner, pad = "0 24px 14px") => `  <tr><td style="padding:${pad};${P}">${inner}</td></tr>\n`;
const shell = (rows) => `<!doctype html><html><head><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"></head><body style="margin:0;padding:0;background:#e9dcc4;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#e9dcc4;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px;background:#F3E8D2;border:1px solid #171512;">
  <tr><td align="center" style="padding:18px 24px 10px;"><a href="${SITE}" target="_blank" style="text-decoration:none;color:#171512;"><div style="${FONT}font-size:19px;font-weight:bold;letter-spacing:0.02em;text-transform:uppercase;color:#171512;">★ The South Knoxville Ear ★</div><div style="${FONT}font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#A94A34;margin-top:4px;">South Knoxville Events &amp; Rumors</div></a></td></tr>
  <tr><td style="padding:0 24px 16px;"><div style="border-top:2px solid #171512;font-size:0;line-height:0;height:0;">&nbsp;</div></td></tr>
${rows}</table></td></tr></table></body></html>`;
const heading = (txt) => cell(`<span style="${FONT}font-size:12px;letter-spacing:0.16em;text-transform:uppercase;color:#A94A34;">${esc(txt)}</span>`, "6px 24px 8px");

// The ask. "Share anything you like, it would be a big help" (Andy, 2026-10-23) either
// didn't land or confused people (Andy, 2026-12-08), so the note now says plainly what
// a share is and shows three ways to do one.
const ASK = "If you can give it a share, that's the help we need.";

/**
 * The Instagram line for one story: the live post if it is up, else when it goes up.
 * `ig` is keyed by story id: { postAt, permalink }.
 */
function igLineFor(story, ig, contact, over) {
  const info = ig?.[story.id];
  const tag = contact.instagram ? `, tagging ${contact.instagram}` : "";
  if (info?.permalink) return { text: `Instagram post: ${info.permalink}`, href: info.permalink, live: true };
  const when = info?.postAt ? whenLine(info.postAt) : null;
  if (when && !over) return { text: `Instagram: our post about it goes up ${when} from @soknoear${tag}. I'll email you the link the moment it's live.`, live: false };
  return { text: `Instagram: ${over ? "it went" : "the week's picks go"} out from @soknoear${tag}${over ? "" : " over the weekend"}.`, live: false };
}

function howTo(lead, url) {
  const day = eventDay(lead);
  return {
    steps: [
      { key: "instagram", head: "Instagram", body: `When our post is up, tap the arrow under it and choose "Add post to your story", or "Repost" to put it on your grid. We tag you, so it also sits in your Tagged tab.` },
      { key: "facebook", head: "Facebook (Nextdoor and LinkedIn work the same)", body: `Paste the link into a post. The picture and the headline appear on their own; add a line of yours above it.` },
      { key: "anywhere", head: "Everywhere else", body: `Put the link in your newsletter, on your website or events page, on the chalkboard by the door, in a text to the regulars.` },
    ],
    examples: [
      `We're in this week's South Knoxville Ear: ${shortTitle(lead)}. ${url}`,
      `The Ear wrote us up. Read it, then come see us ${day}: ${url}`,
    ],
  };
}

/**
 * The weekly note. Plain text first — it has to read like a person wrote it —
 * with an HTML twin that is the same words, linked. No pictures in any venue or
 * artist email (Andy, 2026-12-17): text and links only. `first` is the
 * introduction variant Andy sends himself.
 * `ig` (optional) is the Instagram plan for this episode, keyed by story id.
 */
export function renderMessage({ episode, name, contact = {}, stories, first = false, now = Date.now(), ig = null }) {
  const who = contact.salutation ?? (contact.people?.[0]?.name ? `Hi ${contact.people[0].name.split(" ")[0]},` : `Hiya ${name} team,`);
  const ep = `No. ${episode.number}`;
  const when = episode.shortDate ?? episode.dateLabel ?? episode.date;
  const n = stories.length;
  const igTag = contact.instagram ? `, tagging ${contact.instagram}` : "";
  // The drip runs Wed–Sun. A note sent after that (a first contact Andy gets to late)
  // has to say "went", not "goes". And not every story is queued — the standing cap
  // holds repeats — so with several stories the claim is about the week's picks.
  const over = now > new Date(`${episode.date}T00:00:00-04:00`).getTime() + 6 * 86400000;
  const igLine = n === 1
    ? `It ${over ? "went" : "also goes"} out on Instagram ${over ? "" : "over the weekend "}from @soknoear${igTag}, too.`
    : `The week's picks ${over ? "went" : "go"} out on Instagram ${over ? "" : "over the weekend "}from @soknoear${igTag}, too.`;

  // The weekly note to a venue we already know (Andy, 2026-12-08): the links right up
  // top for the experienced — the story and its Instagram post — then a plain how-to
  // for the rest. With several stories every one is listed,
  // titled so the venue can tell which is theirs, its own story first (Andy, 2026-10-27).
  if (!first) {
    const lead = stories[0];
    const leadUrl = storyUrl(episode, lead);
    const { steps, examples } = howTo(lead, leadUrl);
    const intro = n === 1 ? `${name} is in this week's South Knoxville Ear. The links:` : `${name} has ${n} stories in this week's South Knoxville Ear. The links:`;
    const links = stories.map((s) => ({ story: s, url: storyUrl(episode, s), ig: igLineFor(s, ig, contact, over) }));

    const text = [
      who, "", intro, "",
      ...links.flatMap((l) => [l.story.title, l.url, l.ig.text, ""]),
      `${ASK} Three quick ways:`, "",
      ...steps.map((st, i) => `${i + 1}. ${st.head}: ${st.body}`), "",
      "Two lines you're welcome to lift:",
      ...examples.map((e) => `"${e}"`), "",
      "If we've got a detail wrong, or something's coming up we should know about, just reply, or text me at 310-292-4925.",
      "", "Andy", "", "Andy Roberts · The South Knoxville Ear · soknoear.com · @soknoear",
    ].join("\n");

    const linkRows = links.map((l) => cell(
      `<a href="${l.url}" target="_blank" style="color:#171512;text-decoration:none;"><strong>${esc(l.story.title)}</strong></a><br><a href="${l.url}" target="_blank" ${A}>${l.url}</a><br>`
      + (l.ig.live ? `Instagram post: <a href="${l.ig.href}" target="_blank" ${A}>${l.ig.href}</a>` : esc(l.ig.text).replace("@soknoear", `<a href="${IG_PROFILE}" target="_blank" ${A}>@soknoear</a>`)),
      "0 24px 16px")).join("");
    const stepRows = steps.map((st, i) => cell(`<strong>${i + 1}. ${esc(st.head)}.</strong> ${esc(st.body)}`, "0 24px 12px")).join("");
    const html = shell(
      cell(esc(who)) + cell(esc(intro)) + linkRows
      + cell(`<div style="border-top:1px solid #c9b896;font-size:0;line-height:0;height:0;">&nbsp;</div>`, "0 24px 14px")
      + heading("How to share it")
      + cell(`${esc(ASK)} Three quick ways:`)
      + stepRows
      + heading("Two lines you're welcome to lift")
      + examples.map((e) => cell(`<span style="display:block;padding:10px 14px;background:#FBF5E8;border:1px solid #c9b896;border-radius:6px;font-size:15px;">${esc(e).replace(leadUrl, `<a href="${leadUrl}" target="_blank" ${A}>${leadUrl}</a>`)}</span>`, "0 24px 10px")).join("")
      + cell(`If we've got a detail wrong, or something's coming up we should know about, just reply, or text me at 310-292-4925.`, "8px 24px 14px")
      + cell(`Andy`)
      + cell(`<span style="font-size:13px;color:#7a7060;">Andy Roberts · The South Knoxville Ear · <a href="${SITE}" target="_blank" ${A}>soknoear.com</a> · <a href="${IG_PROFILE}" target="_blank" ${A}>@soknoear</a></span>`, "0 24px 20px"),
    );
    return { subject: `${name} is in this week's South Knoxville Ear`, text, html };
  }

  // A venue is covered regularly; an act, a shop from outside the neighborhood or an
  // association is simply in this week's episode (Andy, 2026-12-08: everything tagged
  // gets a note, so the first note has to fit whoever it is).
  const isVenue = !contact.kind || contact.kind === "venue";
  const lines = [];
  if (first) {
    lines.push(
      `${who}`,
      "",
      isVenue
        ? `I'm Andy Roberts. I live in SoKno and I edit The South Knoxville Ear (SoKno Events and Rumors), a fun weekly guide to what's happening in South Knoxville, and I wanted to make sure you knew we cover ${name} regularly. This week's episode (${ep}, ${when}) has ${n === 1 ? "a story" : `${n} stories`} about you:`
        : `I'm Andy Roberts. I live in SoKno and I edit The South Knoxville Ear (SoKno Events and Rumors), a fun weekly guide to what's happening in South Knoxville, and I wanted you to know ${name} is in this week's episode (${ep}, ${when}). ${n === 1 ? "The story" : `The ${n} stories`}:`,
    );
  } else {
    lines.push(
      `${who}`,
      "",
      `${name} is in this week's South Knoxville Ear (${ep}, ${when}). ${n === 1 ? "The story" : `The ${n} stories`}:`,
    );
  }
  lines.push("");
  for (const s of stories) lines.push(`  • ${s.title}`, `    ${storyUrl(episode, s)}`);
  lines.push(
    "",
    `${igLine} We'd love a repost, a story, a link. ${ASK}`,
    "",
    "If we've got a detail wrong, or there's something coming up you'd like us to know about, just reply to this email. You can also call or text me directly at 310-292-4925.",
    "",
    first ? (isVenue ? "Thanks for giving the neighborhood things to do." : "Thanks for giving South Knoxville a reason to go out.") : "Thanks, as always, for keeping South Knoxville interesting.",
    "",
    SIGNATURE,
  );
  const text = lines.join("\n");

  const p = (t) => `<p style="margin:0 0 14px;font-family:Georgia,'Times New Roman',serif;font-size:16px;line-height:1.55;color:#171512;">${t}</p>`;
  const list = stories.map((s) => `<li style="margin:0 0 8px;"><a href="${storyUrl(episode, s)}" style="color:#A94A34;">${esc(s.title)}</a></li>`).join("");
  const body = first
    ? (isVenue
      ? `I'm Andy Roberts. I live in SoKno and I edit <a href="${SITE}" style="color:#A94A34;">The South Knoxville Ear</a> (SoKno Events and Rumors), a fun weekly guide to what's happening in South Knoxville, and I wanted to make sure you knew we cover ${esc(name)} regularly. This week's episode (${ep}, ${esc(when)}) has ${n === 1 ? "a story" : `${n} stories`} about you:`
      : `I'm Andy Roberts. I live in SoKno and I edit <a href="${SITE}" style="color:#A94A34;">The South Knoxville Ear</a> (SoKno Events and Rumors), a fun weekly guide to what's happening in South Knoxville, and I wanted you to know ${esc(name)} is in this week's episode (${ep}, ${esc(when)}). ${n === 1 ? "The story" : `The ${n} stories`}:`)
    : `${esc(name)} is in this week's <a href="${SITE}" style="color:#A94A34;">South Knoxville Ear</a> (${ep}, ${esc(when)}). ${n === 1 ? "The story" : `The ${n} stories`}:`;
  const html = `<!doctype html><html><body style="margin:0;padding:24px 16px;background:#ffffff;"><div style="max-width:560px;margin:0 auto;">
${p(esc(who))}
${p(body)}
<ul style="margin:0 0 14px 20px;padding:0;font-family:Georgia,'Times New Roman',serif;font-size:16px;line-height:1.5;">${list}</ul>
${p(`${esc(igLine).replace("@soknoear", `<a href="${IG_PROFILE}" style="color:#A94A34;">@soknoear</a>`)} We'd love a repost, a story, a link. ${ASK}`)}
${p(`If we've got a detail wrong, or there's something coming up you'd like us to know about, just reply to this email. You can also call or text me directly at 310-292-4925.`)}
${p(first ? (isVenue ? "Thanks for giving the neighborhood things to do." : "Thanks for giving South Knoxville a reason to go out.") : "Thanks, as always, for keeping South Knoxville interesting.")}
${p(SIGNATURE.split("\n").map(esc).join("<br>"))}
</div></body></html>`;

  const subject = first
    ? `I featured ${name} in this week's South Knoxville Ear`
    : `You're in this week's South Knoxville Ear (${ep})`;
  return { subject, text, html };
}


/**
 * The Instagram DM Andy pastes himself, for a contact with no email on file. It lives
 * on the dashboard with a copy button (Andy, 2026-12-21: the Gmail-draft route "isn't
 * working" — the drafts folder mangled the links, and the text "reads like an email and
 * is way too long to be seen as a personal DM"). So: a few lines, first person, one link
 * straight to the story page, the ask in Andy's own words ("if you can give it a share,
 * that'd be cool"), no praise (Andy, 2026-10-23), and on a first contact an offer to
 * switch to email. Under 600 characters; a test holds the line at 900.
 * `ig` (optional) is the Instagram plan for this episode, keyed by story id.
 */
export const DM_MAX_CHARS = 900;
export function renderDm({ episode, name, contact = {}, stories, first = false, now = Date.now(), ig = null }) {
  const lead = stories[0];
  const url = storyUrl(episode, lead);
  const n = stories.length;
  const person = contact.people?.[0]?.name?.split(" ")[0];
  const hiya = person ? `Hiya ${person}!` : "Hiya!";
  // Andy already DM'd them once (noted on the contact): a follow-up nod, not a cold open.
  const again = first && /\b(DM'?d|DMed|DM sent|sent (?:a|the|them a) DM)\b/i.test(contact.notes ?? "");
  const over = now > new Date(`${episode.date}T00:00:00-05:00`).getTime() + 6 * 86400000;
  const info = ig?.[lead.id];
  const more = n > 1 ? ` (${n} stories this week; here's the first)` : "";

  // A venue we already know: Andy has introduced himself, so the weekly DM is three lines,
  // no name, no share ask, no tag line (Andy's own edit of the Puckers DM, 2027-01-01).
  if (!first) {
    const when = info?.permalink ? "It's up on Insta @soknoear now"
      : over ? "I posted it on Insta @soknoear"
      : `I'll post on Insta @soknoear ${info?.postAt ? whenLine(info.postAt) : "this week"}`;
    const text = [`${person ? `Hiya again ${person}!` : "Hiya again!"} ${name} is in this week's SoKnoEar.com${more}:`, url, "", when].join("\n");
    return { text, chars: text.length };
  }

  // Andy's wording, 2026-12-21.
  const opener = `${hiya} Andy here${again ? " again" : ""}. I write the SoKnoEar.com, South Knoxville Events and Rumors, and ${name} is in this week's issue${more}:`;
  const shout = info?.permalink
    ? "the event's up now with you tagged"
    : over
      ? "gave the event a shout with you tagged"
      : `I'll give the event a shout ${info?.postAt ? whenLine(info.postAt) : "this week"} with you tagged`;
  const post = `I also post on Insta @soknoear and ${shout}. If you can give it a share, that'd be cool.`;
  const lines = [opener, url, "", post, "", "If email is a better way to connect, shoot me the address."];
  const text = lines.join("\n");
  return { text, chars: text.length };
}

/**
 * The one-line follow-up when a venue's Instagram post goes live (Andy, 2026-12-08):
 * the real post link, how to reshare it, and the story link for anywhere else.
 * `more` lists the venue's other posts still to come: [{ story, postAt }].
 */
export function renderIgLive({ episode, name, contact = {}, story, permalink, more = [] }) {
  const who = contact.salutation ?? (contact.people?.[0]?.name ? `Hi ${contact.people[0].name.split(" ")[0]},` : `Hiya ${name} team,`);
  const url = storyUrl(episode, story);
  const tag = contact.instagram ? ` We tagged ${contact.instagram}, so it's in your Tagged tab too.` : "";
  const next = more.map((m) => `Our post about ${shortTitle(m.story)} follows ${whenLine(m.postAt) ?? "later this week"}.`).join(" ");
  const text = [
    who, "",
    `The Ear's Instagram post about ${shortTitle(story)} is up:`, permalink, "",
    `Tap the arrow under it for "Add post to your story", or "Repost" to put it on your grid.${tag}`,
    "", `The story, for anywhere else: ${url}`,
    ...(next ? ["", next] : []),
    "", "Andy",
  ].join("\n");
  const html = shell(
    cell(esc(who))
    + cell(`The Ear's Instagram post about <strong>${esc(shortTitle(story))}</strong> is up:<br><a href="${permalink}" target="_blank" ${A}>${esc(permalink)}</a>`)
    + cell(`Tap the arrow under it for "Add post to your story", or "Repost" to put it on your grid.${esc(tag)}`)
    + cell(`The story, for anywhere else: <a href="${url}" target="_blank" ${A}>${url}</a>`)
    + (next ? cell(esc(next)) : "")
    + cell("Andy", "4px 24px 20px"),
  );
  return { subject: `Our Instagram post about ${shortTitle(story)} is live`, text, html };
}
