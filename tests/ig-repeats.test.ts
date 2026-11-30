import { describe, it, expect } from "vitest";
import { priorRunsById, pickRepeatsToDrop, standingKeyOf, MAX_REPEATS_PER_EPISODE } from "../scripts/ig-repeats.mjs";

// The real shape of content/episodes: each episode lists the story ids that ran in it.
const EPISODES = [
  { date: "2026-07-30", ids: ["specials-board", "kerns-weekend"] },
  { date: "2026-08-06", ids: ["specials-board", "kerns-weekend"] },
  { date: "2026-08-13", ids: ["specials-board"] },
  { date: "2026-08-19", ids: ["specials-board", "kerns-weekend"] },
  { date: "2026-08-26", ids: ["specials-board", "hiwire-thursday", "playscape-storytelling"] },
];

describe("priorRunsById", () => {
  it("counts runs and remembers the last date each story ran", () => {
    const h = priorRunsById(EPISODES, "2026-09-02");
    expect(h.get("specials-board")).toEqual({ runs: 5, lastRun: "2026-08-26" });
    expect(h.get("hiwire-thursday")).toEqual({ runs: 1, lastRun: "2026-08-26" });
    expect(h.has("trailhead-trivia")).toBe(false);
  });

  it("ignores the episode being built, and anything after it", () => {
    const h = priorRunsById(
      [...EPISODES, { date: "2026-09-02", ids: ["specials-board"] }, { date: "2026-09-09", ids: ["specials-board"] }],
      "2026-09-02"
    );
    expect(h.get("specials-board")!.runs).toBe(5);
  });
});

describe("pickRepeatsToDrop", () => {
  const history = priorRunsById(EPISODES, "2026-09-02");

  it("never drops a story that has not run before", () => {
    const ids = ["gameday-south", "ijams-bats", "trailhead-trivia"];
    expect(pickRepeatsToDrop(ids, history)).toEqual([]);
  });

  it("keeps one repeat and drops the rest — the real No. 12 line-up", () => {
    const ids = [
      "gameday-south",
      "ijams-bats",
      "playscape-storytelling",
      "hiwire-thursday",
      "trailhead-trivia",
      "specials-board",
    ];
    const dropped = pickRepeatsToDrop(ids, history);
    expect(dropped).toHaveLength(2);
    // The one kept is the freshest rotation pick; the four-times-run board is not it.
    expect(dropped).toContain("specials-board");
    expect(dropped).not.toContain("gameday-south");
    expect(dropped).not.toContain("trailhead-trivia");
  });

  it("rotates: the repeat that has gone longest without running is the keeper", () => {
    const h = priorRunsById(
      [
        { date: "2026-08-12", ids: ["alpha"] },
        { date: "2026-08-26", ids: ["beta"] },
      ],
      "2026-09-02"
    );
    expect(pickRepeatsToDrop(["alpha", "beta"], h)).toEqual(["beta"]);
  });

  it("breaks a tie on last run by favouring the one that has run least", () => {
    const h = priorRunsById(
      [
        { date: "2026-08-12", ids: ["heavy"] },
        { date: "2026-08-19", ids: ["heavy"] },
        { date: "2026-08-26", ids: ["heavy", "light"] },
      ],
      "2026-09-02"
    );
    expect(pickRepeatsToDrop(["heavy", "light"], h)).toEqual(["heavy"]);
  });

  it("is a no-op when there is only one repeat in the week", () => {
    expect(pickRepeatsToDrop(["specials-board", "gameday-south"], history)).toEqual([]);
  });

  it("caps at one repeat per episode", () => {
    expect(MAX_REPEATS_PER_EPISODE).toBe(1);
  });

  it("keeps the cap configurable without touching callers' defaults", () => {
    const ids = ["specials-board", "hiwire-thursday", "playscape-storytelling"];
    expect(pickRepeatsToDrop(ids, history, { max: 2 })).toHaveLength(1);
    expect(pickRepeatsToDrop(ids, history, { max: 0 })).toHaveLength(3);
  });
});

