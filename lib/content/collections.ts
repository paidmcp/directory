/** The fixed copy on tag and chain pages. The rest comes from the listings. */
export const collectionCopy = {
  connect: "Connect any of them with spend caps",
  cheapest: {
    heading: "Lowest prices here",
    note: "Each server's cheapest tool. The amount in the server's 402 response is what is actually charged.",
  },
  more: "Keep browsing",
  byTopic: "By topic",
  byChain: "By chain",
  browse: {
    heading: "Browse by topic or chain",
    note: "The topics several servers share, and every chain a listing accepts payment on.",
  },
};

/** The two pages that list every topic (/tag) and every chain (/chain). */
export const collectionIndex = {
  tag: {
    path: "/tag",
    crumb: "Topics",
    metaTitle: "Paid MCP servers by topic",
    title: "Paid MCP servers by topic",
    summary:
      "Browse paid MCP servers by topic. Each topic page lists its servers and the price of every tool per call, paid in stablecoins over x402.",
    lead: "The topics several listed servers share. Each one opens a page with its servers and the price of every tool per call.",
  },
  chain: {
    path: "/chain",
    crumb: "Chains",
    metaTitle: "Paid MCP servers by payment chain",
    title: "Paid MCP servers by payment chain",
    summary:
      "Browse paid MCP servers by the chain they take payment on. Each chain page lists its servers and the price of every tool per call over x402.",
    lead: "Every chain a listed server accepts payment on. Pick the one your wallet holds funds on.",
  },
} as const;
