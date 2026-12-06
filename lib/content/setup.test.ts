import { describe, expect, it } from "vitest";
import { markdownFor } from "../markdown";
import { SITE_NAME } from "../site";
import { getClientFeature } from "./client";
import { getSetupApp, setupApps, setupHub, setupPath } from "./setup";

const pages = [setupHub, ...setupApps];

describe("setup pages", () => {
  it("have titles and descriptions that fit a search result", () => {
    for (const page of pages) {
      expect(
        `${page.metaTitle} | ${SITE_NAME}`.length,
        page.metaTitle,
      ).toBeLessThanOrEqual(62);
      expect(page.summary.length, page.title).toBeGreaterThanOrEqual(90);
      expect(page.summary.length, page.title).toBeLessThanOrEqual(175);
    }
    expect(new Set(pages.map((page) => page.metaTitle)).size).toBe(
      pages.length,
    );
    expect(new Set(pages.map((page) => page.summary)).size).toBe(pages.length);
  });

  it("have unique slugs and section headings, and link to real pages", () => {
    expect(new Set(setupApps.map((app) => app.slug)).size).toBe(
      setupApps.length,
    );
    for (const app of setupApps) {
      expect(getSetupApp(app.slug)).toBe(app);
      const headings = app.sections.map((section) => section.heading);
      expect(new Set(headings).size, app.slug).toBe(headings.length);
      expect(app.docs.href).toMatch(/^https:\/\//);
      for (const section of app.sections) {
        const href = section.link?.href;
        const feature = href?.match(/^\/client\/(.+)$/)?.[1];
        if (feature) expect(getClientFeature(feature), href).toBeDefined();
      }
    }
  });

  it("show one server and directory mode in each app's own format", () => {
    for (const app of setupApps) {
      const code = app.sections.map((section) => section.code ?? "").join("\n");
      expect(code, app.slug).toContain("npx paidmcp-client init");
      expect(code, app.slug).toMatch(
        /paidmcp-client"?,?\s+"?run"?,?\s+"?https:\/\/crypto-prices\.paidmcp\.dev/,
      );
      expect(code, app.slug).toMatch(/paidmcp-client"?,?\s+"?directory/);
    }
    const section = (slug: string, heading: string) =>
      getSetupApp(slug)?.sections.find((s) => s.heading === heading)?.code;
    expect(
      JSON.parse(section("claude-desktop", "Add one paid server") ?? ""),
    ).toEqual({
      mcpServers: {
        "crypto-prices": {
          command: "npx",
          args: ["paidmcp-client", "run", "https://crypto-prices.paidmcp.dev"],
        },
      },
    });
    expect(section("claude-code", "Add one paid server")).toBe(
      "claude mcp add crypto-prices -- npx -y paidmcp-client run https://crypto-prices.paidmcp.dev",
    );
    expect(section("codex", "Add one paid server")).toBe(
      '[mcp_servers.crypto-prices]\ncommand = "npx"\nargs = ["paidmcp-client", "run", "https://crypto-prices.paidmcp.dev"]',
    );
  });

  it("say the same in Markdown as on the page", () => {
    expect(markdownFor(["setup"])).toContain(setupHub.lead);
    for (const app of setupApps) {
      const page = markdownFor(["setup", app.slug]) ?? "";
      for (const section of app.sections) {
        expect(page).toContain(`## ${section.heading}`);
        if (section.code) expect(page).toContain(section.code);
      }
      for (const item of app.faq) {
        expect(page).toContain(`**${item.question}** ${item.answer}`);
      }
      expect(markdownFor(["setup"])).toContain(
        `(https://paidmcp.dev${setupPath(app.slug)}.md)`,
      );
    }
  });
});
