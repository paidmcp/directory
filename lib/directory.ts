import "server-only";
import data from "../directory.json";
import { chains } from "./chains";
import { isLive, type Mcp } from "./format";
import { visible, type Health } from "./status";

/**
 * The listings. Server only: client components get the fields they need as
 * props, so directory.json never lands in a browser bundle.
 */

/**
 * Live listings first, newest first by `addedAt` (on the same day, the one
 * added later to directory.json comes first), then the PaidMCP examples in
 * file order.
 */
export const mcps: Mcp[] = (data.mcps as Mcp[])
  .map((mcp, index) => ({ mcp, index }))
  .sort((a, b) => {
    const live = Number(isLive(b.mcp)) - Number(isLive(a.mcp));
    if (live !== 0) return live;
    if (!isLive(a.mcp)) return a.index - b.index;
    return b.mcp.addedAt.localeCompare(a.mcp.addedAt) || b.index - a.index;
  })
  .map(({ mcp }) => mcp);

export const liveMcps = mcps.filter(isLive);
export const exampleMcps = mcps.filter((mcp) => !isLive(mcp));

export function getMcp(id: string): Mcp | undefined {
  return mcps.find((mcp) => mcp.id === id);
}

/** Chains that at least one of the listings accepts payment on. */
export const chainsOf = (listings: Mcp[]) =>
  chains.filter((chain) =>
    listings.some((mcp) => mcp.chains.includes(chain.id)),
  );

/** Chains that at least one listing accepts payment on, in chains.json order. */
export const listedChains = chainsOf(mcps);

/** Totals over some listings, such as the visible ones on the home page. */
export const statsOf = (listings: Mcp[]) => ({
  servers: listings.length,
  tools: listings.reduce((total, mcp) => total + mcp.tools.length, 0),
  lowestPrice: Math.min(
    ...listings.flatMap((mcp) => mcp.tools.map((tool) => tool.priceUsdt)),
  ),
  chains: chainsOf(listings).length,
});

/** Other listings that are up and share the most tags with this one. */
export function relatedMcps(mcp: Mcp, health: Health, count = 3): Mcp[] {
  return visible(mcps, health)
    .filter((other) => other.id !== mcp.id)
    .map((other) => ({
      other,
      shared: other.tags.filter((tag) => mcp.tags.includes(tag)).length,
    }))
    .sort((a, b) => b.shared - a.shared)
    .slice(0, count)
    .map((entry) => entry.other);
}
