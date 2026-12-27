import { GITHUB } from "../site";
import type { GuideMeta, Step } from "./types";

export const buildGuide: GuideMeta & { lead: string; requires: string } = {
  metaTitle: "Build a paid MCP server: charge per call with x402",
  title: "Build a paid MCP server",
  summary:
    "Create a server from the open PaidMCP template in one command, price each tool in one line and get paid per call in USDC on Base or USDT0 on Plasma. Free on testnet.",
  covers: "the open template, priced tools, deploy",
  lead: "Create a server from the open template with one command, give each tool a price in one line, and deploy a native MCP endpoint that settles in USDC on Base or USDT0 on Plasma. Free on testnet until you go live.",
  requires:
    "Needs Node.js 22 or newer. Everything below runs on testnet first.",
};

export const pricingLink = {
  label: "Not sure what to charge? See what listed tools cost",
  href: "/pricing",
};

/** The tool definition from the template's src/tools.ts, at a given price. */
export function toolSample(priceUsdt: number): {
  before: string;
  priceLine: string;
  after: string;
} {
  return {
    before: `definePaidTool({
  name: "echo",
  description: "Echoes input back.",`,
    priceLine: `  priceUsdt: ${priceUsdt},`,
    after: `  inputSchema: z.object({
    message: z.string(),
  }),
  handler: async (input) => ({
    echoed: input.message,
  }),
}),`,
  };
}

export const buildSteps: Step[] = [
  {
    title: "Create and run",
    body: "It asks for a name, chains, your first tool and its price, then creates .env and a receiver wallet. It starts in test mode, so nothing costs real money.",
    code: "npm create paidmcp@latest\ncd <your project>\nnpm run dev",
    lang: "bash",
  },
  {
    title: "Define paid tools",
    body: "A name, a description, a price, a schema and a handler. The server exposes them over MCP and enforces x402 on every call.",
    code: "src/tools.ts",
    lang: "text",
  },
  {
    title: "Deploy anywhere",
    body: "Ready-made configs for Fly.io and Railway, plus a Dockerfile for everything else.",
    code: "deploy/fly.toml\ndeploy/railway.json\ndeploy/Dockerfile",
    lang: "text",
  },
  {
    title: "Go live and list it",
    body: "Switch to mainnet with one variable, then add your endpoint to the directory so agents can find it.",
    code: "NETWORK_MODE=live",
    lang: "bash",
  },
];

export const templateHandles = [
  "Unknown tools and invalid arguments are rejected before any tool code runs, and are never charged.",
  "If a paid tool fails, the payment is not settled, so the caller is not charged.",
  "A payment signature can only be used by one request at a time.",
  "One endpoint answers MCP revision 2026-07-28 and the older revisions, with no sessions to keep.",
  "One setting each adds USDC on Solana, Polygon or Arbitrum next to Base and Plasma. They are off until you turn them on.",
  "One setting sends x402 Bazaar discovery data with each payment request, so a facilitator that keeps a catalog can list your tools.",
  "Free trial calls per client: 10 by default in test mode, 0 in live mode.",
  "Every paid and trial call is logged to SQLite. See the latest with npm run calls:recent.",
  "Payment-enforcement tests run with no chain and no network: npm test.",
];

export const securityNotice = {
  text: "Forked the template before 18 Nov 2026? Older forks let paid tools be called for free.",
  linkLabel: "Check if you are affected",
  href: `${GITHUB.template}/blob/main/SECURITY.md`,
};
