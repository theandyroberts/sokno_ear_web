// Make a post on Instagram: build the media container, wait for Meta to process it,
// publish. Lifted out of ig-post.mjs so a carousel and a single image share one path
// and both can be tested without touching Instagram.
//
// A single image is one container. A carousel is one child container per slide
// (`is_carousel_item`), then a parent (`media_type=CAROUSEL`, `children=<ids>`) that
// carries the caption. Only the parent is published.

/** Meta's transient publish errors — the container is fine, the media just is not ready. */
export const TRANSIENT_CODES = new Set([9007, 2207027, 1, 2]);
/** In-run publish retries, and the waits between them. Worst case ~75s. */
export const PUBLISH_BACKOFF_MS = [5000, 20000, 50000];
/** How long a container may take to reach FINISHED: an image is seconds, a Reel is minutes. */
export const CONTAINER_WAIT = { image: { polls: 10, everyMs: 4000 }, video: { polls: 36, everyMs: 10000 } };

/** "The following user(s) cannot be accessed": a private or dead handle in `user_tags`. Never transient. */
export const UNTAGGABLE_SUBCODE = 2207018;

/**
 * The usernames Meta refused to tag, read out of a 2207018 error's `error_user_msg`.
 * Empty for any other error, so a caller can branch on the length alone.
 * @param {object} payload  the Graph error body ({error: {...}})
 * @returns {string[]}
 */
export function untaggableUsernames(payload) {
  const e = payload?.error ?? {};
  if (Number(e.error_subcode) !== UNTAGGABLE_SUBCODE) return [];
  const list = String(e.error_user_msg ?? "").split(/cannot be accessed:?/i)[1] ?? "";
  return [...new Set(list.split(/[\s,]+/).map((u) => u.replace(/^@/, "").replace(/\.$/, "").toLowerCase()).filter((u) => /^[a-z0-9_.]+$/.test(u)))];
}

export function isTransient(payload) {
  const e = payload?.error ?? {};
  return TRANSIENT_CODES.has(Number(e.code)) || TRANSIENT_CODES.has(Number(e.error_subcode))
    || /not ready|try again|transient|temporarily/i.test(String(e.message ?? ""));
}

/** Where the in-image tag sits: low centre, on the banner's venue band. */
export const USER_TAG_SPOT = { x: 0.5, y: 0.88 };
/** The dashboard move that turned tagging every post on: "Tag the venue in every picture". */
export const TAG_EVERY_POST_MOVE = "tag-every-post";
/** The move that put the artist in the picture too: "Tag the artist in the picture too" (2026-10-12). */
export const TAG_THE_ARTIST_MOVE = "tag-the-artist";
/** The move that first held the weekly ad (2026-10-12); kept so an old answer still reads. */
export const AD_MOVE = "call-the-ear-ad";
/**
 * The Call-the-Ear ad is OFF until Andy says to turn it back on. His decision, made once
 * (2026-10-09: "I need to change the phone-in system"; 2026-10-19: "keep it off until I
 * tell you to turn it back on"). It is not a move, not a question, and no review asks
 * about it. When he says so, flip this to false and the ad is back on the next staging.
 */
export const AD_HELD = true;
/** Instagram allows 20 tags on an image; a banner never needs more than this. */
export const MAX_IMAGE_TAGS = 5;

/**
 * The dashboard move that invites the venue onto its post (decided 2026-11-23). A tag
 * puts the post in the venue's "tagged" tab; a collaborator invite is a notification
 * that asks them to put it on their own grid, where their followers see it. The No. 23
 * week read 505 on 20 posts with one share after 1,763 and ten the week before, every
 * post tagged both weeks: the tag is seen and not acted on. Andy's "Don't" keeps tags only.
 */
export const COLLAB_MOVE = "collab-invites";
/** Instagram allows three collaborators on a post; the venue alone is the ask. */
export const MAX_COLLABORATORS = 1;
/**
 * The invites are OFF (decided 2026-12-16). Three weeks, 26 invites, none accepted: 21 sit
 * "invited but hasn't accepted yet" on the post, four (every one of The 808's) never
 * showed, one went down with its post. The invite asks a venue to put the Ear's engraving
 * on its own grid, and in the same fortnight two venues objected to the art itself. The
 * tag stays: it has run since September without a word against it. Andy's "Don't" on
 * `collab-invites-off` puts the once-a-week invite back.
 */
export const COLLAB_OFF_MOVE = "collab-invites-off";
export const COLLAB_INVITES_HELD = true;

