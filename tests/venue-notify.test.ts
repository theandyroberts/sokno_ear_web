import { describe, it, expect } from "vitest";
import { resolveVenues, planNotifications, renderMessage, renderDm, DM_MAX_CHARS, renderIgLive, whenLine, upcomingStories, lastEventDay, SIGNATURE, outreachBcc } from "../scripts/venue-notify-lib.mjs";
import { followUpsDue } from "../scripts/venue-ig-live.mjs";

describe("outreachBcc", () => {
  it.each([
    "venue@example.com",
    ["first@example.com", "second@example.com"],
    "not-andy@note15.com",
    "andy@note15.com.example.org",
    "andy@updates.note15.com",
    '"For, andy@note15.com, review" <venue@example.com>',
  ].map((to) => [to]))("copies Andy for other recipients: %j", (to) => {
    expect(outreachBcc(to)).toEqual(["andy@note15.com"]);
  });
  it.each([
    "andy@note15.com",
    " ANDY@NOTE15.COM ",
    "Andy Roberts <Andy@Note15.com>",
    ["venue@example.com", "Andy Roberts <andy@note15.com>"],
    'Venue <venue@example.com>, "Roberts, Andy" <ANDY@NOTE15.COM>',
  ].map((to) => [to]))("avoids a second copy when Andy is already in To: %j", (to) => {
    expect(outreachBcc(to)).toBeUndefined();
  });
});

const contacts: Record<string, any> = {
  ijams: { name: "Ijams Nature Center", match: ["Ijams"], instagram: "@ijamsnaturecenter", email: "info@ijams.org", introduced: null },
  kerns: { name: "Kern's Food Hall", match: ["Kern's", "Kerns"], instagram: "@kernsknox", email: "hello@kerns.example", introduced: "2026-09-24" },
  earls: { name: "Earl's", match: ["Earl's"], instagram: "@earlsknoxville", email: null, introduced: "2026-09-24" },
  puckers: { name: "Puckers Sports Grill", match: ["Puckers"], instagram: "@puckersknoxville", email: "team@puckers.example", people: [{ name: "Sam Example", role: "Owner" }], introduced: "2026-09-24" },
};

const episode = {
  slug: "2026-09-16", date: "2026-09-16", number: 14, shortDate: "Sep 17–20",
  feature: { id: "sevier-day", title: "Sevier Day at Marble Springs", facts: [{ label: "Where", value: "Marble Springs State Historic Site" }] },
  stories: [
    { id: "lotr-lawn", title: "LOTR on the Ijams lawn", social: { igTags: ["ijams"] }, facts: [{ label: "Where", value: "Ijams Park" }] },
    { id: "caving-trip", title: "A guided caving trip", social: { igTags: ["ijams"] } },
    { id: "specials-board", title: "The specials board at Earl's", facts: [{ label: "Where", value: "Earl's, 610 Waterfront Dr" }] },
    { id: "puckers-titans", title: "Brunch through kickoff", social: { igTags: ["@puckersknoxville"] } },
    { id: "kerns-rooftop", title: "Rooftop night", facts: [{ label: "Venue", value: "The rooftop at Kern's" }] },
  ],
};

describe("resolveVenues", () => {
  const { venues, unresolved } = resolveVenues(episode, contacts);

  it("groups stories under the venue they tag", () => {
    expect(venues.get("ijams")!.stories.map((s: any) => s.id)).toEqual(["lotr-lawn", "caving-trip"]);
  });
  it("accepts a handle in igTags, not just a key", () => {
    expect(venues.get("puckers")!.stories[0].id).toBe("puckers-titans");
  });
  it("falls back to matching the Where/Venue fact when a story was never tagged", () => {
    expect(venues.get("earls")!.stories[0].id).toBe("specials-board");
    expect(venues.get("kerns")!.stories[0].id).toBe("kerns-rooftop");
  });
  it("leads with a story about the venue alone, ahead of one it shares", () => {
    const crawl = { slug: "2026-10-28", date: "2026-10-28", number: 20, stories: [
      { id: "pub-crawl", title: "Halloween pub crawl", social: { igTags: ["ijams", "kerns"] } },
      { id: "kerns-solo", title: "Hoedown at Kern's", social: { igTags: ["kerns"] } },
    ] };
    const { venues: v } = resolveVenues(crawl, contacts);
    expect(v.get("kerns")!.stories.map((s: any) => s.id)).toEqual(["kerns-solo", "pub-crawl"]);
    expect(v.get("ijams")!.stories.map((s: any) => s.id)).toEqual(["pub-crawl"]);
  });
  it("reports a venue nobody has a contact for", () => {
    expect(unresolved).toEqual([{ id: "sevier-day", where: "Marble Springs State Historic Site" }]);
  });
});

