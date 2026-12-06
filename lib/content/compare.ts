import { GITHUB } from "../site";
import type { FeatureSection } from "./client";
import type { FaqItem, GuideMeta } from "./types";

/**
 * The guide at /compare: paidmcp-client next to the official x402 MCP library
 * and AgentCash. Every fact about another project was read from its published
 * npm package, in the version below, on CHECKED_ON. Read the new version
 * before changing a row.
 *
 * Keep it neutral: say what each project documents and what it is for. Do not
 * rank them, and do not say what another project lacks unless its own
 * documentation says so.
 */

const CHECKED_ON = "6 December 2026";

const VERSIONS = {
  client: "0.7.0",
  x402Mcp: "2.33.0",
  agentcash: "0.17.1",
};

/** npm downloads from 6 November to 5 December 2026, from the npm API. */
const DOWNLOADS = {
  client: "994",
  x402Mcp: "47,916",
  agentcash: "6,882",
};

export const compareGuide: GuideMeta & {
  headline: [string, string];
  lead: string;
} = {
  metaTitle: "paidmcp-client, @x402/mcp and AgentCash compared",
  title: "paidmcp-client, @x402/mcp and AgentCash compared",
  summary:
    "Three ways to let an AI agent pay for tools with x402: what each one is, what it pays, and how each one limits spending. Based on each project's published package.",
  covers: "x402 MCP clients compared: spending limits, approvals, chains",
  headline: ["Three ways to let an agent pay,", "compared."],
  lead: "paidmcp-client, the official @x402/mcp library and AgentCash all sign x402 payments for an AI agent. They are different kinds of thing, built for different jobs.",
};

