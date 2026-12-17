import { describe, it, expect, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { ArticleSources } from "@/components/ArticleSources";
import { ShareStory } from "@/components/ShareStory";

// Story links are counted in Umami from 2026-12-17 (Andy wanted to compare click
// rates once the engraved link marks went in). The site's stats script is not on
// the test page, so a fake `umami.track` stands in for it.
describe("story link counting", () => {
  const calls: Array<[string, Record<string, unknown> | undefined]> = [];
  const w = window as Window & { umami?: unknown };
  afterEach(() => {
    cleanup();
    calls.length = 0;
    delete w.umami;
  });

  it("counts a source click with its kind, host and story", () => {
    w.umami = { track: (n: string, d?: Record<string, unknown>) => calls.push([n, d]) };
    render(
      <ArticleSources
        story="festivus-alliance"
        sources={[
          { label: "Alliance on Instagram", url: "https://www.instagram.com/alliancebrewing/p/x/" },
          { label: "Alliance — hours", url: "https://alliancebrewing.com/" },
          { label: "Info from A. Roberts" },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole("link", { name: "Alliance on Instagram" }));
    fireEvent.click(screen.getByRole("link", { name: "Alliance — hours" }));
    expect(calls).toEqual([
      ["source-click", { kind: "instagram", host: "instagram.com", story: "festivus-alliance" }],
      ["source-click", { kind: "web", host: "alliancebrewing.com", story: "festivus-alliance" }],
    ]);
  });

  it("counts a share click by story", () => {
    w.umami = { track: (n: string, d?: Record<string, unknown>) => calls.push([n, d]) };
    render(<ShareStory slug="2026-12-16" id="festivus-alliance" />);
    fireEvent.click(screen.getByRole("link", { name: "Share this story" }));
    expect(calls[0]).toEqual(["share-click", { story: "festivus-alliance" }]);
  });

  it("still renders and links with no stats script on the page", () => {
    render(<ArticleSources sources={[{ label: "Site", url: "https://example.com/" }]} />);
    const a = screen.getByRole("link", { name: "Site" });
    fireEvent.click(a);
    expect(a).toHaveAttribute("href", "https://example.com/");
  });
});