describe("planNotifications", () => {
  const { venues } = resolveVenues(episode, contacts);

  it("drafts a first contact for a venue that has not been introduced, even with an email on file", () => {
    const plan = planNotifications(venues, contacts);
    expect(plan.find((p) => p.key === "ijams")!.action).toBe("draft");
  });
  it("sends automatically once introduced and an email is on file", () => {
    const plan = planNotifications(venues, contacts);
    expect(plan.find((p) => p.key === "kerns")!.action).toBe("send");
    expect(plan.find((p) => p.key === "puckers")!.action).toBe("send");
  });
  it("flags an introduced venue with nothing to send to", () => {
    expect(planNotifications(venues, contacts).find((p) => p.key === "earls")!.action).toBe("no-email");
  });
  it("never sends twice for the same episode", () => {
    const plan = planNotifications(venues, contacts, { kerns: { at: "2026-09-16T17:00:00Z" } });
    expect(plan.find((p) => p.key === "kerns")!.action).toBe("done");
  });
  it("prefers an explicit `to` over the general inbox", () => {
    const c = { ...contacts, kerns: { ...contacts.kerns, to: "events@kerns.example" } };
    expect(planNotifications(venues, c).find((p) => p.key === "kerns")!.to).toBe("events@kerns.example");
  });
  it("copies everyone in `cc` on the weekly note", () => {
    const c = { ...contacts, kerns: { ...contacts.kerns, cc: ["social@kerns.example"] } };
    expect(planNotifications(venues, c).find((p) => p.key === "kerns")!.cc).toEqual(["social@kerns.example"]);
    expect(planNotifications(venues, contacts).find((p) => p.key === "kerns")!.cc).toEqual([]);
  });
});