export const compareSections: FeatureSection[] = [
  {
    heading: "What each one is",
    paragraphs: [],
    bullets: [
      "paidmcp-client is a program you run. It sits between an MCP app you did not write, such as Claude Desktop, Cursor or Claude Code, and a paid MCP server. It pays for tool calls from a wallet on your machine, inside limits you set in a file.",
      "@x402/mcp is the official library from the x402 project. You use it in code you write: a wrapper that puts a price on a tool in your server, and a client that pays for tool calls in your own agent.",
      "AgentCash is a program you run. It adds an MCP server to your app whose fetch tool calls HTTP APIs that charge with x402. It tries to sign in with the wallet first and pays only if the API still asks for payment.",
    ],
  },
  {
    heading: "Side by side",
    paragraphs: [
      `Checked on ${CHECKED_ON}: paidmcp-client ${VERSIONS.client}, @x402/mcp ${VERSIONS.x402Mcp} and agentcash ${VERSIONS.agentcash}, each with its default settings.`,
    ],
    table: {
      head: ["", "paidmcp-client", "@x402/mcp", "AgentCash"],
      rows: [
        [
          "Kind",
          "A program: a local proxy for MCP apps",
          "A library for your own client or server code",
          "A program: an MCP server with a fetch tool",
        ],
        [
          "What it pays",
          "Tools on paid MCP servers, in three payment styles",
          "Tools on MCP servers that ask through the x402 MCP transport",
          "HTTP APIs that charge with x402",
        ],
        ["Limit on one payment", "$0.25", "$1", "$5"],
        [
          "Limit per session and per day",
          "$5 per session, and $10 per day across all servers",
          "Yours to add, in the library's hooks",
          "Not described in its README",
        ],
        [
          "Where limits are set",
          "A config file on your machine",
          "In your code",
          "Per call, or with its settings tool",
        ],
        [
          "Approval by a person",
          "A prompt in your MCP app at $0.05 or more",
          "A function you supply",
          "Not described in its README",
        ],
        [
          "Chains",
          "Base, Polygon, Arbitrum, Optimism, Plasma and Solana",
          "The ones your code registers",
          "Base, Ethereum, Optimism, Arbitrum and Polygon",
        ],
        [
          "Finding things to pay for",
          "Directory mode: search and call every server listed here",
          "Left to your code",
          "A tool that reads an API's own list of paid endpoints",
        ],
        ["Licence", "MIT", "Apache-2.0", "MIT"],
        [
          "npm downloads in 30 days",
          DOWNLOADS.client,
          DOWNLOADS.x402Mcp,
          DOWNLOADS.agentcash,
        ],
      ],
    },
  },
  {
    heading: "How each one limits spending",
    paragraphs: [
      "All three put a limit on a single payment. They take different approaches to everything after that.",
    ],
    bullets: [
      "paidmcp-client adds a session limit and a daily limit, set in its config file. Both are reserved before a payment is signed, and the daily total holds across restarts and across every server you connect. At $0.05 or more it asks you through your MCP app's own prompt.",
      "@x402/mcp limits each payment to $1 by default and to the default token of each chain, through its spendControls option. It gives you hooks that run before a payment, and an onPaymentRequested function for approval, so you decide the rest in your own code.",
      "AgentCash limits each fetch to $5 by default, through its maxAmount setting. The limit can be given with a call or changed with its settings tool.",
    ],
    link: { label: "How paidmcp-client's limits work", href: "/client" },
  },
  {
    heading: "Which one to pick",
    paragraphs: [],
    bullets: [
      "You use Claude Desktop, Cursor, Claude Code or another MCP app and want it to call paid MCP tools inside a budget: paidmcp-client.",
      "You are writing your own agent or your own MCP server and want payments in the code: @x402/mcp.",
      "You want an agent to call paid HTTP APIs, which are not MCP servers: AgentCash.",
      "You are building a paid MCP server: @x402/mcp gives you a payment wrapper for the tools of a server you already have. The PaidMCP template gives you a ready server to fork, with free trial calls, a call log, and no charge when a tool fails.",
    ],
    link: { label: "The PaidMCP template", href: GITHUB.template },
  },
  {
    heading: "They work together",
    paragraphs: [
      "paidmcp-client pays servers built with @x402/mcp. The x402 MCP transport that the library uses is one of the three payment styles the client handles, and it signs with the official x402 libraries.",
      "AgentCash and paidmcp-client can sit in the same MCP app as two entries. Each keeps its own wallet and its own limits, so the limits of one do not cover the other.",
    ],
    link: { label: "Connect with spend caps", href: "/connect" },
  },
  {
    heading: "What paidmcp-client does not do",
    paragraphs: [],
    bullets: [
      "It does not pay plain HTTP APIs. It pays MCP servers.",
      "It runs on your machine, so it does not serve chat apps in a browser or on a phone.",
      "Its wallet's seed phrase is kept in a file on your disk, readable only by your user. Keep a small balance in it.",
    ],
  },
  {
    heading: "How this was checked",
    paragraphs: [
      `On ${CHECKED_ON} we read the published npm package of each project: its README, and for the default limits its code and type definitions. Projects change between versions, so check the documentation of the version you install.`,
      "@x402/mcp and AgentCash belong to their own authors. PaidMCP is not affiliated with either project, and their names are used here only to identify them.",
      "If a row is wrong or out of date, open an issue and we will correct it.",
    ],
    link: { label: "Report a correction", href: `${GITHUB.directory}/issues` },
  },
];

export const compareFaq: FaqItem[] = [
  {
    question: "Can paidmcp-client pay a server built with @x402/mcp?",
    answer:
      "Yes. A server built with @x402/mcp asks for payment inside the tool result, which is the x402 MCP transport. paidmcp-client handles that style, the HTTP 402 style and the payment-link style, with the same limits for all three.",
  },
  {
    question: "Does @x402/mcp have a daily spending limit?",
    answer: `Version ${VERSIONS.x402Mcp} documents a limit on each payment, $1 by default. It also gives you hooks that run before a payment, where you can keep a daily total of your own.`,
  },
  {
    question: "Is paidmcp-client an official x402 package?",
    answer:
      "No. It is an independent open-source project under the MIT licence. It signs payments with the official x402 libraries and adds the limits and approval prompts around them.",
  },
  {
    question: "Can I use more than one of them?",
    answer:
      "Yes. They do different jobs: paidmcp-client for paid MCP servers in an MCP app, @x402/mcp inside code you write, and AgentCash for paid HTTP APIs. Each keeps its own wallet and its own limits.",
  },
];
