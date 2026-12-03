import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { parseChangelog, versionAnchor } from "./changelog";

describe("parseChangelog", () => {
  test("reads version, date, summary, sections and items", () => {
    const [entry, older] = parseChangelog(
      [
        "# Changelog",
        "",
        "Intro text that belongs to no version.",
        "",
        "## 1.2.0 (2026-12-03)",
        "",
        "Pay on more chains.",
        "",
        "### Added",
        "",
        "- One `thing`.",
        "- Another thing that",
        "  wraps.",
        "",
        "### Upgrade notes",
        "",
        "- Check your Node version.",
        "",
        "## 1.1.0",
        "",
        "- First release.",
      ].join("\n"),
    );
    expect(entry).toEqual({
      version: "1.2.0",
      date: "2026-12-03",
      summary: "Pay on more chains.",
      sections: [
        {
          title: "Added",
          items: ["One `thing`.", "Another thing that wraps."],
        },
        { title: "Upgrade notes", items: ["Check your Node version."] },
      ],
    });
    // No date, no summary, and items outside a section.
    expect(older).toEqual({
      version: "1.1.0",
      date: undefined,
      sections: [{ title: "Changes", items: ["First release."] }],
    });
  });

  test("the bundled copy of the client's changelog parses, newest first", () => {
    const entries = parseChangelog(
      readFileSync(new URL("./client-changelog.md", import.meta.url), "utf-8"),
    );
    expect(entries.length).toBeGreaterThanOrEqual(7);
    expect(entries.at(-1)?.version).toBe("0.1.0");
    for (const entry of entries) {
      expect(entry.date, entry.version).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(entry.summary, entry.version).toBeTruthy();
      expect(entry.sections.length, entry.version).toBeGreaterThan(0);
    }
  });

  test("anchors are stable per version", () => {
    expect(versionAnchor("0.5.0")).toBe("v0-5-0");
  });
});
