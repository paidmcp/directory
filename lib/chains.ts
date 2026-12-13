import chainConfig from "../chains.json";
import type { Mcp } from "./format";

export type Chain = {
  id: string;
  label: string;
  token: string;
  /** paidmcp-client pays on this chain. */
  client: boolean;
  /** The testnet paidmcp-client uses for this chain in test mode, if any. */
  testnet?: string;
};

export const chains: Chain[] = chainConfig.chains;

/** The chains paidmcp-client pays on, in chains.json order. */
export const clientChains: Chain[] = chains.filter((chain) => chain.client);

export function joinLabels(labels: string[], last = "or"): string {
  if (labels.length <= 1) return labels.join("");
  return `${labels.slice(0, -1).join(", ")} ${last} ${labels[labels.length - 1]}`;
}

/**
 * How a listing can be paid, grouped by token, e.g.
 * "USDC on Base or Polygon · USDT0 on Plasma".
 */
export function paymentOptions(chainIds: string[] | undefined): string {
  const byToken = new Map<string, string[]>();
  for (const id of chainIds ?? []) {
    const chain = chains.find((c) => c.id === id);
    if (!chain) continue;
    byToken.set(chain.token, [
      ...(byToken.get(chain.token) ?? []),
      chain.label,
    ]);
  }
  return [...byToken]
    .map(([token, labels]) => `${token} on ${joinLabels(labels)}`)
    .join(" · ");
}

/**
 * What paidmcp-client pays with, in one phrase:
 * "USDC on Base, Solana, Polygon, Arbitrum and Optimism, and USDT0 on Plasma".
 */
export function clientPaysWith(): string {
  const byToken = new Map<string, string[]>();
  for (const chain of clientChains) {
    byToken.set(chain.token, [
      ...(byToken.get(chain.token) ?? []),
      chain.label,
    ]);
  }
  // The groups already contain "and", so they are joined with a comma.
  return [...byToken]
    .map(([token, labels]) => `${token} on ${joinLabels(labels, "and")}`)
    .join(", and ");
}

/** The testnets of test mode, e.g. "Base Sepolia and Solana devnet". */
export function clientTestnets(): string {
  return joinLabels(
    clientChains.flatMap((chain) => (chain.testnet ? [chain.testnet] : [])),
    "and",
  );
}

/**
 * The wallets a listing says it is paid to (its `payTo`), in the order of its
 * chains. Empty when the listing gives none.
 */
export function sellerWallets(
  mcp: Pick<Mcp, "chains" | "payTo">,
): { chain: Chain; address: string }[] {
  return mcp.chains.flatMap((id) => {
    const chain = chains.find((c) => c.id === id);
    const address = mcp.payTo?.[id];
    return chain && address ? [{ chain, address }] : [];
  });
}
