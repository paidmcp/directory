import { GITHUB } from "../site";
import type { FeatureSection } from "./client";
import type { GuideMeta } from "./types";

/**
 * The page at /terms: the terms of use, the listing policy and how the site
 * handles data. Update TERMS_UPDATED whenever the text changes.
 */

export const TERMS_UPDATED = "8 December 2026";

export const termsPage: GuideMeta & { lead: string } = {
  metaTitle: "Terms of use and listing policy",
  title: "Terms and listing policy",
  summary:
    "The terms for using paidmcp.dev and paidmcp-client, what the directory does not list, and how listings, payments and data are handled.",
  covers: "terms of use, listing policy, payments, privacy",
  lead: "PaidMCP is an open directory of MCP servers that charge per call, and an open-source wallet client that pays them. These terms say what we do and don't do, what we don't list, and who is responsible for what.",
};

/** What the directory does not list, shown on /terms and /submit. */
export const notListed: string[] = [
  "Getting around protections: CAPTCHA solving, bypassing logins, paywalls, rate limits or bot detection, and reading content that sits behind a login.",
  "Personal data about individuals: people search, finding or enriching someone's contact details, tracking people, OSINT on people, and linking wallets or accounts to real-world identities. Data about companies, domains and public infrastructure is fine.",
  "Copying other services: tools built to probe, clone, reverse-engineer or take over another company's product against its terms.",
  "Investment advice and market manipulation: tools that promise profits, present their output as investment advice, or help front-run, sandwich or otherwise manipulate other users' trades. Market data and analysis, such as prices, spreads, yields, odds and loan health, is fine.",
  "Gambling and betting services.",
  "Attack tools: malware, exploits for systems you don't own, credential stuffing, denial of service and phishing. Defensive checks of your own assets are fine.",
  "Sanctions evasion and money laundering, including mixers.",
  "Bulk unsolicited messaging, harassment, adult content and content that is harmful to minors.",
  "Anything illegal where the server or its users operate, and content that infringes someone else's rights.",
];

export const termsSections: FeatureSection[] = [
  {
    heading: "What PaidMCP is",
    paragraphs: [
      "paidmcp.dev lists MCP servers that charge per tool call over x402. Except for listings marked Example, which PaidMCP runs as demos, every listed server is run by its own operator, not by PaidMCP.",
      "paidmcp-client is open-source software that runs on your own computer. It holds your wallet keys locally, applies the spend caps you set, and pays servers directly from your wallet.",
      "PaidMCP is not a party to any payment. It never holds your funds or your keys, and it takes no fee.",
    ],
  },
  {
    heading: "Listings",
    paragraphs: [
      "Listings are submitted by server operators as public pull requests. Before a listing is added, and daily afterwards, we check that its endpoint answers, that its listed prices match what it asks for, and that it rejects an invalid payment.",
      "Those checks do not test what a tool returns, how accurate or lawful its output is, or how an operator handles your data. A listing is not an endorsement. Operators are responsible for their servers, their tools and their own terms.",
      "We may decline any listing, list only some of a server's tools, and change or remove a listing at any time, for example when it stops answering, changes its prices or breaks this policy.",
    ],
  },
  {
    heading: "What we don't list",
    paragraphs: [
      "We decline or remove servers and tools that fall into these categories, whatever their technical quality:",
    ],
    bullets: notListed,
  },
  {
    heading: "Payments",
    paragraphs: [
      "A paid call is a payment from your wallet to the server's operator, on the chain and in the token the client chose. Blockchain payments are final: PaidMCP cannot reverse, refund or recover them. Disputes are between you and the operator.",
      "You are responsible for your wallet, its keys and backups, the caps and approvals you set, and any taxes on what you pay or earn.",
    ],
  },
  {
    heading: "No advice",
    paragraphs: [
      "Nothing on paidmcp.dev, and nothing a listed tool returns, is financial, investment, legal, tax or security advice. Check anything important with a qualified person before you rely on it.",
    ],
  },
  {
    heading: "Software and liability",
    paragraphs: [
      "paidmcp-client, the server template and the directory's code are released under the MIT license and provided as is, without warranty of any kind.",
      "To the extent the law allows, PaidMCP is not liable for losses arising from listed servers, from payments made to them, from what their tools return, or from using paidmcp.dev or paidmcp-client.",
    ],
  },
  {
    heading: "Privacy",
    paragraphs: [
      "paidmcp.dev has no accounts and sets no cookies. If analytics are on, they use Plausible, which counts visits without cookies and without storing personal data. Your light or dark theme choice is kept in your browser.",
      "paidmcp-client sends nothing to PaidMCP. Your keys, caps and spending history stay on your computer. In directory mode it downloads the public directory from paidmcp.dev, like any page visit, and calls the servers you choose to use.",
      "Pull requests, issues and comments on GitHub are public.",
    ],
  },
  {
    heading: "Reports and changes",
    paragraphs: [
      "To report a listing that breaks this policy, misbehaves or infringes your rights, open an issue on the directory repository. We review reports and may remove a listing while we look into one.",
      `We may update these terms. The date at the top says when they last changed, and using the site or client after a change means you accept the new version.`,
    ],
    link: { label: "Report a listing", href: `${GITHUB.directory}/issues/new` },
  },
];
