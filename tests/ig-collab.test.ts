// @vitest-environment node
import { describe, it, expect } from "vitest";
import { collaboratorsFor, collabInvitesOn, dropCollaborators, publishPost, COLLAB_MOVE, COLLAB_OFF_MOVE, COLLAB_INVITES_HELD, MAX_COLLABORATORS, instagramFrozen, FREEZE_MOVE, INSTAGRAM_FROZEN } from "../scripts/ig-container.mjs";

describe("collabInvitesOn", () => {
  it("is off since Dec 16 (26 invites in three weeks, none accepted) unless Andy answers Don't to turning them off", () => {
    expect(COLLAB_INVITES_HELD).toBe(true);
    expect(collabInvitesOn([])).toBe(false);
    expect(collabInvitesOn(undefined)).toBe(false);
    expect(collabInvitesOn([{ key: COLLAB_OFF_MOVE, answer: "go" }])).toBe(false);
    expect(collabInvitesOn([{ key: "tag-every-post", answer: "no" }])).toBe(false);
    expect(collabInvitesOn([{ key: COLLAB_OFF_MOVE, answer: "no" }])).toBe(true);
  });
  it("before the hold, invited unless Andy answered Don't on the first move", () => {
    expect(collabInvitesOn([], { held: false })).toBe(true);
    expect(collabInvitesOn(undefined, { held: false })).toBe(true);
    expect(collabInvitesOn([{ key: COLLAB_MOVE, answer: "go" }], { held: false })).toBe(true);
    expect(collabInvitesOn([{ key: COLLAB_MOVE, answer: "no" }], { held: false })).toBe(false);
  });
  it("his old Don't on the first move still wins, whatever he says about the hold", () => {
    expect(collabInvitesOn([{ key: COLLAB_MOVE, answer: "no" }, { key: COLLAB_OFF_MOVE, answer: "no" }])).toBe(false);
  });
});

describe("instagramFrozen", () => {
  it("was frozen (Andy, 2026-12-11) until he answered Go ahead on the restart move; thawed 2026-12-17", () => {
    expect(INSTAGRAM_FROZEN).toBe(false);
    expect(instagramFrozen([], { frozen: true })).toBe(true);
    expect(instagramFrozen(undefined, { frozen: true })).toBe(true);
    expect(instagramFrozen([{ key: FREEZE_MOVE, answer: "no" }], { frozen: true })).toBe(true);
    expect(instagramFrozen([{ key: "collab-invites-off", answer: "go" }], { frozen: true })).toBe(true);
    expect(instagramFrozen([{ key: FREEZE_MOVE, answer: "go" }], { frozen: true })).toBe(false);
  });
  it("is nothing now the constant is flipped back", () => {
    expect(instagramFrozen([])).toBe(false);
    expect(instagramFrozen([], { frozen: false })).toBe(false);
    expect(instagramFrozen([{ key: FREEZE_MOVE, answer: "no" }], { frozen: false })).toBe(false);
  });
});

describe("collaboratorsFor", () => {
  it("invites the venue, the first handle, lower-case and without the @", () => {
    expect(collaboratorsFor(["@ThePinkCactusKnox", "@planetdoomshows", "@iamdoomsayer"])).toEqual(["thepinkcactusknox"]);
    expect(MAX_COLLABORATORS).toBe(1);
  });
  it("skips a handle Meta has refused and takes the next, or nobody", () => {
    expect(collaboratorsFor(["@dead", "@kernsknox"], { untaggable: new Set(["dead"]) })).toEqual(["kernsknox"]);
    expect(collaboratorsFor(["@dead"], { untaggable: new Set(["dead"]) })).toBeUndefined();
    expect(collaboratorsFor([])).toBeUndefined();
    expect(collaboratorsFor(undefined)).toBeUndefined();
  });
  it("never sends more than Instagram's three", () => {
    expect(collaboratorsFor(["@a", "@b", "@c", "@d"], { max: 3 })).toEqual(["a", "b", "c"]);
  });
});

