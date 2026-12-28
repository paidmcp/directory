import { CAPS } from "../caps";
import { clientPaysWith, clientTestnets } from "../chains";
import { connectCommand, managedConfig, usd, type Mcp } from "../format";
import type { FaqItem, GuideMeta, Step } from "./types";

export const connectGuide: GuideMeta & { lead: string } = {
  metaTitle: "Connect and pay: paid MCP servers with spend caps",
  title: "Connect and pay",
  summary: `Connect a paid MCP server in four steps. Start free on ${clientTestnets()}, then pay per call in USDC or USDT0 with per-call, session and daily caps.`,
  covers: "wallet setup, spend caps, going live",
  lead: "Four steps from nothing to a paid tool call. Your wallet lives on your machine, and your caps are checked before any payment is signed. Needs Node.js 20.18 or newer.",
};

/** The four steps, worked through with one listing as the example. */
export function manualSteps(example: Pick<Mcp, "id" | "endpoint">): Step[] {
  return [
    {
      title: "Create a wallet with caps",
      body: `This writes ~/.paidmcp/config.json with a new seed phrase, test mode on ${clientTestnets()} and your spend caps. The second command shows your EVM and Solana addresses and a balance per chain. The third shows which address takes which token, and where to get free test USDC.`,
      code: "npx paidmcp-client init\nnpx paidmcp-client wallet\nnpx paidmcp-client fund",
      lang: "bash",
      copy: true,
      link: { label: "How the wallet works", href: "/client/wallet" },
    },
    {
      title: "Pick a server and connect",
      body: "Copy any endpoint from the directory and use it in place of the example one. Listings marked free trial give you free calls on testnet.",
      code: connectCommand(example),
      lang: "bash",
      copy: true,
      link: {
        label: "Or add every listed server with one entry",
        href: "/client/directory-mode",
      },
    },
    {
      title: "Paste the config and call a tool",
      body: "Add the printed snippet to Cursor or Claude Desktop and restart it. Paid tools look like any other tool. Small payments go through on their own, larger ones ask you first.",
      code: managedConfig(example),
      lang: "json",
      copy: true,
      link: { label: "Exact steps for your app", href: "/setup" },
    },
    {
      title: "Go live when you trust it",
      body: `Set the mode to live in ~/.paidmcp/config.json and fund the wallet with ${clientPaysWith()}. Your caps stay exactly as you set them, on every chain.`,
      code: '"networkMode": "live"',
      lang: "json",
      link: { label: "Chains and tokens", href: "/client/chains" },
    },
  ];
}

/** The same journey when an agent with the PaidMCP skill does the work. */
export function agentSteps(skillCommand: string): Step[] {
  return [
    {
      title: "Add the PaidMCP skill",
      body: "One command installs a SKILL.md that Claude Code, Cursor, Codex and other skill-aware agents pick up on their own.",
      code: skillCommand,
      lang: "bash",
      copy: true,
    },
    {
      title: "Ask for what you need",
      body: "No server names, no config. Describe the job in plain words.",
      code: "Find a paid tool that audits email deliverability for acme.io and tell me what it costs before you run it.",
      lang: "text",
    },
    {
      title: "The agent compares prices",
      body: "The skill tells it to read directory.json, match tools to the task, and show you the server, the tool and the price per call before anything is paid.",
    },
    {
      title: "It pays inside your caps",
      body: "Calls go through paidmcp-client, so the same per-call, session and daily caps apply, and larger payments still wait for your approval.",
    },
  ];
}

export const guardrailNotes = [
  "A payment that needs approval is shown by your MCP client. If the client cannot show prompts, the payment is refused with an explanation. It is never approved silently.",
  "Caps are reserved before a payment is signed, so parallel calls cannot exceed them.",
  "When a limit stops a call, the tool result says which limit it was.",
  "`npx paidmcp-client spend` shows what was spent today against the daily cap, and the total for each of the last 14 days.",
  `The client pays only ${clientPaysWith()}, at their official contract addresses (${clientTestnets()} in test mode). A server asking for any other token is refused.`,
];

/** What the default caps do at each outcome, in one sentence. */
export const capOutcomeText = {
  auto: {
    label: "Paid automatically",
    text: `Under the ${usd(CAPS.confirmAbove)} approval threshold and inside every cap, so the call just runs.`,
  },
  confirm: {
    label: "Asks you first",
    text: `At ${usd(CAPS.confirmAbove)} or more, your MCP client shows an approval prompt before the payment is signed.`,
  },
  refused: {
    label: "Refused",
    text: `Over the ${usd(CAPS.perCall)} per-call cap. Nothing is signed, and the tool result tells you which limit stopped it.`,
  },
} as const;

export const connectFaq: FaqItem[] = [
  {
    question: "Will a server's prices fit my limits?",
    answer:
      "Run npx paidmcp-client doctor <endpoint> before you connect. When the server publishes a price list, it names the tools priced above your per-call cap and the tools that will wait for approval. It calls no tool and pays nothing.",
  },
  {
    question: "The wallet has no funds",
    answer: `Run npx paidmcp-client fund. It lists each address with the token and chain it takes. In test mode it points to the faucet for free test USDC on ${clientTestnets()}. You never need ETH or SOL: the server's facilitator pays the network fee.`,
  },
  {
    question: "A call was refused by a limit",
    answer:
      "The tool result says which limit stopped it. Raise maxPerCallUsdt, maxSessionUsdt, maxDailyUsdt or confirmAboveUsdt in ~/.paidmcp/config.json if you meant to allow it.",
  },
  {
    question: "My client cannot show approval prompts",
    answer:
      "Then a payment that needs approval is refused with an explanation. It is never approved silently. To allow larger payments without a prompt, raise confirmAboveUsdt.",
  },
  {
    question: "Which tokens can the client pay with?",
    answer: `${clientPaysWith()}, at their official contract addresses. Test mode uses ${clientTestnets()}. A server asking for any other token is refused.`,
  },
];
