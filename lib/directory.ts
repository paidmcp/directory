import "server-only";
import data from "../directory.json";
import { chains } from "./chains";
import { isLive, type Mcp } from "./format";

/**
 * The listings. Server only: client components get the fields they need as
 * props, so directory.json never lands in a browser bundle.
 */

/** Live listings first, then the PaidMCP examples, each in file order. */
export const mcps: Mcp[] = [...(data.mcps as Mcp[])].sort(
  (a, b) => Number(isLive(b)) - Number(isLive(a)),
);

export const liveMcps = mcps.filter(isLive);
export const exampleMcps = mcps.filter((mcp) => !isLive(mcp));

export function getMcp(id: string): Mcp | undefined {
  return mcps.find((mcp) => mcp.id === id);
}

const chainsOf = (listings: Mcp[]) =>
  chains.filter((chain) =>
    listings.some((mcp) => mcp.chains.includes(chain.id)),
  );

/** Chains that at least one listing accepts payment on, in chains.json order. */
export const listedChains = chainsOf(mcps);

/** The same, for live listings only: what the home page shows. */
export const liveChains = chainsOf(liveMcps);

const statsOf = (listings: Mcp[]) => ({
  servers: listings.length,
  tools: listings.reduce((total, mcp) => total + mcp.tools.length, 0),
  lowestPrice: Math.min(
    ...listings.flatMap((mcp) => mcp.tools.map((tool) => tool.priceUsdt)),
  ),
  chains: chainsOf(listings).length,
});

/** Totals over every listing, examples included. */
export const stats = statsOf(mcps);

/** Totals over the live listings: the numbers on the home page. */
export const liveStats = statsOf(liveMcps);

/** Other listings that share the most tags with this one. */
export function relatedMcps(mcp: Mcp, count = 3): Mcp[] {
  return mcps
    .filter((other) => other.id !== mcp.id)
    .map((other) => ({
      other,
      shared: other.tags.filter((tag) => mcp.tags.includes(tag)).length,
    }))
    .sort((a, b) => b.shared - a.shared)
    .slice(0, count)
    .map((entry) => entry.other);
}