export function collabInvitesOn(moves, { held = COLLAB_INVITES_HELD } = {}) {
  const list = moves ?? [];
  if (list.some((m) => m.key === COLLAB_MOVE && m.answer === "no")) return false;
  if (!held) return true;
  return list.some((m) => m.key === COLLAB_OFF_MOVE && m.answer === "no");
}

/**
 * Instagram is FROZEN: Andy, 2026-12-11, "freeze all new instagram posts until further
 * notice", after two venues objected to the AI artwork. The posting cron on the VPS is
 * commented out (`scripts/ig-freeze.sh status`), and while this is true `ig-queue.mjs`
 * stages a week without approving it and `ig-approve.mjs` refuses to approve one. His
 * "Go ahead" on the dashboard move `instagram-restart` is his word: the task that reads it
 * runs `scripts/ig-freeze.sh thaw` on the VPS, approves the week and flips this to false.
 */
export const FREEZE_MOVE = "instagram-restart";
export const INSTAGRAM_FROZEN = false;

export function instagramFrozen(moves, { frozen = INSTAGRAM_FROZEN } = {}) {
  if (!frozen) return false;
  return !(moves ?? []).some((m) => m.key === FREEZE_MOVE && m.answer === "go");
}

/**
 * Who a story banner invites as a collaborator: the venue, the first handle the story
 * names, lower-case and without the @. Undefined when there is nobody to invite or the
 * handle is one Meta has refused (`untaggable`), so the publish never trips on it.
 * @param {string[]} tags  the story's handles, venue first (resolveTags)
 * @returns {string[]|undefined}
 */
export function collaboratorsFor(tags, { max = MAX_COLLABORATORS, untaggable = new Set() } = {}) {
  const handles = (tags ?? []).map((t) => String(t).replace(/^@/, "").toLowerCase()).filter((h) => h && !untaggable.has(h));
  return handles.length ? handles.slice(0, max) : undefined;
}

/**
 * One invite a week per venue (decided 2026-12-07). Two weeks of inviting every post
 * sent eighteen invites and none was accepted: fifteen sit "invited but hasn't accepted
 * yet" on the post, and The 808's three show no invite at all (it likely takes requests
 * only from accounts it follows). Ijams got three requests in one week and answered
 * none while liking and sharing the old way. A pending invite costs nothing and the
 * upside (the post on the venue's own grid) is real, so the ask stays, once: a venue's
 * first story post of the week carries the invite, its later posts the tag alone.
 * Andy's "Don't" on the dashboard move puts the invite back on every post.
 */
export const ONE_INVITE_MOVE = "one-invite-a-week";
export const MAX_INVITES_PER_VENUE_PER_WEEK = 1;

export function oneInviteAWeekOn(moves) {
  return !(moves ?? []).some((m) => m.key === ONE_INVITE_MOVE && m.answer === "no");
}

/**
 * Keep the invite on each venue's first `max` posts of the week (by `postAt`) and take it
 * off the rest, recording who was held as `inviteHeld` for the Monday review. Posts are
 * mutated in place; the array's order is untouched. Returns the posts that lost an invite.
 * @param {Array<{postAt: string, collaborators?: string[]}>} posts
 * @returns {Array<object>}
 */
export function capInvitesPerVenue(posts, { max = MAX_INVITES_PER_VENUE_PER_WEEK } = {}) {
  const seen = new Map();
  const held = [];
  for (const post of [...(posts ?? [])].sort((a, b) => String(a.postAt).localeCompare(String(b.postAt)))) {
    if (!post.collaborators?.length) continue;
    const keep = [];
    for (const handle of post.collaborators) {
      const n = seen.get(handle) ?? 0;
      if (n < max) { keep.push(handle); seen.set(handle, n + 1); }
      else post.inviteHeld = [...new Set([...(post.inviteHeld ?? []), handle])];
    }
    if (keep.length !== post.collaborators.length) {
      if (keep.length) post.collaborators = keep; else delete post.collaborators;
      held.push(post);
    }
  }
  return held;
}

/**
 * Take the collaborator invite off a post whose container Meta refused for a reason that
 * is not a tag and not transient, so the post still goes out. Remembers who was dropped
 * (`droppedCollaborators`) for the Monday review. Returns how many were removed.
 * @param {object} post  mutated in place
 * @returns {number}
 */
export function dropCollaborators(post) {
  const n = post.collaborators?.length ?? 0;
  if (!n) return 0;
  post.droppedCollaborators = [...new Set([...(post.droppedCollaborators ?? []), ...post.collaborators])];
  delete post.collaborators;
  return n;
}

/** Every tagged banner is tagged in the image unless Andy said "Don't" — then back to the 50/50 test. */
export function imageTagsOn(moves) {
  return !(moves ?? []).some((m) => m.key === TAG_EVERY_POST_MOVE && m.answer === "no");
}

