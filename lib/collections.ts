import "server-only";
import { chains as allChains, type Chain } from "./chains";
import { listedChains, mcps } from "./directory";
import {
  TITLE_ROOM,
  priceBounds,
  priceRange,
  type Mcp,
  type Tool,
} from "./format";
import { visible, type Health } from "./status";

/**
 * Collection pages: the listings that share a tag (/tag/<tag>) or accept
 * payment on a chain (/chain/<chain>). They are built from directory.json, so
 * a new listing shows up on its collections with no other change.
 */

export type Collection = {
  kind: "tag" | "chain";
  /** The path segment: a tag or a chain id. */
  slug: string;
  path: string;
  /** The short name used on links: "Security", "Base". */
  label: string;
  /** The page's <title> and share title. */
  metaTitle: string;
  /** The page headline and the Markdown H1. */
  title: string;
  /** The meta description and the Markdown summary. */
  summary: string;
  /** A sentence or two under the headline. */
  lead: string;
  mcps: Mcp[];
};

/** A tag needs this many listings before it gets a page of its own. */
export const MIN_TAG_LISTINGS = 3;

/** Tags that say nothing about what a server does: every listing is x402. */
const GENERIC_TAGS = new Set(["x402", "mcp", "pay-per-call"]);

/** Tags that are not plain words when written out. */
const TAG_LABELS: Record<string, string> = {
  ai: "AI",
  defi: "DeFi",
  kyb: "KYB",
  llm: "LLM",
  nft: "NFT",
  pdf: "PDF",
  rag: "RAG",
  saas: "SaaS",
  web3: "Web3",
};

/** "developer-tools" as "developer tools", "defi" as "DeFi". */
export function tagLabel(tag: string): string {
  return TAG_LABELS[tag] ?? tag.replaceAll("-", " ");
}

const capitalize = (text: string) => text[0].toUpperCase() + text.slice(1);

export const tagPath = (tag: string) => `/tag/${tag}`;
export const chainPath = (id: string) => `/chain/${id}`;

function counts(listings: Mcp[]) {
  const servers = listings.length;
  const tools = listings.flatMap((mcp) => mcp.tools);
  return {
    servers: `${servers} paid MCP ${servers === 1 ? "server" : "servers"}`,
    tools: `${tools.length} ${tools.length === 1 ? "tool" : "tools"}`,
    prices: priceRange(tools),
    verb: servers === 1 ? "is" : "are",
  };
}

/**
 * Search results cut a title at about 60 characters and a description at
 * about 160, so a long tag gives up the optional part instead of being cut.
 */
const SUMMARY_ROOM = 175;

const fit = (text: string, extra: string, room: number) =>
  (text + extra).length <= room ? text + extra : text;

function tagCollection(tag: string, listings: Mcp[]): Collection {
  const label = tagLabel(tag);
  const { servers, tools, prices, verb } = counts(listings);
  return {
    kind: "tag",
    slug: tag,
    path: tagPath(tag),
    label: capitalize(label),
    metaTitle: fit(
      `${capitalize(label)} MCP servers`,
      ", pay per call",
      TITLE_ROOM,
    ),
    title: `${capitalize(label)} MCP servers you pay per call`,
    summary: fit(
      `${servers} tagged ${label}, with ${tools} at ${prices} per call.`,
      " Compare prices and let your agent pay over x402, inside your spend caps.",
      SUMMARY_ROOM,
    ),
    lead: `${servers} in the directory ${verb} tagged ${label}. Together they offer ${tools}, priced at ${prices} per call. No signup and no API keys: your agent pays each call in stablecoins over x402.`,
    mcps: listings,
  };
}

function chainCollection(chain: Chain, listings: Mcp[]): Collection {
  const { servers, tools, prices, verb } = counts(listings);
  const money = `${chain.token} on ${chain.label}`;
  const client = chain.client
    ? `paidmcp-client pays on ${chain.label} from a wallet on your machine, inside your spend caps.`
    : `paidmcp-client does not pay on ${chain.label} yet, so these need a client that speaks x402 itself.`;
  return {
    kind: "chain",
    slug: chain.id,
    path: chainPath(chain.id),
    label: chain.label,
    metaTitle: `MCP servers you pay in ${money}`,
    title: `MCP servers you pay in ${money}`,
    summary: `${servers} that ${listings.length === 1 ? "accepts" : "accept"} ${money}, with ${tools} at ${prices} per call. Pay per call over x402, with no signup and no API keys.`,
    lead: `${servers} in the directory ${verb} paid in ${money}, with ${tools} at ${prices} per call. ${client}`,
    mcps: listings,
  };
}

