export declare function keccak256(bytes: Uint8Array): string;

export declare function isEvmAddress(value: unknown): value is string;

export declare function toChecksumAddress(address: string): string;

export declare function isChecksumAddress(value: unknown): value is string;

export declare function base58Decode(value: unknown): Uint8Array | null;

export declare function isSolanaAddress(value: unknown): value is string;
