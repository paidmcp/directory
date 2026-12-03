import { describe, expect, it } from "vitest";
import { clientChains, clientPaysWith, clientTestnets } from "../chains";
import { SITE_NAME } from "../site";
import {
  clientFeatures,
  clientHub,
  featureMenu,
  getClientFeature,
} from "./client";

const pages = [clientHub, ...clientFeatures];

// Search results show about 60 characters of a title and 155-160 of a
// description; longer ones are cut off mid-sentence.
describe("client pages for search", () => {
  it("have titles that fit a search result, with the site name", () => {
    for (const page of pages) {
      expect(
        `${page.metaTitle} | ${SITE_NAME}`.length,
        page.metaTitle,
      ).toBeLessThanOrEqual(62);
    }
  });

  it("have descriptions that fit a search result", () => {
    for (const page of pages) {
      expect(page.summary.length, page.title).toBeGreaterThanOrEqual(90);
      expect(page.summary.length, page.title).toBeLessThanOrEqual(175);
    }
  });

  it("never share a title or description", () => {
    expect(new Set(pages.map((page) => page.metaTitle)).size).toBe(
      pages.length,
    );
    expect(new Set(pages.map((page) => page.summary)).size).toBe(pages.length);
  });

  it("have unique slugs and section headings, and links to real pages", () => {
    expect(new Set(clientFeatures.map((f) => f.slug)).size).toBe(
      clientFeatures.length,
    );
    for (const feature of clientFeatures) {
      const headings = feature.sections.map((section) => section.heading);
      expect(new Set(headings).size, feature.slug).toBe(headings.length);
      expect(feature.faq.length, feature.slug).toBeGreaterThanOrEqual(3);
      for (const slug of feature.related) {
        expect(
          getClientFeature(slug),
          `${feature.slug} -> ${slug}`,
        ).toBeDefined();
        expect(slug).not.toBe(feature.slug);
      }
    }
  });

  it("are all in the Features menu", () => {
    const linked = featureMenu.flatMap((group) =>
      group.links.map((l) => l.href),
    );
    expect(linked.sort()).toEqual(
      clientFeatures.map((feature) => `/client/${feature.slug}`).sort(),
    );
  });
});

describe("the chains the client pays on", () => {
  it("are read from chains.json", () => {
    expect(clientChains.map((chain) => chain.id)).toEqual([
      "base",
      "plasma",
      "solana",
      "polygon",
      "arbitrum",
      "optimism",
    ]);
    expect(clientPaysWith()).toBe(
      "USDC on Base, Solana, Polygon, Arbitrum and Optimism, and USDT0 on Plasma",
    );
    expect(clientTestnets()).toBe("Base Sepolia and Solana devnet");
  });
});