/** Every handle a story carries goes in the picture (venue first) unless Andy said "Don't" — then the venue alone. */
export function artistTagsOn(moves) {
  return !(moves ?? []).some((m) => m.key === TAG_THE_ARTIST_MOVE && m.answer === "no");
}

/**
 * The weekly "Call the Ear" ad runs unless the hold is open. Andy asked for it out of
 * the No. 18 drip while he changes the phone-in system (2026-10-09, on the dashboard);
 * the hold is Andy's move `call-the-ear-ad`, and his "Done" on it brings the ad back
 * the next Wednesday with no run in between. No move, or a closed one, means on.
 */
export function adIsOn(moves, { held = AD_HELD } = {}) {
  if (held) return false;
  return !(moves ?? []).some((m) => m.key === AD_MOVE && !m.closedAt && m.answer !== "done");
}

/** Stable 50/50 split on a story id — same story, same arm, every restage. The old test's split. */
export function abBucket(id) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h % 2 === 0;
}

/**
 * The `user_tags` a story banner carries, tagged in the image on the band. The venue
 * (first handle) always; since 2026-10-12 every other verified handle the story names
 * too — the band, the promoter, the organizer — because the posts that reached
 * hundreds in No. 17 were the ones where somebody with an audience was tagged.
 * Tags are spread along the band so none sits on another. Untagged stays untagged.
 *
 * @param {string[]} tags   caption handles, "@kernsknox" first
 * @param {{everyone?: boolean, untaggable?: Set<string>}} [opts]   everyone=false tags the venue alone
 *   (Andy's "Don't"); `untaggable` is handles Meta has refused to tag (2207018) — they stay
 *   in the caption but never go in the picture again
 * @returns {Array<{username: string, x: number, y: number}> | undefined}
 */
export function userTagsFor(tags, { everyone = true, untaggable = new Set() } = {}) {
  const handles = [...new Set((tags ?? []).filter((t) => /^@[a-z0-9_.]+$/i.test(String(t))).map((t) => t.replace(/^@/, "")))]
    .filter((h) => !untaggable.has(h.toLowerCase()));
  if (!handles.length) return undefined;
  const chosen = everyone ? handles.slice(0, MAX_IMAGE_TAGS) : handles.slice(0, 1);
  const n = chosen.length;
  // one tag at centre; two or more spread between x 0.2 and 0.8 along the band
  return chosen.map((username, i) => ({ username, x: n === 1 ? USER_TAG_SPOT.x : +(0.2 + (0.6 * i) / (n - 1)).toFixed(3), y: USER_TAG_SPOT.y }));
}

/**
 * Take the handles Meta refused (2207018) out of a post's in-image tags — the single
 * image's `userTags` and every carousel slide's `slideTags` — so the post can be retried
 * at once. Returns how many tags were removed; zero means the error was not about a tag
 * we carry, and retrying would loop.
 * @param {object} post      mutated in place
 * @param {string[]} refused lower-case usernames from untaggableUsernames
 * @returns {number}
 */
export function dropRefusedTags(post, refused) {
  if (!refused?.length) return 0;
  const bad = new Set(refused.map((u) => u.toLowerCase()));
  const keep = (tags) => (tags ?? []).filter((t) => !bad.has(String(t.username).toLowerCase()));
  let removed = 0;
  if (post.userTags?.length) {
    const kept = keep(post.userTags);
    removed += post.userTags.length - kept.length;
    if (kept.length) post.userTags = kept; else delete post.userTags;
  }
  if (post.slideTags?.length) {
    post.slideTags = post.slideTags.map((tags) => {
      if (!tags?.length) return tags ?? null;
      const kept = keep(tags);
      removed += tags.length - kept.length;
      return kept.length ? kept : null;
    });
    if (post.slideTags.every((t) => !t)) delete post.slideTags;
  }
  if (removed) post.droppedTags = [...new Set([...(post.droppedTags ?? []), ...bad])];
  return removed;
}

/**
 * @param {object} post   a queue entry: imageUrl, caption, optional slides[] (+ slideTags[]), userTags[], collaborators[], videoUrl + coverUrl (a Reel)
 * @param {object} io
 * @param {string} io.graph  API base
 * @param {string} io.userId
 * @param {string} io.token
 * @param {typeof fetch} [io.fetchImpl]
 * @param {(ms: number) => Promise<void>} [io.sleep]
 * @param {(msg: string) => void} [io.warn]
 * @returns {Promise<{id: string, kind: "image"|"carousel"|"reel", containers: number}>}
 */
