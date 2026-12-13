import { describe, expect, it } from "vitest";
import {
  base58Decode,
  isChecksumAddress,
  isEvmAddress,
  isSolanaAddress,
  keccak256,
  toChecksumAddress,
} from "./address.mjs";

const bytes = (text: string) => new TextEncoder().encode(text);

describe("keccak256", () => {
  it("matches known digests", () => {
    expect(keccak256(new Uint8Array())).toBe(
      "c5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470",
    );
    expect(keccak256(bytes("abc"))).toBe(
      "4e03657aea45a94fc7d47ba826c8d667c0d1e6e33a64a036ec44f58fa12d6c45",
    );
  });

  it("hashes input longer than one block", () => {
    // 136 bytes is the rate: the padding then needs a second block.
    expect(keccak256(bytes("a".repeat(136)))).toHaveLength(64);
    expect(keccak256(bytes("a".repeat(136)))).not.toBe(
      keccak256(bytes("a".repeat(135))),
    );
  });
});

describe("EVM addresses", () => {
  // The test vectors from EIP-55.
  const checksummed = [
    "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed",
    "0xfB6916095ca1df60bB79Ce92cE3Ea74c37c5d359",
    "0xdbF03B407c01E7cD3CBea99509d93f8DDDC8C6FB",
    "0xD1220A0cf47c7B9Be7A2E6BA89F429762e7b9aDb",
  ];

  it("computes the EIP-55 checksum", () => {
    for (const address of checksummed) {
      expect(toChecksumAddress(address.toLowerCase())).toBe(address);
      expect(toChecksumAddress(address.toUpperCase().replace("0X", "0x"))).toBe(
        address,
      );
      expect(isChecksumAddress(address)).toBe(true);
    }
  });

  it("rejects a wrong or missing checksum", () => {
    expect(isChecksumAddress(checksummed[0].toLowerCase())).toBe(false);
    expect(isChecksumAddress(checksummed[0].replace("a", "A"))).toBe(false);
    expect(isEvmAddress(checksummed[0].toLowerCase())).toBe(true);
    expect(isEvmAddress("0x1234")).toBe(false);
    expect(isEvmAddress(42)).toBe(false);
    expect(() => toChecksumAddress("nope")).toThrow();
  });
});

describe("Solana addresses", () => {
  it("accepts base58 32-byte public keys", () => {
    expect(
      isSolanaAddress("EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"),
    ).toBe(true);
    expect(isSolanaAddress("11111111111111111111111111111111")).toBe(true);
    expect(base58Decode("11111111111111111111111111111111")).toEqual(
      new Uint8Array(32),
    );
  });

  it("rejects other strings", () => {
    // 30 and 33 bytes.
    expect(isSolanaAddress("EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTD")).toBe(
      false,
    );
    expect(
      isSolanaAddress("EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1vv"),
    ).toBe(false);
    // 0, O, I and l are not in the base58 alphabet.
    expect(
      isSolanaAddress("0PjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"),
    ).toBe(false);
    expect(isSolanaAddress("0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed")).toBe(
      false,
    );
    expect(isSolanaAddress("")).toBe(false);
  });
});
