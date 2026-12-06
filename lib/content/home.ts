import { capsSentence } from "../caps";
import { clientPaysWith, clientTestnets } from "../chains";
import type { FaqItem } from "./types";

export const home = {
  metaTitle: "Paid MCP servers, pay per call with x402",
  summary:
    "The open directory of paid MCP servers. Compare per-call prices, connect in one step, and let your AI agent pay in stablecoins over x402. No signup, no API keys.",
  lead: "Find tools priced in cents, connect in one step, and let your agent settle each call in stablecoins over x402. No signup, no API keys, no subscription.",
  topics: "Topic",
  checked:
    "Every listing answers a real x402 payment check before it appears here, and again every day after.",
};

export const paidCallSteps = [
  {
    badge: "tools/call",
    tone: "neutral",
    title: "Your agent calls a tool",
    body: "Any MCP client works. The call goes to the server's /mcp endpoint like any other tool call.",
  },
  {
    badge: "402 quote",
    tone: "warn",
    title: "The server names its price",
    body: "It answers 402 Payment Required with the exact amount, token and chain. Nothing has been charged yet.",
  },
  {
    badge: "200 paid",
    tone: "live",
    title: "Pay, then get the result",
    body: "Your wallet signs a stablecoin payment that fits inside your caps, the call is retried with it, and the result comes back.",
  },
] as const;

export const homeFaq: FaqItem[] = [
  {
    question: "What is a paid MCP server?",
    answer:
      "An MCP server whose tools cost money to call. Instead of a subscription or an API key, each tool has a price per call in US dollars, and the caller pays for exactly the calls it makes.",
  },
  {
    question: "What is x402?",
    answer:
      "An open payment protocol built on the HTTP 402 Payment Required status code. The server replies with a price, the client attaches a signed stablecoin payment, and the request goes through. It needs no account, which is why it suits AI agents.",
  },
  {
    question: "Do I need crypto to try it?",
    answer: `No. The client starts in test mode on ${clientTestnets()}, and listings marked free trial give you free calls there. Switch to live mode when you are ready to pay with ${clientPaysWith()}.`,
  },
  {
    question: "How do I stop my agent overspending?",
    answer: `paidmcp-client enforces caps you set: ${capsSentence}. Caps are reserved before a payment is signed.`,
  },
  {
    question: "How do I list my server?",
    answer:
      "Add your entry to directory.json and open a pull request. CI connects to your endpoint, confirms every listed tool exists and checks that an unpaid call gets a real x402 payment request.",
  },
];

/** What CI verifies about every listing, before it is accepted and daily. */
export const endpointChecks = [
  "The endpoint answers MCP initialize at /mcp.",
  "Every listed tool appears in the live tools/list.",
  "An unpaid call gets a standard x402 payment request.",
  "A payment with an invalid signature is rejected, so the server really reads payments.",
];

export const endpointChecksNote =
  "Run by CI before a listing is accepted, then once a day against the live endpoint.";
