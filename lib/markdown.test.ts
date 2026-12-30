import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CAP_SETTINGS } from "./caps";
import { collections } from "./collections";
import { clientFeatures } from "./content/client";
import { homeFaq } from "./content/home";
import { setupApps } from "./content/setup";
import { mcps } from "./directory";
import {
  changelogMarkdown,
  llmsFullTxt,
  llmsTxt,
  markdownFor,
  markdownPaths,
} from "./markdown";
import { GUIDE_SLUGS, SITE_URL } from "./site";

describe("Markdown pages", () => {
  it("exist for the home page, every guide, the client and setup pages, every listing, the two collection indexes, every collection and the status page", () => {
    expect(markdownPaths()).toHaveLength(
      1 +
        GUIDE_SLUGS.length +
        1 +
        clientFeatures.length +
        1 +
        setupApps.length +
        mcps.length +
        // The topic index and the chain index.
        2 +
        collections.length +
        // The status page.
        1,
    );
    for (const slug of markdownPaths()) {
      expect(markdownFor(slug), slug.join("/")).toMatch(/^# .+\n\n> /);
    }
  });

  it("are missing for anything else", () => {
    expect(markdownFor(["nope"])).toBeNull();
    expect(markdownFor(["mcp", "nope"])).toBeNull();
    expect(markdownFor(["client", "nope"])).toBeNull();
    expect(markdownFor(["setup", "nope"])).toBeNull();
    expect(markdownFor(["tag", "nope"])).toBeNull();
    expect(markdownFor(["chain", "nope"])).toBeNull();
  });

  it("carry each client feature's FAQ and code", () => {
    for (const feature of clientFeatures) {
      const page = markdownFor(["client", feature.slug]) ?? "";
      for (const item of feature.faq) {
        expect(page).toContain(`**${item.question}** ${item.answer}`);
      }
      for (const section of feature.sections) {
        if (section.code) expect(page).toContain(section.code);
      }
    }
  });

  it("render the changelog with versions, dates and sections", () => {
    const page = changelogMarkdown([
      {
        version: "1.0.0",
        date: "2026-12-03",
        summary: "A summary.",
        sections: [{ title: "Added", items: ["A thing."] }],
      },
    ]);
    expect(page).toMatch(/^# .+\n\n> /);
    expect(page).toContain(
      "## 1.0.0 (2026-12-03)\n\nA summary.\n\n### Added\n\n- A thing.",
    );
  });

  it("carry the same FAQ as the home page", () => {
    const home = markdownFor([]) ?? "";
    for (const item of homeFaq) {
      expect(home).toContain(`**${item.question}** ${item.answer}`);
    }
  });

  it("list a collection's servers and link the collection from them", () => {
    for (const collection of collections) {
      const page = markdownFor([collection.kind, collection.slug]) ?? "";
      for (const mcp of collection.mcps) {
        expect(page).toContain(`(${SITE_URL}/mcp/${mcp.id}.md)`);
        expect(markdownFor(["mcp", mcp.id])).toContain(
          `(${SITE_URL}${collection.path}.md)`,
        );
      }
    }
  });

  it("give a listing's seller wallets when it has a payTo", () => {
    const withPayTo = mcps.find((mcp) => mcp.payTo);
    expect(withPayTo).toBeDefined();
    const page = markdownFor(["mcp", withPayTo!.id]) ?? "";
    for (const address of Object.values(withPayTo!.payTo!)) {
      expect(page).toContain(`\`${address}\``);
    }
    const without = mcps.find((mcp) => !mcp.payTo);
    expect(markdownFor(["mcp", without!.id])).not.toContain("Seller wallet");
  });

  it("list every tool with its price on a listing page", () => {
    const mcp = mcps[0];
    const page = markdownFor(["mcp", mcp.id]) ?? "";
    for (const tool of mcp.tools) {
      expect(page).toContain(`\`${tool.name}\``);
    }
  });
});

describe("llms.txt", () => {
  it("links to the Markdown version of every guide and listing", () => {
    const text = llmsTxt();
    for (const slug of GUIDE_SLUGS) {
      expect(text).toContain(`(${SITE_URL}/${slug}.md)`);
    }
    for (const mcp of mcps) {
      expect(text).toContain(`(${SITE_URL}/mcp/${mcp.id}.md)`);
    }
    for (const feature of clientFeatures) {
      expect(text).toContain(`(${SITE_URL}/client/${feature.slug}.md)`);
    }
    for (const app of setupApps) {
      expect(text).toContain(`(${SITE_URL}/setup/${app.slug}.md)`);
    }
    expect(text).toContain(`(${SITE_URL}/changelog.md)`);
    for (const collection of collections) {
      expect(text).toContain(`(${SITE_URL}${collection.path}.md)`);
    }
  });

  it("has the llmstxt.org sections in order", () => {
    const headings = [...llmsTxt().matchAll(/^#+ .+$/gm)].map((m) => m[0]);
    expect(headings[0]).toBe("# PaidMCP");
    expect(headings.at(-1)).toBe("## Optional");
  });

  it("joins every page into llms-full.txt", () => {
    const pages = llmsFullTxt().split("\n---\n\n");
    expect(pages).toHaveLength(markdownPaths().length);
  });
});

describe("the agent skill", () => {
  // SKILL.md is a static file, so it restates the caps. Keep them in step.
  it("states the same spend caps as the site", () => {
    const skill = readFileSync("skills/paidmcp/SKILL.md", "utf8");
    for (const cap of CAP_SETTINGS) {
      const row = skill.split("\n").find((line) => line.includes(cap.key));
      expect(row, cap.key).toContain(`| ${cap.value} `);
    }
  });
});
