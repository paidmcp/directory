import { GITHUB } from "../site";
import type { FeatureSection } from "./client";
import type { FaqItem, GuideMeta } from "./types";

/**
 * The guide at /compare: paidmcp-client next to the official x402 MCP library
 * and AgentCash. Every fact about another project was read from its published
 * npm package, in the version below, on CHECKED_ON. Read the new version
 * before changing a row.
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
    "Three ways to let an AI agent pay for tools with x402: what each one is, what it pays, and the spending limits each one enforces. Checked against the published packages.",
  covers: "x402 MCP clients compared: spending limits, approvals, chains",
  headline: ["Three ways to let an agent pay,", "compared."],
  lead: "paidmcp-client, the official @x402/mcp library and AgentCash all sign x402 payments for an AI agent. They are different kinds of thing, and they differ most in what stops a payment.",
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
          "None built in",
          "None",
        ],
        [
          "Who can raise a limit",
          "You, in the config file. The agent has no tool for it.",
          "Your code",
          "The agent: on each call, or with the update_settings tool",
        ],
        [
          "Approval by a person",
          "Asked at $0.05 or more. Refused if the app cannot show the prompt.",
          "A function you write. The default approves.",
          "None found",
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
          "Not part of the library",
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
    heading: "What stops a payment",
    paragraphs: [
      "All three refuse a single payment above a limit. The differences are in the total, and in who can move the limit.",
    ],
    bullets: [
      "paidmcp-client adds a session limit and a daily limit. Both are reserved before a payment is signed, so calls that run at the same time cannot pass them, and the daily total holds across restarts and across every server you connect.",
      "@x402/mcp limits each payment to $1 and to the default token of each chain, through the spendControls option. It has no running total. You can build one in its hooks.",
      "AgentCash limits each fetch to $5 by default. The agent can pass a higher maxAmount with a call, and the update_settings tool lets it change the default. The limit guards against a surprise price. It does not bind the agent.",
      "For approval, paidmcp-client asks through the MCP app's own prompt. @x402/mcp calls a function you supply, which approves unless you write it otherwise. We found no approval step in AgentCash.",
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
      "You are building a paid MCP server: @x402/mcp gives you a wrapper for one tool. The PaidMCP template gives you a whole server with free trial calls, a call log, and no charge when a tool fails.",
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
      `On ${CHECKED_ON} we read the published npm package of each project: its README, and for the limits its code and type definitions. Defaults change between versions, so check the version you install.`,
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
    answer: `Not in version ${VERSIONS.x402Mcp}. Its client limits each payment to $1 by default and has no session or daily total. It gives you hooks that run before a payment, where you can keep a total of your own.`,
  },
  {
    question: "Is paidmcp-client an official x402 package?",
    answer:
      "No. It is an independent open-source project under the MIT licence. It signs payments with the official x402 libraries and adds the limits and approval prompts around them.",
  },
  {
    question: "Which one is safest to hand to an agent?",
    answer:
      "The one whose limits the agent cannot change and that keeps a total. Of the three, with default settings, that is paidmcp-client: $0.25 per call, $5 per session and $10 per day, set in a file the agent has no tool to edit. With @x402/mcp the answer depends on the code you write around it.",
  },
];
