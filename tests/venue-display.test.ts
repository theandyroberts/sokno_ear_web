import { describe, it, expect } from "vitest";
import { applyVenueDisplay, isPlainStory, storyVenueKey } from "@/scripts/venue-display.mjs";

const venues = {
  plain: { name: "Plain Bar", match: ["Plain Bar"], showArt: false, showLogo: false },
  noart: { name: "No Art Cafe", match: ["No Art Cafe"], showArt: false },
  open: { name: "Open Hall", match: ["Open Hall"] },
};
const story = (id: string, where: string, extra = {}) => ({
  id, label: "SoKno", title: `${id} title`, deck: "deck", image: `/assets/${id}.jpg`, layout: "imageLeft",
  facts: [{ label: "Where", value: where }], body: [{ type: "paragraph", text: "Body." }],
  ticket: { href: "https://x.test", image: "/t.svg", alt: "t" }, sources: [{ label: "s", url: "https://s.test" }],
  event: { startDate: "2026-12-12T14:00:00-05:00", locationName: where }, ...extra,
});
const episode = () => ({
  slug: "2026-12-09",
  feature: story("lead", "Plain Bar"),
  stories: [story("a", "Open Hall"), story("b", "No Art Cafe"), story("c", "Plain Bar · 1 Main St")],
  scanner: [{ href: "#a", image: "/assets/a.jpg" }, { href: "#b", image: "/assets/b.jpg" }, { href: "#c", image: "/assets/c.jpg" }],
  sidebar: { calendar: [{ title: "A", href: "#a" }, { title: "B", href: "#b" }, { title: "C", href: "#c" }] },
});

describe("venue display switches", () => {
  it("resolves a story's venue from its event location or Where fact", () => {
    expect(storyVenueKey(story("x", "Plain Bar · 1 Main St"), venues)).toBe("plain");
    expect(isPlainStory(story("x", "No Art Cafe"), venues)).toBe(false);
  });
  it("moves plain stories to the bottom, headline and text only, and out of every list", () => {
    const e = applyVenueDisplay(episode(), venues) as any;
    expect(e.feature.id).toBe("a"); // a plain lead hands the lead to the next story
    expect(e.stories.map((s: any) => s.id)).toEqual(["b"]);
    expect(e.plainStories.map((s: any) => s.id)).toEqual(["lead", "c"]);
    const p = e.plainStories[1];
    expect(p).toMatchObject({ title: "c title", body: [{ type: "paragraph", text: "Body." }], facts: [], hideLinks: true, plain: true });
    for (const k of ["image", "deck", "ticket", "sources", "event", "social"]) expect(p[k]).toBeUndefined();
    expect(e.sidebar.calendar.map((c: any) => c.href)).toEqual(["#a", "#b"]);
  });
  it("art off alone drops the picture and the card but keeps the story in place", () => {
    const e = applyVenueDisplay(episode(), venues) as any;
    const b = e.stories.find((s: any) => s.id === "b");
    expect(b.image).toBeUndefined();
    expect(b.ticket).toBeTruthy();
    expect(e.scanner.map((c: any) => c.href)).toEqual(["#a"]);
  });
  it("changes nothing when no venue has a switch off", () => {
    const e = applyVenueDisplay(episode(), { open: venues.open }) as any;
    expect(e.feature.id).toBe("lead");
    expect(e.stories).toHaveLength(3);
    expect(e.plainStories).toEqual([]);
  });
});
