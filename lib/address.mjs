// Wallet address checks for a listing's `payTo`: EIP-55 checksummed EVM
// addresses and base58 Solana public keys. Plain JavaScript with no
// dependencies, so the CI scripts and the listing builder on /submit (in the
// browser) share it. The types are in address.d.mts.

// ---------- Keccak-256 (the pre-standard SHA-3 that Ethereum uses) ----------

const MASK = (1n << 64n) - 1n;
const ROTATIONS = [
  0, 1, 62, 28, 27, 36, 44, 6, 55, 20, 3, 10, 43, 25, 39, 41, 45, 15, 21, 8, 18,
  2, 61, 56, 14,
];
const ROUND_CONSTANTS = (() => {
  // The iota constants, from the degree-8 LFSR in the Keccak reference.
  const constants = [];
  let r = 1;
  for (let round = 0; round < 24; round += 1) {
    let c = 0n;
    for (let j = 0; j < 7; j += 1) {
      if (r & 1) c |= 1n << BigInt((1 << j) - 1);
      r = r & 0x80 ? (r << 1) ^ 0x171 : r << 1;
    }
    constants.push(c);
  }
  return constants;
})();

const rotl = (x, n) =>
  n === 0 ? x : ((x << BigInt(n)) | (x >> BigInt(64 - n))) & MASK;

function keccakF(state) {
  for (let round = 0; round < 24; round += 1) {
    const c = [];
    for (let x = 0; x < 5; x += 1) {
      c[x] =
        state[x] ^ state[x + 5] ^ state[x + 10] ^ state[x + 15] ^ state[x + 20];
    }
    for (let x = 0; x < 5; x += 1) {
      const d = c[(x + 4) % 5] ^ rotl(c[(x + 1) % 5], 1);
      for (let y = 0; y < 25; y += 5) state[x + y] ^= d;
    }
    const b = new Array(25);
    for (let x = 0; x < 5; x += 1) {
      for (let y = 0; y < 5; y += 1) {
        b[y + 5 * ((2 * x + 3 * y) % 5)] = rotl(
          state[x + 5 * y],
          ROTATIONS[x + 5 * y],
        );
      }
    }
    for (let x = 0; x < 5; x += 1) {
      for (let y = 0; y < 25; y += 5) {
        state[x + y] =
          b[x + y] ^ (~b[((x + 1) % 5) + y] & MASK & b[((x + 2) % 5) + y]);
      }
    }
    state[0] ^= ROUND_CONSTANTS[round];
  }
}

/** Keccak-256 of a byte array, as 64 lowercase hex characters. */
export function keccak256(bytes) {
  const rate = 136;
  const padded = new Uint8Array(Math.ceil((bytes.length + 1) / rate) * rate);
  padded.set(bytes);
  padded[bytes.length] ^= 0x01;
  padded[padded.length - 1] ^= 0x80;
  const state = new Array(25).fill(0n);
  for (let offset = 0; offset < padded.length; offset += rate) {
    for (let lane = 0; lane < rate / 8; lane += 1) {
      let value = 0n;
      for (let i = 7; i >= 0; i -= 1) {
        value = (value << 8n) | BigInt(padded[offset + lane * 8 + i]);
      }
      state[lane] ^= value;
    }
    keccakF(state);
  }
  let hex = "";
  for (let lane = 0; lane < 4; lane += 1) {
    for (let i = 0; i < 8; i += 1) {
      hex += Number((state[lane] >> BigInt(8 * i)) & 0xffn)
        .toString(16)
        .padStart(2, "0");
    }
  }
  return hex;
}

// ---------- EVM ----------

const EVM_ADDRESS = /^0x[0-9a-fA-F]{40}$/;

/** Whether a value is a 0x-prefixed, 20-byte hex address, in any letter case. */
export function isEvmAddress(value) {
  return typeof value === "string" && EVM_ADDRESS.test(value);
}

/** The EIP-55 checksummed form of an EVM address. */
export function toChecksumAddress(address) {
  if (!isEvmAddress(address)) {
    throw new Error(`not an EVM address: ${address}`);
  }
  const lower = address.slice(2).toLowerCase();
  const hash = keccak256(new TextEncoder().encode(lower));
  let out = "0x";
  for (let i = 0; i < lower.length; i += 1) {
    out += parseInt(hash[i], 16) >= 8 ? lower[i].toUpperCase() : lower[i];
  }
  return out;
}

/** Whether a value is an EVM address written with its EIP-55 checksum. */
export function isChecksumAddress(value) {
  return isEvmAddress(value) && toChecksumAddress(value) === value;
}

// ---------- Solana ----------

const BASE58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

/** Decodes base58 (Bitcoin alphabet) to bytes, or null if it is not base58. */
export function base58Decode(value) {
  if (typeof value !== "string" || value.length === 0) return null;
  let number = 0n;
  for (const char of value) {
    const digit = BASE58.indexOf(char);
    if (digit < 0) return null;
    number = number * 58n + BigInt(digit);
  }
  const bytes = [];
  while (number > 0n) {
    bytes.unshift(Number(number & 0xffn));
    number >>= 8n;
  }
  for (const char of value) {
    if (char !== "1") break;
    bytes.unshift(0);
  }
  return Uint8Array.from(bytes);
}

/** Whether a value is a Solana address: base58 of a 32-byte public key. */
export function isSolanaAddress(value) {
  return base58Decode(value)?.length === 32;
}