// ── A10: the rename hole. `playscape-storytelling` was retitled `playscape-fall`
// after two runs; the cap keyed on the bare id, saw a brand-new story, and let the
// same banner run a third straight Friday. Counting by `social.standingKey` fixes it.
// See docs/ig-reviews/2026-09-15.md, finding 8.
describe("standing keys survive a retitle", () => {
  const ARCHIVE = [
    { date: "2026-08-26", keys: ["playscape-storytime", "specials-board"] },
    { date: "2026-09-02", keys: ["playscape-storytime", "specials-board"] },
  ];

  it("standingKeyOf prefers the declared key and falls back to the id", () => {
    expect(standingKeyOf({ id: "playscape-fall", social: { standingKey: "playscape-storytime" } })).toBe("playscape-storytime");
    expect(standingKeyOf({ id: "trailhead-trivia" })).toBe("trailhead-trivia");
    expect(standingKeyOf({ id: "x", social: {} })).toBe("x");
  });

  it("carries the run count across the rename", () => {
    const h = priorRunsById(ARCHIVE, "2026-09-09");
    expect(h.get("playscape-storytime")).toEqual({ runs: 2, lastRun: "2026-09-02" });
    // The new id on its own would have looked untouched — that was the bug.
    expect(h.has("playscape-fall")).toBe(false);
  });

  it("drops the retitled standing item when another repeat is fresher", () => {
    const h = priorRunsById(
      [{ date: "2026-08-26", keys: ["playscape-storytime"] },
       { date: "2026-09-02", keys: ["playscape-storytime"] },
       { date: "2026-09-02", keys: ["hiwire-pint-night"] }],
      "2026-09-09"
    );
    const keys = ["playscape-storytime", "hiwire-pint-night", "trailhead-trivia"];
    const dropped = pickRepeatsToDrop(keys, h);
    expect(dropped).toHaveLength(1);
    expect(dropped).not.toContain("trailhead-trivia");
  });

  it("still reads legacy archives that carry `ids` instead of `keys`", () => {
    const h = priorRunsById([{ date: "2026-08-26", ids: ["specials-board"] }], "2026-09-02");
    expect(h.get("specials-board")).toEqual({ runs: 1, lastRun: "2026-08-26" });
  });
});

describe("declared standing items count from their first run", () => {
  it("treats social.standing:true as a repeat even with no history", () => {
    const h = priorRunsById([{ date: "2026-08-26", keys: ["earls-specials-board"] }], "2026-09-02");
    const keys = ["earls-specials-board", "brand-new-standing", "one-off"];
    // Without the declaration the new standing item is invisible to the cap.
    expect(pickRepeatsToDrop(keys, h)).toEqual([]);
    // With it, two repeats compete for one slot and the one-off is never touched.
    const dropped = pickRepeatsToDrop(keys, h, { standingKeys: ["brand-new-standing"] });
    expect(dropped).toHaveLength(1);
    expect(dropped).not.toContain("one-off");
  });

  it("a never-run standing item keeps its slot over one that has already decayed", () => {
    const h = priorRunsById([{ date: "2026-08-26", keys: ["ran-before"] }], "2026-09-02");
    expect(pickRepeatsToDrop(["ran-before", "never-run"], h, { standingKeys: ["never-run"] }))
      .toEqual(["ran-before"]);
  });
});

// ── A class on a new date is a new post (2026-11-30). ──────────────────────────────
import { isNewDate, newDateRidesOn, daysBetween, FRESH_AFTER_DAYS } from "../scripts/ig-repeats.mjs";

