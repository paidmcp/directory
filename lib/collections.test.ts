import { describe, expect, it } from "vitest";
import { badgeMarkdown, badgeMessage, badgeSvg } from "./badge";
import { capsSummary } from "./caps";
import { chains } from "./chains";
import {
  MIN_TAG_LISTINGS,
  chainCollections,
  cheapestTools,
  collections,
  collectionsFor,
  getCollection,
  tagCollections,
  tagLabel,
} from "./collections";
import { listedChains, mcps } from "./directory";
import { SITE_NAME } from "./site";

describe("collections", () => {
  it("give a page to every tag with enough listings, and to every listed chain", () => {
    expect(tagCollections.length).toBeGreaterThan(0);
    for (const collection of tagCollections) {
      expect(collection.mcps.length, collection.slug).toBeGreaterThanOrEqual(
        MIN_TAG_LISTINGS,
      );
      expect(collection.mcps).toEqual(
        mcps.filter((mcp) => mcp.tags.includes(collection.slug)),
      );
    }
    expect(chainCollections.map((collection) => collection.slug)).toEqual(
      listedChains.map((chain) => chain.id),
    );
  });

  it("leave chain names and x402 to other pages, and never repeat a set", () => {
    for (const collection of tagCollections) {
      expect(chains.map((chain) => chain.id)).not.toContain(collection.slug);
      expect(collection.slug).not.toBe("x402");
    }
    const sets = tagCollections.map((collection) =>
      collection.mcps
        .map((mcp) => mcp.id)
        .sort()
        .join(","),
    );
    expect(new Set(sets).size).toBe(sets.length);
  });

  // The same limits as the client pages: see lib/content/client.test.ts.
  it("have titles and descriptions that fit a search result, all different", () => {
    for (const collection of collections) {
      expect(
        `${collection.metaTitle} | ${SITE_NAME}`.length,
        collection.metaTitle,
      ).toBeLessThanOrEqual(62);
      expect(collection.summary.length, collection.path).toBeGreaterThanOrEqual(
        90,
      );
      expect(collection.summary.length, collection.path).toBeLessThanOrEqual(
        175,
      );
    }
    expect(new Set(collections.map((c) => c.metaTitle)).size).toBe(
      collections.length,
    );
    expect(new Set(collections.map((c) => c.path)).size).toBe(
      collections.length,
    );
  });

  it("are found by kind and slug, and from each of their listings", () => {
    for (const collection of collections) {
      expect(getCollection(collection.kind, collection.slug)).toBe(collection);
      for (const mcp of collection.mcps) {
        expect(collectionsFor(mcp)).toContain(collection);
      }
    }
    expect(getCollection("tag", "nope")).toBeUndefined();
    expect(getCollection("chain", "nope")).toBeUndefined();
  });

  it("list their cheapest tools in price order", () => {
    for (const collection of collections) {
      const prices = cheapestTools(collection).map((tool) => tool.priceUsdt);
      expect(prices).toEqual([...prices].sort((a, b) => a - b));
      expect(prices[0]).toBe(
        Math.min(
          ...collection.mcps.flatMap((mcp) =>
            mcp.tools.map((tool) => tool.priceUsdt),
          ),
        ),
      );
    }
  });

  it("write tags as words", () => {
    expect(tagLabel("developer-tools")).toBe("developer tools");
    expect(tagLabel("defi")).toBe("DeFi");
    expect(tagLabel("security")).toBe("security");
  });
});

describe("the caps summary", () => {
  it("says what the default caps do with a server's prices", () => {
    expect(capsSummary([0.01])).toBe(
      "With the default caps, this tool runs without a prompt.",
    );
    expect(capsSummary([0.001, 0.01, 0.049])).toBe(
      "With the default caps, all 3 tools run without a prompt.",
    );
    expect(capsSummary([0.01, 0.02, 0.05, 0.5, 1])).toBe(
      "With the default caps, 2 run without a prompt, 1 asks you first ($0.05 or more) and 2 are over the $0.25 per-call cap.",
    );
    expect(capsSummary([0.1, 0.25])).toBe(
      "With the default caps, all 2 tools ask you first ($0.05 or more).",
    );
  });
});

describe("the listing badge", () => {
  const tool = (priceUsdt: number) => ({
    name: "t",
    description: "d",
    priceUsdt,
  });

  it("shows the lowest price per call", () => {
    expect(badgeMessage({ tools: [tool(0.01)] })).toBe("$0.010 per call");
    expect(badgeMessage({ tools: [tool(0.05), tool(0.001)] })).toBe(
      "from $0.001 per call",
    );
  });

  it("is an SVG as wide as its two parts, with escaped text", () => {
    const svg = badgeSvg("A&B", "<1>");
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
    expect(svg).toContain("A&amp;B");
    expect(svg).toContain("&lt;1&gt;");
    expect(svg).not.toContain("<1>");
    const width = Number(/width="(\d+)"/.exec(svg)?.[1]);
    const parts = [...svg.matchAll(/<rect (?:x="\d+" )?width="(\d+)"/g)].map(
      (match) => Number(match[1]),
    );
    // The clip rectangle, then the left and right halves.
    expect(parts).toHaveLength(3);
    expect(parts[1] + parts[2]).toBe(width);
  });

  it("links the badge to the listing page", () => {
    expect(badgeMarkdown("example-server")).toBe(
      "[![Listed on PaidMCP](https://paidmcp.dev/badge/example-server.svg)](https://paidmcp.dev/mcp/example-server)",
    );
  });
});
