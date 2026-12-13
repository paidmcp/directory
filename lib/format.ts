/**
 * Listing types and pure helpers. Nothing here loads directory.json, so client
 * components can import it without pulling the data into their bundle.
 */

export type Tool = { name: string; description: string; priceUsdt: number };

export type Mcp = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  author: string;
  github: string;
  endpoint: string;
  listingType: "live" | "example";
  trialSupported?: boolean;
  chains: string[];
  /**
   * The wallet the server is paid to on each chain, keyed by chain id. Only
   * chains in `chains`. EVM addresses are EIP-55 checksummed.
   */
  payTo?: Record<string, string>;
  tools: Tool[];
  tags: string[];
  addedAt: string;
};

const wholeDollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

/** A price per call: $0.003 below a dollar, $5.00 from a dollar up. */
export function money(pricePerCall: number): string {
  return pricePerCall < 1
    ? `$${pricePerCall.toFixed(3)}`
    : wholeDollars.format(pricePerCall);
}

/** An amount of money such as a cap or a total: $0.25, $10.00, $3,000.00. */
export function usd(amount: number): string {
  return wholeDollars.format(amount);
}

export function priceBounds(tools: Tool[]): { low: number; high: number } {
  const prices = tools.map((tool) => tool.priceUsdt);
  return { low: Math.min(...prices), high: Math.max(...prices) };
}

export function priceRange(tools: Tool[]): string {
  const { low, high } = priceBounds(tools);
  return low === high ? money(low) : `${money(low)} to ${money(high)}`;
}

/**
 * Search results cut a title at about 60 characters, and the layout adds
 * " | PaidMCP" (10). A page title has this much room.
 */
export const TITLE_ROOM = 50;

/**
 * A listing's page title: its name, what it is and its prices, giving up the
 * optional parts from the end until the whole fits in a search result.
 */
export function listingTitle(mcp: Pick<Mcp, "name" | "tools">): string {
  const kind = `${mcp.name}: paid MCP server`;
  const candidates = [
    `${kind}, ${priceRange(mcp.tools)} per call`,
    `${kind}, from ${money(priceBounds(mcp.tools).low)}`,
    kind,
  ];
  return (
    candidates.find((title) => title.length <= TITLE_ROOM) ??
    // A name this long fills the title on its own.
    mcp.name
  );
}

/** "1 tool", "12 tools". */
export function toolCount(tools: Tool[]): string {
  return `${tools.length} ${tools.length === 1 ? "tool" : "tools"}`;
}

export function isLive(mcp: Pick<Mcp, "listingType">): boolean {
  return mcp.listingType === "live";
}

export function mcpPath(id: string): string {
  return `/mcp/${id}`;
}

type Endpoint = Pick<Mcp, "id" | "endpoint">;

/** The key used for this server in an MCP client config. */
function serverKey(mcp: Endpoint): string {
  try {
    return new URL(mcp.endpoint).hostname.split(".")[0] || mcp.id;
  } catch {
    return mcp.id;
  }
}

function clientConfig(name: string, server: Record<string, unknown>): string {
  return JSON.stringify({ mcpServers: { [name]: server } }, null, 2);
}

/** Config that connects through paidmcp-client, with spend caps. */
export function managedConfig(mcp: Endpoint): string {
  return clientConfig(serverKey(mcp), {
    command: "npx",
    args: ["paidmcp-client", "run", mcp.endpoint],
  });
}

/** Config for directory mode: one entry that reaches every listed server. */
export function directoryConfig(): string {
  return clientConfig("paidmcp", {
    command: "npx",
    args: ["paidmcp-client", "directory"],
  });
}

/** Config for clients that speak x402 themselves. */
export function nativeConfig(mcp: Endpoint): string {
  return clientConfig(`${serverKey(mcp)}-native`, {
    url: `${mcp.endpoint}/mcp`,
  });
}

export function connectCommand(mcp: Pick<Mcp, "endpoint">): string {
  return `npx paidmcp-client connect ${mcp.endpoint}`;
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
