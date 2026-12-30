import { describe, expect, it } from "vitest";
import { buildGuide } from "./content/build";
import { changelogPage } from "./content/changelog";
import { collectionIndex } from "./content/collections";
import { compareGuide } from "./content/compare";
import { connectGuide } from "./content/connect";
import { pricingGuide } from "./content/pricing";
import { setupHub } from "./content/setup";
import { statelessGuide } from "./content/stateless";
import { statusPage } from "./content/status";
import { submitGuide } from "./content/submit";
import { mcps } from "./directory";
import { TITLE_ROOM, listingTitle } from "./format";
import { SITE_NAME } from "./site";

/** What a search result shows before it cuts the text. */
const TITLE_LIMIT = 60;
const DESCRIPTION_LIMIT = 165;

const shown = (title: string) => `${title} | ${SITE_NAME}`;
const tool = (priceUsdt: number) => ({
  name: "t",
  description: "d",
  priceUsdt,
});

describe("page titles and descriptions", () => {
  const pages = [
    connectGuide,
    buildGuide,
    pricingGuide,
    statelessGuide,
    compareGuide,
    submitGuide,
    setupHub,
    changelogPage,
    statusPage,
    ...Object.values(collectionIndex),
  ];

  it("fit a search result on every guide and index page", () => {
    for (const page of pages) {
      expect(shown(page.metaTitle).length, page.metaTitle).toBeLessThanOrEqual(
        TITLE_LIMIT,
      );
      expect(page.summary.length, page.metaTitle).toBeLessThanOrEqual(
        DESCRIPTION_LIMIT,
      );
    }
  });

  it("are all different", () => {
    const titles = pages.map((page) => page.metaTitle);
    expect(new Set(titles).size).toBe(titles.length);
  });
});

describe("listingTitle", () => {
  it("keeps the price range when it fits", () => {
    expect(
      listingTitle({ name: "Echo", tools: [tool(0.001), tool(0.02)] }),
    ).toBe("Echo: paid MCP server, $0.001 to $0.020 per call");
  });

  it("gives up the range, then the price, then the kind, as the name grows", () => {
    const tools = [tool(0.001), tool(0.02)];
    expect(listingTitle({ name: "47620 Blockchain Data", tools })).toBe(
      "47620 Blockchain Data: paid MCP server",
    );
    expect(listingTitle({ name: "Bug Bounty Intel", tools })).toBe(
      "Bug Bounty Intel: paid MCP server, from $0.001",
    );
    expect(
      listingTitle({ name: "x402 Web3 & Financial Security Gateway", tools }),
    ).toBe("x402 Web3 & Financial Security Gateway");
  });

  it("fits a search result for every listing whose name does", () => {
    for (const mcp of mcps) {
      if (mcp.name.length > TITLE_ROOM) continue;
      expect(shown(listingTitle(mcp)).length, mcp.id).toBeLessThanOrEqual(
        TITLE_LIMIT,
      );
    }
  });
});