describe("dropCollaborators", () => {
  it("takes the invite off the post and remembers who it was", () => {
    const post: Record<string, unknown> = { collaborators: ["kernsknox"], userTags: [{ username: "kernsknox", x: 0.5, y: 0.88 }] };
    expect(dropCollaborators(post)).toBe(1);
    expect(post.collaborators).toBeUndefined();
    expect(post.droppedCollaborators).toEqual(["kernsknox"]);
    expect(post.userTags).toHaveLength(1);
  });
  it("returns zero when there was no invite, so the caller does not loop", () => {
    const post: Record<string, unknown> = { userTags: [{ username: "kernsknox", x: 0.5, y: 0.88 }] };
    expect(dropCollaborators(post)).toBe(0);
    expect(post.droppedCollaborators).toBeUndefined();
  });
});

function fakeGraph() {
  const calls: Array<{ url: string; body?: Record<string, string> }> = [];
  const fetchImpl = (async (url: string, init?: { body?: URLSearchParams }) => {
    calls.push({ url, body: init?.body ? Object.fromEntries(init.body) : undefined });
    let out: unknown;
    if (url.endsWith("/media")) out = { id: `c${calls.length}` };
    else if (url.endsWith("/media_publish")) out = { id: "published" };
    else out = { status_code: "FINISHED" };
    return { ok: true, json: async () => out } as Response;
  }) as unknown as typeof fetch;
  return { calls, fetchImpl };
}
const io = (fetchImpl: typeof fetch) => ({ graph: "https://g", userId: "u", token: "t", fetchImpl, sleep: async () => {}, warn: () => {} });

describe("publishPost with collaborators", () => {
  it("sends the invite on a single image's container, beside the in-image tag", async () => {
    const { calls, fetchImpl } = fakeGraph();
    const tags = [{ username: "kernsknox", x: 0.5, y: 0.88 }];
    await publishPost({ imageUrl: "https://s/a.jpg", caption: "c", userTags: tags, collaborators: ["kernsknox"] }, io(fetchImpl));
    expect(calls[0].body).toMatchObject({ image_url: "https://s/a.jpg", user_tags: JSON.stringify(tags), collaborators: JSON.stringify(["kernsknox"]) });
  });
  it("sends none when the post carries none", async () => {
    const { calls, fetchImpl } = fakeGraph();
    await publishPost({ imageUrl: "https://s/a.jpg", caption: "c" }, io(fetchImpl));
    expect(calls[0].body).not.toHaveProperty("collaborators");
  });
  it("leaves the roundup carousel alone (seven venues, three seats)", async () => {
    const { calls, fetchImpl } = fakeGraph();
    await publishPost({ slides: ["https://s/1.jpg", "https://s/2.jpg"], caption: "c", collaborators: ["kernsknox"] }, io(fetchImpl));
    for (const c of calls) expect(c.body ?? {}).not.toHaveProperty("collaborators");
  });
});

import { capInvitesPerVenue, oneInviteAWeekOn, ONE_INVITE_MOVE, MAX_INVITES_PER_VENUE_PER_WEEK } from "../scripts/ig-container.mjs";

describe("oneInviteAWeekOn", () => {
  it("caps unless Andy answered Don't on the dashboard", () => {
    expect(oneInviteAWeekOn([])).toBe(true);
    expect(oneInviteAWeekOn(undefined)).toBe(true);
    expect(oneInviteAWeekOn([{ key: ONE_INVITE_MOVE, answer: "go" }])).toBe(true);
    expect(oneInviteAWeekOn([{ key: COLLAB_MOVE, answer: "no" }])).toBe(true);
    expect(oneInviteAWeekOn([{ key: ONE_INVITE_MOVE, answer: "no" }])).toBe(false);
  });
});

