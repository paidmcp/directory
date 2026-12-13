export declare const LIMITS: {
  idMaxLength: number;
  nameMaxLength: number;
  taglineMaxLength: number;
  descriptionMaxLength: number;
  maxTags: number;
  tagMaxLength: number;
  maxChains: number;
  maxTools: number;
  toolNameMaxLength: number;
  toolDescriptionMaxLength: number;
  maxPriceUsdt: number;
};

export declare const LISTING_TYPES: string[];

export declare function isSlug(value: unknown): boolean;

export declare function slugify(value: string): string;

export declare function isSolanaChain(chainId: string): boolean;

export declare function endpointKey(endpoint: string): string;

export declare function validateListing(
  mcp: unknown,
  chainIds: Iterable<string>,
  options?: { prefix?: string; today?: string },
): string[];