describe("renderMessage", () => {
  const { venues } = resolveVenues(episode, contacts);
  const now = new Date("2026-09-16T13:00:00-04:00").getTime();

  it("puts the links right up top, each titled, then the ask and the three ways to share", () => {
    const { text, html, subject } = renderMessage({ episode, name: "Ijams Nature Center", contact: contacts.ijams, stories: venues.get("ijams")!.stories , now });
    expect(subject).toBe("Ijams Nature Center is in this week's South Knoxville Ear");
    expect(text.startsWith("Hiya Ijams Nature Center team,\n\nIjams Nature Center has 2 stories in this week's South Knoxville Ear. The links:\n\nLOTR on the Ijams lawn\nhttps://soknoear.com/2026-09-16/lotr-lawn\nInstagram: the week's picks go out from @soknoear, tagging @ijamsnaturecenter over the weekend.\n\nA guided caving trip\nhttps://soknoear.com/2026-09-16/caving-trip\n")).toBe(true);
    expect(text).toContain("If you can give it a share, that's the help we need. Three quick ways:");
    expect(text).toContain("1. Instagram:");
    expect(text).toContain("2. Facebook");
    expect(text).toContain("3. Everywhere else");
    expect(text).toContain('"We\'re in this week\'s South Knoxville Ear: LOTR on the Ijams lawn. https://soknoear.com/2026-09-16/lotr-lawn"');
    expect(text).not.toContain("Share anything you like");
    expect(text).toContain("text me at 310-292-4925");
    expect(html).toContain('href="https://soknoear.com/2026-09-16/lotr-lawn"');
    expect(html).toContain('href="https://soknoear.com/2026-09-16/caving-trip"');
    // No pictures in venue or artist emails (Andy, 2026-12-17): text and links only.
    expect(html).not.toContain("<img");
    expect(html).toContain("1. Instagram.");
    expect(html).toContain("3. Everywhere else.");
    // The links come before the how-to.
    expect(html.indexOf("lotr-lawn")).toBeLessThan(html.indexOf("How to share it"));
  });
  it("never embeds the story's picture, even when it has one", () => {
    const stories = [{ ...venues.get("ijams")!.stories[0], image: "/assets/spots/no14_owl.jpg" }];
    const { html, text } = renderMessage({ episode, name: "Ijams Nature Center", contact: contacts.ijams, stories, now });
    expect(html).not.toContain("<img");
    expect(html).not.toContain("no14_owl.jpg");
    expect(text).not.toContain("no14_owl.jpg");
  });
  it("says when the Instagram post goes up, and links it once it is live", () => {
    const stories = venues.get("ijams")!.stories;
    const ig = { "lotr-lawn": { postAt: "2026-09-18T18:00:00-04:00", permalink: null }, "caving-trip": { postAt: "2026-09-19T09:00:00-04:00", permalink: "https://www.instagram.com/p/ABC123/" } };
    const { text, html } = renderMessage({ episode, name: "Ijams Nature Center", contact: contacts.ijams, stories, now, ig });
    expect(text).toContain("Instagram: our post about it goes up Friday around 6 PM from @soknoear, tagging @ijamsnaturecenter. I'll email you the link the moment it's live.");
    expect(text).toContain("Instagram post: https://www.instagram.com/p/ABC123/");
    expect(html).toContain('href="https://www.instagram.com/p/ABC123/"');
  });
  it("uses the event's day in the example line", () => {
    const stories = [{ ...venues.get("ijams")!.stories[0], days: ["Sat"] }];
    const { text } = renderMessage({ episode, name: "Ijams Nature Center", contact: contacts.ijams, stories, now });
    expect(text).toContain("come see us Saturday: https://soknoear.com/2026-09-16/lotr-lawn");
  });
  it("addresses a named person by first name", () => {
    const { text } = renderMessage({ episode, name: "Puckers Sports Grill", contact: contacts.puckers, stories: venues.get("puckers")!.stories , now });
    expect(text.startsWith("Hi Sam,")).toBe(true);
  });
  it("has a first-contact variant that introduces the Ear", () => {
    const { text, subject } = renderMessage({ episode, name: "Ijams Nature Center", contact: contacts.ijams, stories: venues.get("ijams")!.stories, first: true , now });
    expect(subject).toBe("I featured Ijams Nature Center in this week's South Knoxville Ear");
    expect(text).toContain("I edit The South Knoxville Ear");
    expect(text).toContain("We'd love a repost");
    expect(text).toContain("If you can give it a share, that's the help we need.");
    expect(text).not.toContain("yours to share");
    expect(text).toContain("call or text me directly at 310-292-4925");
    expect(text).not.toContain("tip line");
    expect(text).toContain("2 stories about you");
  });
  it("singularises one story", () => {
    const { text } = renderMessage({ episode, name: "Earl's", contact: contacts.earls, stories: venues.get("earls")!.stories , now });
    expect(text).toContain("Earl's is in this week's South Knoxville Ear. The links:");
  });
});

describe("upcomingStories", () => {
  // Episode dated Wed Sep 23; a Friday-morning run in Knoxville.
  const ep = { date: "2026-09-23" };
  const fri = Date.parse("2026-09-25T13:00:00Z");
  const stories = [
    { id: "thu", days: ["Thu"] },
    { id: "sat", days: ["Sat"] },
    { id: "thu-sun", days: ["Thu", "Sun"] },
    { id: "undated" },
  ];

  it("counts days forward from the episode's Wednesday", () => {
    expect(lastEventDay(ep, { days: ["Wed"] })).toBe("2026-09-23");
    expect(lastEventDay(ep, { days: ["Thu", "Sun"] })).toBe("2026-09-27");
    expect(lastEventDay(ep, {})).toBe("2026-09-27");
  });
  it("drops stories whose events are over and keeps the rest", () => {
    expect(upcomingStories(ep, stories, fri).map((s) => s.id)).toEqual(["sat", "thu-sun", "undated"]);
  });
  it("keeps an event on the day it happens, in Knoxville time", () => {
    // 11:30 PM Thursday in Knoxville is already Friday in UTC.
    expect(upcomingStories(ep, [{ id: "thu", days: ["Thu"] }], Date.parse("2026-09-25T03:30:00Z"))).toHaveLength(1);
  });
});

