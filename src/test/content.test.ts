import { describe, expect, it } from "vitest";

import {
  DEFAULT_CONTENT,
  downloadHref,
  opensInPopup,
  parseContent,
  safeHref,
  telHref,
  withUniqueSlugs,
} from "@/lib/content";

describe("site content", () => {
  it("turns a phone number into a dialable link and ignores non-numbers", () => {
    expect(telHref("+1 202 555 0147")).toBe("tel:+12025550147");
    expect(telHref("call me")).toBe("");
  });

  it("gives projects with the same title different web addresses", () => {
    const first = { id: "sample", slug: "", title: "Case study title", category: "Case Study" as const, description: "", date: "", role: "", tools: "", coverUrl: "", deckUrl: "", prototypeUrl: "", overview: "", sample: true };
    const twin = { ...first, id: "twin" };
    const blank = { ...first, id: "blank", title: "" };
    const slugs = withUniqueSlugs({
      ...DEFAULT_CONTENT,
      projects: [first, twin, blank],
    }).projects.map((project) => project.slug);
    expect(slugs).toEqual(["case-study-title", "case-study-title-2", "project"]);
  });

  it("falls back to the default site when nothing has been published", () => {
    expect(parseContent(null)).toEqual(DEFAULT_CONTENT);
    expect(parseContent("not content")).toEqual(DEFAULT_CONTENT);
  });

  it("keeps an unknown project category from breaking the page", () => {
    const parsed = parseContent({ projects: [{ id: "x", title: "Hello", category: "Blog" }] });
    expect(parsed.projects[0]?.category).toBe("Case Study");
    expect(parsed.projects[0]?.slug).toBe("hello");
  });

  it("only allows web, mail and same-site links", () => {
    expect(safeHref("javascript:alert(1)")).toBe("");
    expect(safeHref("linkedin.com/in/someone")).toBe("https://linkedin.com/in/someone");
    expect(safeHref("https://github.com/someone")).toBe("https://github.com/someone");
    expect(safeHref("/api/public/files/uploads/deck.pdf")).toBe(
      "/api/public/files/uploads/deck.pdf",
    );
    expect(safeHref("//evil.example")).toBe("");
  });

  it("opens the site's own files in the pop-up and other websites in a new tab", () => {
    expect(opensInPopup("/api/public/files/uploads/deck.pdf")).toBe(true);
    expect(opensInPopup("https://example.com/deck.pdf")).toBe(false);
    expect(downloadHref("/api/public/files/uploads/deck.pdf")).toBe(
      "/api/public/files/uploads/deck.pdf?download=1",
    );
  });
});