export async function publishPost(post, { graph, userId, token, fetchImpl = fetch, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), warn = console.warn }) {
  const form = (body) => ({ method: "POST", body: new URLSearchParams({ ...body, access_token: token }) });

  async function container(body, what, wait = CONTAINER_WAIT.image) {
    const res = await fetchImpl(`${graph}/${userId}/media`, form(body));
    const made = await res.json().catch(() => ({}));
    // The Graph body rides on the error (`graph`) so ig-post.mjs can read a 2207018's usernames.
    if (!res.ok || !made.id) throw Object.assign(new Error(`${what}: ${JSON.stringify(made).slice(0, 300)}`), { graph: made });
    // Wait for Meta to fetch + process — publishing immediately races the processing
    // and fails with code 9007 "media not ready". A Reel is transcoded, which takes
    // minutes, so it gets the video wait (`status` says why when it ends in ERROR).
    for (let i = 0; i < wait.polls; i++) {
      const stRes = await fetchImpl(`${graph}/${made.id}?fields=status_code,status&access_token=${encodeURIComponent(token)}`);
      const st = await stRes.json().catch(() => ({}));
      if (st.status_code === "FINISHED") return made.id;
      if (st.status_code === "ERROR" || st.status_code === "EXPIRED") throw new Error(`${what} processing ${st.status_code}: ${JSON.stringify(st).slice(0, 200)}`);
      await sleep(wait.everyMs);
    }
    throw new Error(`${what} never reached FINISHED after ${Math.round((wait.polls * wait.everyMs) / 1000)}s`);
  }

  const slides = post.slides?.length ? post.slides : null;
  if (slides && (slides.length < 2 || slides.length > 10)) throw new Error(`carousel needs 2 to 10 slides, got ${slides.length}`);

  let creationId, containers = 1;
  const kind = slides ? "carousel" : post.videoUrl ? "reel" : "image";
  if (post.videoUrl) {
    // The weekly Reel (scripts/ig-reel.py). `share_to_feed` puts it in the grid as well
    // as the Reels tab; the poster is the first frame of the feature paragraph.
    const body = { media_type: "REELS", video_url: post.videoUrl, caption: post.caption, share_to_feed: "true" };
    if (post.coverUrl) body.cover_url = post.coverUrl;
    creationId = await container(body, "reel", CONTAINER_WAIT.video);
  } else if (slides) {
    const children = [];
    for (const [i, url] of slides.entries()) {
      // Since 2026-11-11 each roundup slide is tagged with its own venue, the way a
      // single banner is (slideTags, built by buildRoundup); the cover carries none.
      const body = { image_url: url, is_carousel_item: "true" };
      if (post.slideTags?.[i]?.length) body.user_tags = JSON.stringify(post.slideTags[i]);
      children.push(await container(body, `slide ${i + 1}`));
    }
    creationId = await container({ media_type: "CAROUSEL", children: children.join(","), caption: post.caption }, "carousel");
    containers = children.length + 1;
  } else {
    // `user_tags` tags the venue IN THE IMAGE, the one surface in this pipeline that
    // puts a post in front of non-followers. ig-queue.mjs sets it on every tagged
    // story banner (userTagsFor); until 2026-10-05 it was a 50/50 test (`abGroup`).
    const body = { image_url: post.imageUrl, caption: post.caption };
    if (post.userTags?.length) body.user_tags = JSON.stringify(post.userTags);
    // `collaborators` invites the venue to carry the post on its own grid (since
    // 2026-11-25; collaboratorsFor). Up to three usernames; the venue alone is sent.
    if (post.collaborators?.length) body.collaborators = JSON.stringify(post.collaborators);
    creationId = await container(body, "container");
  }

  // Publish — retried on a transient, because "FINISHED" is not a promise. Both silent
  // losses of September happened exactly here. The container stays valid for 24h, so
  // re-issuing against the same creation_id is safe and is not a duplicate post.
  for (let attempt = 0; attempt <= PUBLISH_BACKOFF_MS.length; attempt++) {
    const pubRes = await fetchImpl(`${graph}/${userId}/media_publish`, form({ creation_id: creationId }));
    const body = await pubRes.json().catch(() => ({}));
    if (pubRes.ok && body.id) return { id: body.id, kind, containers };
    const retryable = isTransient(body) && attempt < PUBLISH_BACKOFF_MS.length;
    if (!retryable) throw new Error(`publish: ${JSON.stringify(body).slice(0, 300)}`);
    warn(`  … publish transient (attempt ${attempt + 1}), retrying in ${PUBLISH_BACKOFF_MS[attempt] / 1000}s`);
    await sleep(PUBLISH_BACKOFF_MS[attempt]);
  }
  throw new Error("publish: exhausted in-run retries");
}