describe("whenLine", () => {
  it("names the weekday and hour in Knoxville time", () => {
    expect(whenLine("2026-12-11T10:00:00-05:00")).toBe("Friday around 10 AM");
    expect(whenLine("2026-12-12T23:30:00Z")).toBe("Saturday around 6 PM");
    expect(whenLine("nope")).toBeNull();
  });
});

describe("renderIgLive", () => {
  const story = { id: "lotr-lawn", title: "LOTR on the Ijams lawn", days: ["Fri"], social: { igBanner: ["Lord of the Rings on the lawn", "Friday at dusk"] } };
  it("gives the post link, how to reshare it, and the story link", () => {
    const { subject, text, html } = renderIgLive({ episode, name: "Ijams Nature Center", contact: contacts.ijams, story, permalink: "https://www.instagram.com/p/ABC123/" });
    expect(subject).toBe("Our Instagram post about Lord of the Rings on the lawn is live");
    expect(text).toBe("Hiya Ijams Nature Center team,\n\nThe Ear's Instagram post about Lord of the Rings on the lawn is up:\nhttps://www.instagram.com/p/ABC123/\n\nTap the arrow under it for \"Add post to your story\", or \"Repost\" to put it on your grid. We tagged @ijamsnaturecenter, so it's in your Tagged tab too.\n\nThe story, for anywhere else: https://soknoear.com/2026-09-16/lotr-lawn\n\nAndy");
    expect(html).toContain('href="https://www.instagram.com/p/ABC123/"');
  });
  it("says when the venue's other posts follow", () => {
    const { text } = renderIgLive({ episode, name: "Ijams Nature Center", contact: contacts.ijams, story, permalink: "https://www.instagram.com/p/ABC123/", more: [{ story: { id: "caving-trip", title: "A guided caving trip" }, postAt: "2026-09-19T09:00:00-04:00" }] });
    expect(text).toContain("Our post about A guided caving trip follows Saturday around 9 AM.");
  });
});

describe("followUpsDue", () => {
  const now = Date.parse("2026-09-18T20:00:00Z"); // Friday afternoon of the episode week
  const queue = { posts: [
    { id: "lotr-lawn", status: "posted", postedAt: "2026-09-18T18:00:10Z", igPermalink: "https://www.instagram.com/p/LOTR/" },
    { id: "caving-trip", status: "pending", postAt: "2026-09-19T09:00:00-04:00" },
    { id: "kerns-rooftop", status: "posted", postedAt: "2026-09-18T13:00:10Z", igMediaId: "1" },
    { id: "puckers-titans", status: "posted", postedAt: "2026-09-18T13:00:10Z", igPermalink: "https://www.instagram.com/p/PUCK/" },
  ] };
  const sentLog = { ijams: { to: "info@ijams.org" }, kerns: { to: "hello@kerns.example" }, puckers: { to: "team@puckers.example" } };

  it("is due for a venue whose weekly note went out and whose first post is live, with the rest listed", () => {
    const due = followUpsDue({ episode, queue, contacts, sentLog, now });
    const ij = due.find((d) => d.key === "ijams")!;
    expect(ij.story.id).toBe("lotr-lawn");
    expect(ij.permalink).toBe("https://www.instagram.com/p/LOTR/");
    expect(ij.more.map((m) => m.story.id)).toEqual(["caving-trip"]);
    expect(ij.to).toBe("info@ijams.org");
  });
  it("waits for a permalink, and skips a venue already followed up or never noted", () => {
    const due = followUpsDue({ episode, queue, contacts, sentLog, now });
    expect(due.find((d) => d.key === "kerns")).toBeUndefined(); // posted, no permalink yet
    expect(due.find((d) => d.key === "earls")).toBeUndefined(); // no weekly note (no email)
    const again = followUpsDue({ episode, queue, contacts, sentLog, liveLog: { puckers: { at: "x" } }, now });
    expect(again.find((d) => d.key === "puckers")).toBeUndefined();
  });
  it("sends nothing once the event has passed", () => {
    const late = Date.parse("2026-09-22T12:00:00Z"); // the Tuesday after; every event is over
    expect(followUpsDue({ episode, queue, contacts, sentLog, now: late })).toEqual([]);
  });
});

