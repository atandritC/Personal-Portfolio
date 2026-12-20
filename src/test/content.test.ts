import { describe, expect, it } from "vitest";

import { DEFAULT_CONTENT, parseContent, safeHref, withUniqueSlugs } from "@/lib/content";

describe("site content", () => {
  it("keeps the monogram with spaces around the period", () => {
    expect(DEFAULT_CONTENT.personal.monogram).toBe("A . C");
  });

  it("gives projects with the same title different web addresses", () => {
    const [first] = DEFAULT_CONTENT.projects;
    if (!first) throw new Error("expected a default project");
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
});
