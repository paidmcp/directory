import { describe, expect, it } from "vitest";
import { listingBadge, monoWidth, styledBadge } from "./badge";
import glyphs from "./badge-glyphs.json";
import {
  BADGE_SIZES,
  BADGE_THEMES,
  badgeHtml,
  badgeMarkdown,
  badgePath,
  badgeStyleFrom,
} from "./badge-style";
import { mcps } from "./directory";
import { money, priceBounds } from "./format";

const tool = (priceUsdt: number) => ({
  name: "t",
  description: "d",
  priceUsdt,
});
const ranged = { tools: [tool(0.05), tool(0.001)] };
const flat = { tools: [tool(0.01)] };
const widthOf = (svg: string) => Number(/width="(\d+)"/.exec(svg)?.[1]);

describe("badge sizes and themes", () => {
  it("keeps the README badge at the plain address", () => {
    const style = badgeStyleFrom(new URLSearchParams());
    expect(style).toEqual({ size: "compact", theme: "dark" });
    expect(styledBadge(ranged, style)).toBe(listingBadge(ranged));
  });

  it("ignores a size or theme it does not know", () => {
    expect(badgeStyleFrom(new URLSearchParams("theme=pink&size=huge"))).toEqual(
      { size: "compact", theme: "dark" },
    );
    expect(
      badgeStyleFrom(new URLSearchParams("theme=outline-dark&size=card")),
    ).toEqual({ size: "card", theme: "outline-dark" });
  });

  it("draws every size in every theme at its height", () => {
    const heights = { compact: 20, standard: 40, card: 60 };
    for (const size of BADGE_SIZES) {
      for (const theme of BADGE_THEMES) {
        const svg = styledBadge(ranged, { size, theme });
        expect(svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
        expect(svg).toContain(`height="${heights[size]}"`);
        expect(svg).toContain("from $0.001 per call</title>");
        expect(svg).not.toContain("undefined");
      }
    }
  });

  it("fits a 320px phone for every listing", () => {
    for (const mcp of mcps) {
      for (const size of BADGE_SIZES) {
        const svg = styledBadge(mcp, { size, theme: "light" });
        expect(widthOf(svg), `${mcp.id} ${size}`).toBeLessThanOrEqual(288);
      }
    }
  });

  it("has an outline for every character of every listing's price", () => {
    for (const mcp of mcps) {
      for (const char of money(priceBounds(mcp.tools).low)) {
        expect(glyphs.mono.glyphs, `${mcp.id} "${char}"`).toHaveProperty([
          char,
        ]);
      }
    }
  });

  it("leaves out 'from' when every tool costs the same", () => {
    const wide = widthOf(
      styledBadge(ranged, { size: "standard", theme: "dark" }),
    );
    const narrow = widthOf(
      styledBadge(flat, { size: "standard", theme: "dark" }),
    );
    expect(wide - narrow).toBe(Math.round(monoWidth("from ", 12.5)));
  });

  it("switches colours inside the image only for the auto theme", () => {
    const auto = styledBadge(ranged, { size: "card", theme: "auto" });
    expect(auto).toContain("@media (prefers-color-scheme:dark)");
    expect(auto).toContain('class="f-bg s-border"');
    const light = styledBadge(ranged, { size: "card", theme: "light" });
    expect(light).not.toContain("<style>");
    expect(light).not.toContain("class=");
  });

  it("draws outlines with see-through lines and no background", () => {
    const svg = styledBadge(ranged, { size: "standard", theme: "outline" });
    expect(svg).toContain('fill="none" stroke="#0B0C0A" stroke-opacity="0.35"');
  });
});

describe("the code a maintainer copies", () => {
  it("names the size and theme only when they are not the defaults", () => {
    expect(badgePath("a")).toBe("/badge/a.svg");
    expect(badgePath("a", { size: "compact", theme: "dark" })).toBe(
      "/badge/a.svg",
    );
    expect(badgePath("a", { size: "card", theme: "auto" })).toBe(
      "/badge/a.svg?theme=auto&size=card",
    );
  });

  it("links the badge to the listing, in Markdown and in HTML", () => {
    expect(badgeMarkdown("a", { size: "standard", theme: "light" })).toBe(
      "[![Listed on PaidMCP](https://paidmcp.dev/badge/a.svg?theme=light&size=standard)](https://paidmcp.dev/mcp/a)",
    );
    const html = badgeHtml("a", { size: "standard", theme: "light" });
    expect(html).toContain('<a href="https://paidmcp.dev/mcp/a">');
    expect(html).toContain(
      'src="https://paidmcp.dev/badge/a.svg?theme=light&size=standard"',
    );
    expect(html).toContain('style="max-width:100%;height:auto"');
  });
});