const sameListings = (a: Mcp[], b: Mcp[]) =>
  a.length === b.length && a.every((mcp) => b.includes(mcp));

/**
 * One collection per tag with enough listings, largest first. Tags that only
 * name a chain are left to the chain pages, and a tag whose listings are
 * exactly those of a larger tag is skipped, so no two pages show the same set.
 */
export const tagCollections: Collection[] = (() => {
  const byTag = new Map<string, Mcp[]>();
  for (const mcp of mcps) {
    for (const tag of mcp.tags) {
      byTag.set(tag, [...(byTag.get(tag) ?? []), mcp]);
    }
  }
  const kept: Collection[] = [];
  const candidates = [...byTag]
    .filter(
      ([tag, listings]) =>
        listings.length >= MIN_TAG_LISTINGS &&
        !GENERIC_TAGS.has(tag) &&
        !allChains.some((chain) => chain.id === tag),
    )
    .sort((a, b) => b[1].length - a[1].length);
  for (const [tag, listings] of candidates) {
    if (kept.some((other) => sameListings(other.mcps, listings))) continue;
    kept.push(tagCollection(tag, listings));
  }
  return kept;
})();

/** One collection per chain that at least one listing accepts payment on. */
export const chainCollections: Collection[] = listedChains.map((chain) =>
  chainCollection(
    chain,
    mcps.filter((mcp) => mcp.chains.includes(chain.id)),
  ),
);

/** The collection with only the listings that are up. It may have none left. */
export function collectionNow(
  collection: Collection,
  health: Health,
): Collection {
  const { kind, slug, label } = collection;
  const listings = visible(collection.mcps, health);
  if (listings.length === collection.mcps.length) return collection;
  if (listings.length === 0) {
    const none = `No server listed under ${label} passes the daily check right now.`;
    return {
      ...collection,
      summary: none,
      lead: `${none} They come back here once they do.`,
      mcps: [],
    };
  }
  const chain = allChains.find((item) => item.id === slug);
  return kind === "chain" && chain
    ? chainCollection(chain, listings)
    : tagCollection(slug, listings);
}

/** These collections with only the listings that are up, without empty ones. */
export const collectionsNow = (
  list: Collection[],
  health: Health,
): Collection[] =>
  list
    .map((collection) => collectionNow(collection, health))
    .filter((collection) => collection.mcps.length > 0);

export const collections: Collection[] = [
  ...tagCollections,
  ...chainCollections,
];

export function getCollection(
  kind: Collection["kind"],
  slug: string,
): Collection | undefined {
  return collections.find(
    (collection) => collection.kind === kind && collection.slug === slug,
  );
}

/** "10 servers · 54 tools · $0.001 to $5.00 per call" */
export function collectionFacts(collection: Collection): string {
  if (collection.mcps.length === 0) return "No servers up right now";
  const { servers, tools, prices } = counts(collection.mcps);
  return [servers.replace("paid MCP ", ""), tools, `${prices} per call`].join(
    " · ",
  );
}

/** The collections a listing belongs to: its tags first, then its chains. */
export function collectionsFor(mcp: Mcp): Collection[] {
  return collections.filter((collection) => collection.mcps.includes(mcp));
}

export type PricedTool = Tool & { mcp: Mcp };

/** Each server's cheapest tool, lowest price first. */
export function cheapestTools(collection: Collection, count = 8): PricedTool[] {
  return collection.mcps
    .map((mcp) => ({
      ...[...mcp.tools].sort((a, b) => a.priceUsdt - b.priceUsdt)[0],
      mcp,
    }))
    .sort((a, b) => a.priceUsdt - b.priceUsdt)
    .slice(0, count);
}

/** The collection's lowest and highest price per call. */
export function collectionPrices(collection: Collection) {
  return priceBounds(collection.mcps.flatMap((mcp) => mcp.tools));
}