describe("renderDm — the Instagram DM Andy pastes from the dashboard (2026-12-21)", () => {
  const ep = { slug: "2026-12-16", date: "2026-12-16", number: 27, shortDate: "Dec 17–20", stories: [] } as any;
  const rave = { id: "dj-soularia-craft-rave-fly-by-night", title: "DJ Soularia spins a Craft Rave at Fly by Night on Thursday night: four hours of vinyl, and bring your knitting", days: ["Thu Dec 17"] } as any;
  const second = { id: "another-night", title: "Another night", days: ["Sat Dec 19"] } as any;
  const act = { name: "DJ Soularia", instagram: "@tys_eye", kind: "act", people: [], notes: "Knoxville vinyl DJ" };
  const now = new Date("2026-12-17T08:00:00-05:00").getTime();

  it("is short, first person, one link straight to the story page, and asks for a share and an email", () => {
    const { text, chars } = renderDm({ episode: ep, name: "DJ Soularia", contact: act, stories: [rave], first: true, now });
    expect(chars).toBeLessThan(600);
    expect(chars).toBeLessThanOrEqual(DM_MAX_CHARS);
    expect(text.match(/https?:\/\//g)).toHaveLength(1);
    expect(text).toContain("https://soknoear.com/2026-12-16/dj-soularia-craft-rave-fly-by-night");
    expect(text).not.toContain("google.com");
    expect(text).toMatch(/^Hiya! Andy here\. I write the SoKnoEar\.com, South Knoxville Events and Rumors, and DJ Soularia is in this week's issue:/);
    expect(text).toContain("I also post on Insta @soknoear and I'll give the event a shout this week with you tagged. If you can give it a share, that'd be cool.");
    expect(text).toMatch(/If email is a better way to connect, shoot me the address\.$/);
    // Nothing that reads like the email: no subject, no signature block, no bullet list.
    expect(text).not.toContain("Note Fifteen");
    expect(text).not.toContain("•");
    expect(text).not.toMatch(/hub of the whole district/);
  });

  it("names the person when we know one, says when the post goes up, and nods to an earlier DM", () => {
    const ig = { [rave.id]: { postAt: "2026-12-17T11:00:00-05:00", permalink: null } };
    const { text } = renderDm({ episode: ep, name: "DJ Soularia", contact: { ...act, people: [{ name: "Ty Jones" }], notes: "Andy DM'd them 2026-12-10, no reply" }, stories: [rave], first: true, now, ig });
    expect(text).toMatch(/^Hiya Ty! Andy here again\./);
    expect(text).toContain("I'll give the event a shout Thursday around 11 AM with you tagged");
  });

  it("points at the live post once it is up, and the weekly DM to a venue we know skips the introduction", () => {
    const ig = { [rave.id]: { postAt: "2026-12-17T11:00:00-05:00", permalink: "https://www.instagram.com/p/DhDjqb-G0Nc/" } };
    const { text } = renderDm({ episode: ep, name: "DJ Soularia", contact: act, stories: [rave, second], first: false, now, ig });
    expect(text).toMatch(/^Hiya again! DJ Soularia is in this week's SoKnoEar\.com \(2 stories this week; here's the first\):/);
    expect(text).toMatch(/It's up on Insta @soknoear now$/);
    expect(text).not.toMatch(/share|Andy here|tagged/);
    expect(text).not.toContain("I write the");
    expect(text).not.toMatch(/shoot me the address/);
    // Still one link: the story page, never the post link in the DM.
    expect(text.match(/https?:\/\//g)).toHaveLength(1);
  });

  it("the weekly DM reads like Andy's own Puckers edit (2027-01-01)", () => {
    const ig = { [rave.id]: { postAt: "2026-12-18T10:00:00-05:00", permalink: null } };
    const { text } = renderDm({ episode: ep, name: "Puckers Sports Grill", contact: act, stories: [rave], first: false, now, ig });
    expect(text).toBe("Hiya again! Puckers Sports Grill is in this week's SoKnoEar.com:\nhttps://soknoear.com/2026-12-16/dj-soularia-craft-rave-fly-by-night\n\nI'll post on Insta @soknoear Friday around 10 AM");
  });

  it("says the post went out when the week is over", () => {
    const { text } = renderDm({ episode: ep, name: "DJ Soularia", contact: act, stories: [rave], first: true, now: new Date("2026-12-24T12:00:00-05:00").getTime() });
    expect(text).toContain("I also post on Insta @soknoear and gave the event a shout with you tagged.");
  });
});
