import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, fireEvent, cleanup, act } from "@testing-library/react";
import { TicketLink } from "@/components/TicketLink";
import { StorySeen } from "@/components/StorySeen";
import { SearchSeen } from "@/components/SearchSeen";
import { AudioBriefingPlayer } from "@/components/AudioBriefingPlayer";
import { beacon } from "@/lib/track";

// The activity events added 2026-12-17 (Andy: "what other valuable activity info records
// are we missing?"). A fake `umami.track` stands in for the stats script.
describe("activity events", () => {
  const calls: Array<[string, Record<string, unknown> | undefined]> = [];
  const w = window as Window & { umami?: unknown };
  beforeEach(() => { w.umami = { track: (n: string, d?: Record<string, unknown>) => calls.push([n, d]) }; });
  afterEach(() => { cleanup(); calls.length = 0; delete w.umami; vi.restoreAllMocks(); vi.useRealTimers(); });

  it("counts a ticket click with its host, story and place", () => {
    render(<TicketLink href="https://www.eventbrite.com/e/123" image="/t.svg" alt="Tickets" story="kobys-paint-n-chill-printshop" />);
    fireEvent.click(screen.getByRole("link"));
    expect(calls).toEqual([["ticket-click", { host: "eventbrite.com", story: "kobys-paint-n-chill-printshop", place: "story" }]]);
  });

  it("counts a story as seen after two seconds on screen, once", () => {
    vi.useFakeTimers();
    let cb: (entries: Array<{ isIntersecting: boolean }>) => void = () => {};
    const disconnect = vi.fn();
    vi.stubGlobal("IntersectionObserver", class {
      constructor(fn: typeof cb) { cb = fn; }
      observe() {}
      disconnect = disconnect;
    });
    render(<section><StorySeen story="festivus-alliance" /></section>);
    act(() => cb([{ isIntersecting: true }]));
    act(() => { vi.advanceTimersByTime(1000); });
    act(() => cb([{ isIntersecting: false }]));            // scrolled past: the glance does not count
    act(() => { vi.advanceTimersByTime(3000); });
    expect(calls).toEqual([]);
    act(() => cb([{ isIntersecting: true }]));
    act(() => { vi.advanceTimersByTime(2000); });
    expect(calls).toEqual([["story-seen", { story: "festivus-alliance" }]]);
    expect(disconnect).toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("records the search term and how many results it found", () => {
    render(<SearchSeen q="  Kern's " results={7} />);
    expect(calls).toEqual([["search", { q: "kern's", results: 7 }]]);
  });

  it("marks the quarter and three-quarter points of the briefing", () => {
    HTMLMediaElement.prototype.play = vi.fn() as never;
    const { container } = render(<AudioBriefingPlayer intro="i" description="d" duration="06:08" src="/audio/2026-12-16.mp3" />);
    const audio = container.querySelector("audio") as HTMLAudioElement;
    Object.defineProperty(audio, "duration", { value: 400, configurable: true });
    Object.defineProperty(audio, "currentTime", { value: 120, configurable: true, writable: true });
    fireEvent.timeUpdate(audio);
    (audio as { currentTime: number }).currentTime = 310;
    fireEvent.timeUpdate(audio);
    expect(calls.map((c) => c[0])).toEqual(["audio-quarter", "audio-half", "audio-three-quarter"]);
  });

  it("sends the furthest second reached when the page is hidden, once per point", () => {
    HTMLMediaElement.prototype.play = vi.fn() as never;
    const { container } = render(<AudioBriefingPlayer intro="i" description="d" duration="06:08" src="/audio/2026-12-16.mp3" />);
    const audio = container.querySelector("audio") as HTMLAudioElement;
    Object.defineProperty(audio, "duration", { value: 400, configurable: true });
    Object.defineProperty(audio, "currentTime", { value: 0, configurable: true, writable: true });
    fireEvent.click(screen.getByRole("button", { name: /play/i }));
    (audio as { currentTime: number }).currentTime = 90;
    fireEvent.timeUpdate(audio);
    (audio as { currentTime: number }).currentTime = 30; // scrubbed back: furthest still 90
    fireEvent.timeUpdate(audio);
    Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
    fireEvent(document, new Event("visibilitychange"));
    fireEvent(window, new Event("pagehide"));
    const left = calls.filter((c) => c[0] === "audio-left");
    expect(left).toEqual([["audio-left", { episode: "2026-12-16", seconds: 90, pct: 23 }]]);
  });

  it("beacon() posts straight to the stats endpoint when the page has the script tag", () => {
    const tag = document.createElement("script");
    tag.dataset.websiteId = "site-1";
    tag.dataset.hostUrl = "https://soknoear.com/stats";
    document.head.appendChild(tag);
    const sendBeacon = vi.fn().mockReturnValue(true);
    Object.defineProperty(navigator, "sendBeacon", { value: sendBeacon, configurable: true });
    beacon("audio-left", { episode: "x", seconds: 5, pct: 1 });
    expect(sendBeacon).toHaveBeenCalledWith("https://soknoear.com/stats/api/send", expect.any(Blob));
    expect(calls).toEqual([]); // not doubled through umami.track
    tag.remove();
  });
});
