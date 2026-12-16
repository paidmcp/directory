export declare const CHAIN_BY_NETWORK: Record<string, string>;

export declare function chainOfNetwork(network: unknown): string | null;

export declare function networkKind(network: unknown): "evm" | "solana" | null;

export declare function sameWallet(
  chain: string,
  a: string,
  b: string,
): boolean;

export declare function livePayTo(challenge: unknown): Record<string, string[]>;

export declare function payeeCheck(
  mcp: { chains: string[]; payTo?: Record<string, string> },
  live: Record<string, string[]>,
): { ok: boolean; notes: string[] };

export declare function sharedWallets(
  listings: {
    id: string;
    payTo?: Record<string, string>;
    live?: Record<string, string[]>;
  }[],
): { wallet: string; chains: string[]; ids: string[] }[];