describe("a dated story on a new date rides the drip", () => {
  // The real No. 24 line-up: Fall Fungi and Block Printing last ran Nov 11 (two weeks on),
  // the specials board Nov 18, karaoke declared standing with no history.
  const ARCHIVE = [
    { date: "2026-11-11", keys: ["fall-fungi-ijams", "block-printing-ijams", "specials-board"] },
    { date: "2026-11-18", keys: ["specials-board"] },
  ];
  const history = priorRunsById(ARCHIVE, "2026-11-25");
  const keys = ["black-friday-mug-club-hiwire", "karaoke-hour-pink-cactus", "echo-album-release-808", "opt-outside-ijams", "fall-fungi-ijams", "block-printing-ijams", "specials-board"];
  const dated = new Set(["karaoke-hour-pink-cactus", "echo-album-release-808", "opt-outside-ijams", "fall-fungi-ijams", "block-printing-ijams"]);
  const standing = ["karaoke-hour-pink-cactus", "specials-board"];

  it("the old cap held both Ijams classes and the specials board, keeping the karaoke deal", () => {
    expect(pickRepeatsToDrop(keys, history, { standingKeys: standing })).toEqual(["fall-fungi-ijams", "block-printing-ijams", "specials-board"]);
  });

  it("with the rule, both classes ride and only the specials board is held behind the karaoke deal", () => {
    const dropped = pickRepeatsToDrop(keys, history, { standingKeys: standing, datedKeys: dated, currentDate: "2026-11-25" });
    expect(dropped).toEqual(["specials-board"]);
  });

  it("a weekly dated item that ran seven days ago is still a repeat", () => {
    const h = priorRunsById([{ date: "2026-11-18", keys: ["hiwire-thursday"] }], "2026-11-25");
    expect(isNewDate("hiwire-thursday", h, { datedKeys: ["hiwire-thursday"], currentDate: "2026-11-25" })).toBe(false);
    // Both count as repeats, so one of the two is held (the rotation picks which).
    expect(pickRepeatsToDrop(["specials-board", "hiwire-thursday"], priorRunsById([...ARCHIVE, { date: "2026-11-18", keys: ["hiwire-thursday"] }], "2026-11-25"), { datedKeys: ["hiwire-thursday"], currentDate: "2026-11-25" })).toHaveLength(1);
  });

  it(`a dated item is new once its last run is more than ${FRESH_AFTER_DAYS} days back, and not before`, () => {
    const h = priorRunsById([{ date: "2026-11-14", keys: ["a"] }, { date: "2026-11-15", keys: ["b"] }], "2026-11-25");
    expect(daysBetween("2026-11-14", "2026-11-25")).toBe(11);
    expect(isNewDate("a", h, { datedKeys: ["a"], currentDate: "2026-11-25" })).toBe(true);
    expect(isNewDate("b", h, { datedKeys: ["b"], currentDate: "2026-11-25" })).toBe(false);
  });

  it("a declared standing item is capped even on a new date, and an undated repeat always is", () => {
    const h = priorRunsById([{ date: "2026-11-04", keys: ["pint-night", "specials-board"] }], "2026-11-25");
    expect(pickRepeatsToDrop(["pint-night", "specials-board"], h, { standingKeys: ["pint-night"], datedKeys: ["pint-night"], currentDate: "2026-11-25" })).toHaveLength(1);
    expect(isNewDate("specials-board", h, { datedKeys: ["pint-night"], currentDate: "2026-11-25" })).toBe(false);
  });

  it("a story that has never run is not a repeat and not 'new' either", () => {
    expect(isNewDate("brand-new", history, { datedKeys: ["brand-new"], currentDate: "2026-11-25" })).toBe(false);
    expect(pickRepeatsToDrop(["brand-new"], history, { datedKeys: ["brand-new"], currentDate: "2026-11-25" })).toEqual([]);
  });

  it("Andy's Don't on the dashboard puts the old cap back", () => {
    expect(newDateRidesOn([])).toBe(true);
    expect(newDateRidesOn([{ key: "new-date-rides", answer: "yes" }])).toBe(true);
    expect(newDateRidesOn([{ key: "new-date-rides", answer: "no" }])).toBe(false);
    expect(newDateRidesOn([{ key: "collab-invites", answer: "no" }])).toBe(true);
    const dropped = pickRepeatsToDrop(keys, history, { standingKeys: standing, datedKeys: dated, currentDate: "2026-11-25", newDateRides: false });
    expect(dropped).toEqual(["fall-fungi-ijams", "block-printing-ijams", "specials-board"]);
  });
});
