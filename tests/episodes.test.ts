import { describe, it, expect } from "vitest";
import { loadEpisodes, getLatest, getBySlug, getPast, calendarRowDay, rotateLead } from "@/lib/episodes";
import path from "node:path";

const dir = path.resolve(__dirname, "fixtures/episodes");

describe("episodes loader", () => {
  it("loads + sorts newest first", () => {
    const all = loadEpisodes(dir);
    expect(all.map((e) => e.slug)).toEqual(["2026-06-20", "2026-06-13"]);
  });
  it("getLatest returns newest", () => {
    expect(getLatest(dir).slug).toBe("2026-06-20");
  });
  it("getBySlug finds one; missing returns null", () => {
    expect(getBySlug(dir, "2026-06-13")?.number).toBeDefined();
    expect(getBySlug(dir, "nope")).toBeNull();
  });
  it("getPast excludes the latest", () => {
    expect(getPast(dir).map((e) => e.slug)).toEqual(["2026-06-13"]);
  });
});

describe("calendarRowDay", () => {
  const ep = "2026-08-19"; // Wed; the Aug 20-23 episode

  it("resolves a calendar row to its weekday using the episode's year", () => {
    expect(calendarRowDay("AUG", "20", ep)).toBe("Thu");
    expect(calendarRowDay("AUG", "21", ep)).toBe("Fri");
    expect(calendarRowDay("AUG", "22", ep)).toBe("Sat");
    expect(calendarRowDay("AUG", "23", ep)).toBe("Sun");
  });

  it("dates look-ahead rows outside the weekend window", () => {
    expect(calendarRowDay("AUG", "25", ep)).toBe("Tue");
    expect(calendarRowDay("AUG", "26", ep)).toBe("Wed");
  });

  it("is case- and whitespace-insensitive on the month", () => {
    expect(calendarRowDay(" aug ", "20", ep)).toBe("Thu");
  });

  it("rolls a far-past row into the next year (Dec episode, Jan row)", () => {
    expect(calendarRowDay("JAN", "2", "2026-12-30")).toBe("Sat"); // Jan 2 2027
    expect(calendarRowDay("DEC", "31", "2026-12-30")).toBe("Thu"); // stays in 2026
  });

  it("returns undefined for junk rather than guessing", () => {
    expect(calendarRowDay("XXX", "20", ep)).toBeUndefined();
    expect(calendarRowDay("AUG", "nope", ep)).toBeUndefined();
    expect(calendarRowDay("FEB", "31", ep)).toBeUndefined();
  });
});

describe("rotateLead", () => {
  const st = (id: string, days: string[] | undefined, extra: Record<string, unknown> = {}) =>
    ({ id, days, image: `/a/${id}.jpg`, layout: "imageLeft", ...extra });
  const ep = (featureDays: string[] | undefined) => ({
    date: "2026-12-23", // a Wednesday
    feature: st("lead", featureDays, { layout: "imageTop" }),
    stories: [
      st("bike", ["Fri", "Sat", "Sun"]),
      st("sauna", ["Sat", "Sun"]),
      st("pajamas", ["Sun"]),
      st("trivia", ["Sun"], { layout: "textOnly", image: undefined }),
      st("board", ["Thu", "Fri", "Sat", "Sun"], { social: { standing: true } }),
      st("show", ["Fri"], { venueKey: "the-808" }),
    ],
  }) as never;
  const at = (day: string, hour = "10") => new Date(`${day}T${hour}:00:00-05:00`).getTime();
  const lead = (e: never, when: number) => rotateLead(e, when).feature.id;

  it("keeps the lead through its own day, to midnight in Knoxville", () => {
    expect(lead(ep(["Thu"]), at("2026-12-23"))).toBe("lead");
    expect(lead(ep(["Thu"]), at("2026-12-24", "23"))).toBe("lead");
  });
  it("a Thursday lead gives way to Friday, Saturday, then Sunday stories", () => {
    expect(lead(ep(["Thu"]), at("2026-12-25"))).toBe("bike");
    expect(lead(ep(["Thu"]), at("2026-12-26"))).toBe("sauna");
    expect(lead(ep(["Thu"]), at("2026-12-27"))).toBe("pajamas");
  });
  it("a one-day story beats an all-weekend one on its day", () => {
    expect(lead(ep(["Sat"]), at("2026-12-27"))).toBe("pajamas");
  });
  it("never promotes a standing item, a text-only story or The 808", () => {
    const e = ep(["Thu"]) as unknown as { stories: { id: string }[] };
    e.stories = e.stories.filter((s) => ["trivia", "board", "show"].includes(s.id));
    expect(lead(e as never, at("2026-12-25"))).toBe("lead");
  });
  it("leaves an all-weekend or undated lead alone", () => {
    expect(lead(ep(["Thu", "Fri", "Sat", "Sun"]), at("2026-12-27"))).toBe("lead");
    expect(lead(ep(undefined), at("2026-12-27"))).toBe("lead");
  });
  it("moves the finished lead to the bottom and drops nothing", () => {
    const out = rotateLead(ep(["Sat"]), at("2026-12-27"));
    expect(out.stories.map((s) => s.id)).toEqual(["bike", "sauna", "trivia", "board", "show", "lead"]);
  });
  it("keeps the last day's story on top once the weekend is over, until the next episode", () => {
    expect(lead(ep(["Sat"]), at("2026-12-28"))).toBe("pajamas");
    expect(lead(ep(["Thu"]), at("2026-12-29", "23"))).toBe("pajamas");
  });
  it("stands as published after the weekend when the lead itself was the last day", () => {
    expect(lead(ep(["Sun"]), at("2026-12-28"))).toBe("lead");
    expect(lead(ep(["Sat", "Sun"]), at("2026-12-28"))).toBe("lead");
  });
});
