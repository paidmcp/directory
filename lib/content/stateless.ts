import { GITHUB } from "../site";
import type { FeatureSection } from "./client";
import type { FaqItem, GuideMeta } from "./types";

/**
 * The guide at /stateless-mcp: what MCP revision 2026-07-28 changes for paid
 * tools. The results below come from tests run on the date in CHECKED_ON;
 * run them again before changing a number.
 */

const CHECKED_ON = "6 December 2026";
const SPEC = "https://modelcontextprotocol.io/specification/2026-07-28";

/** The listed servers asked on CHECKED_ON, and how they answered. */
const SURVEY = { listed: 17, answered: 14, speakNew: 0 };

export const statelessGuide: GuideMeta & {
  headline: [string, string];
  lead: string;
} = {
  metaTitle: "Paid MCP tools on the stateless MCP spec (2026-07-28)",
  title: "Paid tools on stateless MCP",
  summary:
    "What MCP revision 2026-07-28 changes for paid MCP servers and x402 payments: what we tested, which clients and servers still work together, and what to check in your server.",
  covers: "MCP 2026-07-28, x402 payments without sessions, test results",
  headline: ["Paid MCP tools on the", "stateless spec."],
  lead: "MCP revision 2026-07-28 removes sessions and the opening handshake. Paying for a tool call works as before. What changes is which clients and servers can talk to each other, and where a payment check must look.",
};

export const statelessSections: FeatureSection[] = [
  {
    heading: "What revision 2026-07-28 changes",
    paragraphs: [
      "Over HTTP, every request now stands on its own. These are the changes a paid server meets:",
    ],
    bullets: [
      "No handshake. The initialize request and the notifications/initialized message are removed.",
      "No sessions. The Mcp-Session-Id header is removed.",
      "Every request carries its protocol version and the client's capabilities in _meta.",
      "A new request, server/discover, tells a client which revisions and capabilities a server has. Servers must answer it. Clients may send it first, but do not have to.",
      "The method is repeated in an Mcp-Method header, and for a tool call the tool's name is repeated in an Mcp-Name header. A server must refuse a request whose headers and body disagree, with HTTP 400 and error -32020.",
      "GET and DELETE on the MCP endpoint are gone. A server answers them with 405.",
    ],
    link: { label: "The revision's changelog", href: `${SPEC}/changelog` },
  },
  {
    heading: "What stays the same: how a call is paid for",
    paragraphs: [
      "The changelog does not mention payments. With x402 over HTTP, a server answers an unpaid tool call with HTTP 402 and a payment request, and the client signs a payment and sends the same call again with a PAYMENT-SIGNATURE header. Nothing in that exchange needs a session.",
      "We ran the PaidMCP template's payment tests twice, once as a client on the 2025 revisions and once as a client on 2026-07-28. The results were the same: an unpaid call gets 402, a paid call settles once, a paid call whose tool fails is not settled, and one payment cannot run two calls.",
    ],
  },
  {
    heading: "Which clients and servers work together",
    paragraphs: [
      `Tested on ${CHECKED_ON} with the official TypeScript SDK: version 1.32.2 for the 2025 revisions, and versions 2.4.0 of its client and server packages for 2026-07-28.`,
    ],
    table: {
      head: ["Client", "Server", "Result"],
      rows: [
        [
          "2025 revisions only, such as paidmcp-client",
          "New SDK, default settings",
          "Works. The server answers the handshake without creating a session.",
        ],
        [
          "2025 revisions only",
          "New SDK, set to refuse older clients",
          "Refused with HTTP 400 and error -32022, which lists the revisions the server accepts.",
        ],
        [
          "New SDK, automatic mode",
          "2025 revisions only, with sessions",
          "Works. The server turns down server/discover and the client falls back to the handshake.",
        ],
        [
          "2026-07-28 only",
          "2025 revisions only, with sessions",
          "Fails. The client has nothing to fall back to.",
        ],
        [
          "Any of the three",
          "PaidMCP template 0.4.0 or newer",
          "Works. One endpoint answers both.",
        ],
      ],
    },
  },
  {
    heading: "Where the listed servers stand",
    paragraphs: [
      `On ${CHECKED_ON} we sent both openings to each of the ${SURVEY.listed} listed servers: the 2025 handshake and server/discover. ${SURVEY.answered} servers answered. All ${SURVEY.answered} accepted the handshake, and ${SURVEY.speakNew === 0 ? "none" : SURVEY.speakNew} answered server/discover as a 2026-07-28 server.`,
      "So today a client needs the 2025 revisions to pay a listed server, and a server that refused them would turn away paidmcp-client and every other client that has not moved to the new revision.",
    ],
    link: { label: "Browse the listed servers", href: "/#directory" },
  },
  {
    heading: "If you run a paid server",
    paragraphs: [],
    bullets: [
      "Keep answering older clients. In the official server SDK this is the default: one handler serves 2026-07-28 and, without sessions, the 2025 revisions.",
      "Decide the payment from the request body, before your MCP library sees the request. The Mcp-Method and Mcp-Name headers only repeat the body. A check that trusted Mcp-Name could take the price of one tool while the body asks for another. A library that follows the specification refuses such a request, but your payment check runs first.",
      "Do not tie a payment, a free trial or a rate limit to a session id. There is none to rely on.",
      "If you settle only when a call succeeds, hold the response until the tool has finished, so a failed call can still change the HTTP status the payment layer reads.",
    ],
    link: {
      label: "The PaidMCP template does all four",
      href: GITHUB.template,
    },
  },
  {
    heading: "If you call paid servers",
    paragraphs: [
      "paidmcp-client speaks the 2025 revisions. It works with every listed server that answered, and with a 2026-07-28 server unless its owner has switched off older clients.",
      "Your spend caps, approvals and daily total are enforced in the client before a payment is signed, so they do not depend on which revision the server speaks.",
    ],
    link: { label: "Connect with spend caps", href: "/connect" },
  },
];

export const statelessFaq: FaqItem[] = [
  {
    question: "Do I have to update my paid MCP server now?",
    answer:
      "Not today. The official TypeScript client SDK still opens with the 2025 handshake unless an app turns the new revision on, and in automatic mode it falls back to the handshake. Update before clients that speak only 2026-07-28 appear.",
  },
  {
    question: "Does x402 need MCP sessions?",
    answer:
      "No. Each paid call carries its own payment in an HTTP header, and the server verifies it for that request alone.",
  },
  {
    question: "What does a client see when a server only speaks 2026-07-28?",
    answer:
      "HTTP 400 with JSON-RPC error -32022, Unsupported protocol version. The error lists the revisions the server accepts and the one the client asked for.",
  },
  {
    question: "Does the PaidMCP template support 2026-07-28?",
    answer:
      "Yes, from version 0.4.0. It answers 2026-07-28 and the 2025 revisions on the same endpoint, keeps no sessions, and applies the same payment check to both.",
  },
];
