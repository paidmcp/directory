import { paymentOptions } from "./chains";
import { isLive, managedConfig, money, priceRange, type Mcp } from "./format";

/**
 * What a listing card shows. Built on the server (or from the listing
 * builder's draft), so the browser gets ready-made strings and not the whole
 * listing record.
 */
export type CardData = {
  id: string;
  name: string;
  author: string;
  tagline: string;
  live: boolean;
  chains: string[];
  tags: string[];
  tools: { name: string; price: string }[];
  /** "+9 more, $0.001 to $0.010 per call" */
  pricing: string;
  /** "USDC on Base · free testnet trial" */
  pay: string;
  config: string;
  /** Lower-cased text the directory search matches against. */
  searchText: string;
};

const SHOWN_TOOLS = 3;

export function toCard(mcp: Mcp): CardData {
  const extra = mcp.tools.length - SHOWN_TOOLS;
  return {
    id: mcp.id,
    name: mcp.name,
    author: mcp.author,
    tagline: mcp.tagline,
    live: isLive(mcp),
    chains: mcp.chains,
    tags: mcp.tags,
    tools: mcp.tools.slice(0, SHOWN_TOOLS).map((tool) => ({
      name: tool.name,
      price: money(tool.priceUsdt),
    })),
    pricing: `${extra > 0 ? `+${extra} more, ` : ""}${priceRange(mcp.tools)} per call`,
    pay: [
      paymentOptions(mcp.chains) || "Pick at least one chain",
      ...(mcp.trialSupported ? ["free testnet trial"] : []),
    ].join(" · "),
    config: managedConfig(mcp),
    searchText: [
      mcp.name,
      mcp.tagline,
      mcp.description,
      mcp.author,
      ...mcp.tags,
      ...mcp.tools.map((tool) => tool.name),
    ]
      .join(" ")
      .toLowerCase(),
  };
}
