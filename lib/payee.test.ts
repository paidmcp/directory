import { describe, expect, it } from "vitest";
import chainConfig from "../chains.json";
import {
  CHAIN_BY_NETWORK,
  chainOfNetwork,
  livePayTo,
  networkKind,
  payeeCheck,
  sharedWallets,
} from "./payee.mjs";

const evm = "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed";
const other = "0xfB6916095ca1df60bB79Ce92cE3Ea74c37c5d359";
const sol = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";

const challenge = (...accepts: Record<string, unknown>[]) => ({
  x402Version: 2,
  accepts,
});

describe("networkKind", () => {
  it("tells EVM and Solana networks apart in CAIP-2 and x402 v1 form", () => {
    expect(networkKind("eip155:8453")).toBe("evm");
    expect(networkKind("eip155:84532")).toBe("evm");
    expect(networkKind("base")).toBe("evm");
    expect(networkKind("polygon")).toBe("evm");
    expect(networkKind("solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp")).toBe(
      "solana",
    );
    expect(networkKind("solana")).toBe("solana");
  });

  it("returns null for networks it can't sign for", () => {
    expect(networkKind("bitcoin")).toBeNull();
    expect(networkKind(undefined)).toBeNull();
  });
});

describe("chainOfNetwork", () => {
  it("knows a mainnet network for every chain in chains.json", () => {
    const mapped = new Set(Object.values(CHAIN_BY_NETWORK));
    for (const chain of chainConfig.chains) {
      expect(mapped.has(chain.id)).toBe(true);
    }
  });

  it("maps CAIP-2 networks and x402 v1 names, not testnets", () => {
    expect(chainOfNetwork("eip155:8453")).toBe("base");
    expect(chainOfNetwork("solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp")).toBe(
      "solana",
    );
    expect(chainOfNetwork("base")).toBe("base");
    expect(chainOfNetwork("polygon")).toBe("polygon");
    expect(chainOfNetwork("base-sepolia")).toBeNull();
    expect(chainOfNetwork("eip155:84532")).toBeNull();
    expect(chainOfNetwork(undefined)).toBeNull();
  });
});

describe("livePayTo", () => {
  it("collects one checksummed wallet per chain", () => {
    expect(
      livePayTo(
        challenge(
          { network: "eip155:8453", payTo: evm.toLowerCase() },
          { network: "base", payTo: evm },
          { network: "solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp", payTo: sol },
          { network: "eip155:84532", payTo: other },
          { network: "eip155:137" },
        ),
      ),
    ).toEqual({ base: [evm], solana: [sol] });
  });

  it("keeps every wallet when a chain's options differ", () => {
    expect(
      livePayTo(
        challenge(
          { network: "eip155:8453", payTo: evm },
          { network: "eip155:8453", payTo: other },
        ),
      ),
    ).toEqual({ base: [evm, other] });
  });
});

describe("payeeCheck", () => {
  it("passes when the listed wallet matches, in any letter case", () => {
    expect(
      payeeCheck(
        { chains: ["base"], payTo: { base: evm } },
        { base: [evm.toLowerCase()] },
      ),
    ).toEqual({
      ok: true,
      notes: ["payTo matches the live wallet on base"],
    });
  });

  it("fails when the live wallet differs from the listed one", () => {
    const result = payeeCheck(
      { chains: ["base", "solana"], payTo: { base: evm, solana: sol } },
      { base: [other], solana: [sol] },
    );
    expect(result.ok).toBe(false);
    expect(result.notes).toContain(
      `live wallet on base ${other} differs from listed payTo ${evm}`,
    );
  });

  it("fails when one of several live wallets differs", () => {
    expect(
      payeeCheck(
        { chains: ["base"], payTo: { base: evm } },
        { base: [evm, other] },
      ).ok,
    ).toBe(false);
  });

  it("compares Solana addresses exactly", () => {
    expect(
      payeeCheck(
        { chains: ["solana"], payTo: { solana: sol } },
        { solana: [sol.toLowerCase()] },
      ).ok,
    ).toBe(false);
  });

  it("prints the live wallets when the listing has no payTo", () => {
    expect(
      payeeCheck(
        { chains: ["base", "solana"] },
        { base: [evm], solana: [sol], polygon: [other] },
      ),
    ).toEqual({
      ok: true,
      notes: [
        `live payTo base ${evm}, solana ${sol}: add "payTo" to the listing`,
      ],
    });
  });

  it("notes a listed chain the payment request does not offer", () => {
    const result = payeeCheck(
      { chains: ["base", "solana"], payTo: { solana: sol } },
      { base: [evm] },
    );
    expect(result.ok).toBe(true);
    expect(result.notes[0]).toContain("listed payTo on solana not checked");
  });
});

describe("sharedWallets", () => {
  it("lists wallets used by more than one listing", () => {
    expect(
      sharedWallets([
        { id: "a", payTo: { base: evm } },
        { id: "b", live: { base: [evm.toLowerCase()], solana: [sol] } },
        { id: "c", payTo: { polygon: evm }, live: { polygon: [evm] } },
        { id: "d", payTo: { solana: sol } },
        { id: "e", payTo: { base: other }, live: { base: [other] } },
      ]),
    ).toEqual([
      { wallet: evm, chains: ["base", "polygon"], ids: ["a", "b", "c"] },
      { wallet: sol, chains: ["solana"], ids: ["b", "d"] },
    ]);
  });
});