describe("capInvitesPerVenue", () => {
  const post = (id: string, postAt: string, collaborators?: string[]) => ({ id, postAt, ...(collaborators ? { collaborators } : {}) });
  it("keeps the invite on a venue's first post of the week, by slot, and tags the rest", () => {
    expect(MAX_INVITES_PER_VENUE_PER_WEEK).toBe(1);
    // The real No. 25 line-up: Ijams three times, Kern's and Hi-Wire twice, out of slot order on purpose.
    const posts = [
      post("holiday-marketplace-ijams", "2026-12-04T19:00:00-05:00", ["ijamsnaturecenter"]),
      post("sofar-launch-ijams", "2026-12-03T14:00:00-05:00", ["ijamsnaturecenter"]),
      post("family-owl-prowl-ijams", "2026-12-05T15:00:00-05:00", ["ijamsnaturecenter"]),
      post("dark-market-krampuslauf-hiwire", "2026-12-02T09:00:00-05:00", ["hiwirebrewing_knx"]),
      post("santa-paws-hiwire", "2026-12-05T11:00:00-05:00", ["hiwirebrewing_knx"]),
      post("firenze-opens-kerns", "2026-12-02T15:00:00-05:00", ["kernsknox"]),
      post("kerns-holiday-market", "2026-12-04T08:00:00-05:00", ["kernsknox"]),
      post("dust-and-ember-808", "2026-12-03T18:00:00-05:00", ["808knox"]),
      post("weekend-roundup", "2026-12-01T09:00:00-05:00"),
    ];
    const held = capInvitesPerVenue(posts);
    expect(held.map((p) => p.id).sort()).toEqual(["family-owl-prowl-ijams", "holiday-marketplace-ijams", "kerns-holiday-market", "santa-paws-hiwire"]);
    const by = Object.fromEntries(posts.map((p) => [p.id, p]));
    expect(by["sofar-launch-ijams"].collaborators).toEqual(["ijamsnaturecenter"]);
    expect(by["holiday-marketplace-ijams"].collaborators).toBeUndefined();
    expect(by["holiday-marketplace-ijams"].inviteHeld).toEqual(["ijamsnaturecenter"]);
    expect(by["dark-market-krampuslauf-hiwire"].collaborators).toEqual(["hiwirebrewing_knx"]);
    expect(by["santa-paws-hiwire"].collaborators).toBeUndefined();
    expect(by["firenze-opens-kerns"].collaborators).toEqual(["kernsknox"]);
    expect(by["dust-and-ember-808"].collaborators).toEqual(["808knox"]);
    expect(by["weekend-roundup"]).toEqual(post("weekend-roundup", "2026-12-01T09:00:00-05:00"));
    // the array's own order is untouched
    expect(posts[0].id).toBe("holiday-marketplace-ijams");
  });
  it("counts per handle, so a post with two seats keeps the one not yet asked", () => {
    const posts = [
      post("a", "2026-12-02T09:00:00-05:00", ["kernsknox"]),
      post("b", "2026-12-02T12:00:00-05:00", ["kernsknox", "pasta_firenze"]),
    ];
    const held = capInvitesPerVenue(posts);
    expect(held.map((p) => p.id)).toEqual(["b"]);
    expect(posts[1].collaborators).toEqual(["pasta_firenze"]);
    expect(posts[1].inviteHeld).toEqual(["kernsknox"]);
  });
  it("changes nothing when every venue has one post, and copes with no posts", () => {
    const posts = [post("a", "2026-12-02T09:00:00-05:00", ["kernsknox"]), post("b", "2026-12-03T09:00:00-05:00", ["808knox"])];
    expect(capInvitesPerVenue(posts)).toEqual([]);
    expect(posts.every((p) => p.collaborators?.length === 1 && !("inviteHeld" in p))).toBe(true);
    expect(capInvitesPerVenue([])).toEqual([]);
    expect(capInvitesPerVenue(undefined)).toEqual([]);
  });
  it("a higher cap keeps that many", () => {
    const posts = [1, 2, 3].map((i) => post(`p${i}`, `2026-12-0${i}T09:00:00-05:00`, ["ijamsnaturecenter"]));
    expect(capInvitesPerVenue(posts, { max: 2 }).map((p) => p.id)).toEqual(["p3"]);
  });
});
