// Who a payment request pays: the wallet (`payTo`) in each option of an x402
// challenge, by chain, compared with the `payTo` a listing gives. Used by
// scripts/check-endpoints.mjs and scripts/backfill-payto.mjs. Plain
// JavaScript so the scripts import it without a build step; the types are in
// payee.d.mts.

import { isEvmAddress, toChecksumAddress } from "./address.mjs";
import { isSolanaChain } from "./listing-rules.mjs";

/**
 * CAIP-2 networks (x402 v2) of the mainnets in chains.json. Testnets are left
 * out: a server in test mode offers them, and they are not listing chains.
 */
export const CHAIN_BY_NETWORK = {
  "eip155:8453": "base",
  "eip155:9745": "plasma",
  "eip155:137": "polygon",
  "eip155:42161": "arbitrum",
  "eip155:10": "optimism",
  "eip155:43114": "avalanche",
  "solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp": "solana",
};

// x402 v1 names a network by a plain name ("base", "solana"), which for these
// mainnets is the chain id itself. "base-sepolia" and other testnets are not.
const V1_NETWORKS = new Set(Object.values(CHAIN_BY_NETWORK));

/** The chains.json id of an x402 network (CAIP-2 or v1 name), or null. */
export function chainOfNetwork(network) {
  const name = String(network);
  return CHAIN_BY_NETWORK[name] ?? (V1_NETWORKS.has(name) ? name : null);
}

/**
 * Which kind of signed payment an x402 network takes: "evm" (an EIP-3009
 * authorization), "solana" (a transaction), or null for anything else. Any
 * CAIP-2 `eip155:` or `solana:` network counts, testnets included, as do the
 * x402 v1 names of the mainnets in chains.json ("base", "solana", ...).
 */
export function networkKind(network) {
  const name = String(network);
  if (name.startsWith("eip155:")) return "evm";
  if (name.startsWith("solana:")) return "solana";
  const chain = chainOfNetwork(name);
  if (!chain) return null;
  return isSolanaChain(chain) ? "solana" : "evm";
}

/** Whether two addresses on a chain are the same wallet. */
export function sameWallet(chain, a, b) {
  return isSolanaChain(chain)
    ? a === b
    : String(a).toLowerCase() === String(b).toLowerCase();
}

/** An address as a listing writes it: EVM addresses EIP-55 checksummed. */
function normalize(chain, address) {
  return !isSolanaChain(chain) && isEvmAddress(address)
    ? toChecksumAddress(address)
    : address;
}

/**
 * The wallets a challenge asks to be paid to, by chain id:
 * `{ base: ["0xAbC..."] }`. A chain has more than one entry only when its
 * options name different wallets. Options on networks that are not listing
 * chains, or without a string `payTo`, are left out.
 *
 * @returns {Record<string, string[]>}
 */
export function livePayTo(challenge) {
  const byChain = {};
  for (const option of challenge?.accepts ?? []) {
    const chain = chainOfNetwork(option?.network);
    const address = option?.payTo;
    if (!chain || typeof address !== "string" || address.trim() === "") {
      continue;
    }
    const wallet = normalize(chain, address.trim());
    const known = (byChain[chain] ??= []);
    if (!known.some((other) => sameWallet(chain, other, wallet))) {
      known.push(wallet);
    }
  }
  return byChain;
}

/**
 * Compares the wallets a server asks to be paid to with its listing's
 * `payTo`. A listed chain whose live wallet differs fails the listing; a
 * listing chain without `payTo` gets an information note with the live
 * wallet, so it can be added.
 *
 * @param {{ chains: string[], payTo?: Record<string, string> }} mcp
 * @param {Record<string, string[]>} live from livePayTo
 * @returns {{ ok: boolean, notes: string[] }}
 */
export function payeeCheck(mcp, live) {
  const listed = mcp.payTo ?? {};
  const notes = [];
  let ok = true;
  const matched = [];
  for (const [chain, address] of Object.entries(listed)) {
    const wallets = live[chain];
    if (!wallets) {
      notes.push(
        `listed payTo on ${chain} not checked: the payment request does not offer ${chain}`,
      );
      continue;
    }
    const others = wallets.filter(
      (wallet) => !sameWallet(chain, wallet, address),
    );
    if (others.length > 0) {
      ok = false;
      notes.push(
        `live wallet on ${chain} ${others.join(" and ")} differs from listed payTo ${address}`,
      );
    } else {
      matched.push(chain);
    }
  }
  if (matched.length > 0) {
    notes.push(`payTo matches the live wallet on ${matched.join(", ")}`);
  }
  const unlisted = mcp.chains.filter(
    (chain) => live[chain] && !(chain in listed),
  );
  if (unlisted.length > 0) {
    const wallets = unlisted
      .map((chain) => `${chain} ${live[chain].join(" and ")}`)
      .join(", ");
    notes.push(`live payTo ${wallets}: add "payTo" to the listing`);
  }
  return { ok, notes };
}

/**
 * Wallets that more than one listing is paid to, from each listing's `payTo`
 * and live wallets. Information only: one operator may run several listings.
 *
 * @param {{ id: string, payTo?: Record<string, string>, live?: Record<string, string[]> }[]} listings
 * @returns {{ wallet: string, chains: string[], ids: string[] }[]}
 */
export function sharedWallets(listings) {
  const byWallet = new Map();
  for (const listing of listings) {
    const pairs = [
      ...Object.entries(listing.payTo ?? {}),
      ...Object.entries(listing.live ?? {}).flatMap(([chain, wallets]) =>
        wallets.map((wallet) => [chain, wallet]),
      ),
    ];
    for (const [chain, wallet] of pairs) {
      const key = isSolanaChain(chain)
        ? `solana:${wallet}`
        : `evm:${String(wallet).toLowerCase()}`;
      const entry = byWallet.get(key) ?? {
        wallet: normalize(chain, wallet),
        chains: [],
        ids: [],
      };
      if (!entry.chains.includes(chain)) entry.chains.push(chain);
      if (!entry.ids.includes(listing.id)) entry.ids.push(listing.id);
      byWallet.set(key, entry);
    }
  }
  return [...byWallet.values()].filter((entry) => entry.ids.length > 1);
}
