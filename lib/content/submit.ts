import { badgeHtml, badgeMarkdown } from "../badge-style";
import { LIMITS } from "../listing-rules.mjs";
import { GITHUB } from "../site";
import type { GuideMeta, Step } from "./types";

export const submitGuide: GuideMeta & { lead: string } = {
  metaTitle: "Submit your paid MCP server",
  title: "Submit a listing",
  summary:
    "List your x402 MCP server in the PaidMCP directory with one pull request against directory.json. CI connects to your endpoint and tells you what to fix.",
  covers: "entry format, listing rules and what CI checks",
  lead: "Fill in the form, copy the entry into directory.json and open a PR. CI connects to your endpoint and tells you exactly what to fix.",
};

export const CHECK_COMMAND = "pnpm run check:endpoints -- --id";

export const submitSteps: Step[] = [
  {
    title: "Fork paidmcp/directory",
    body: "One pull request per listing keeps reviews quick.",
    link: { label: "Fork the directory", href: `${GITHUB.directory}/fork` },
  },
  {
    title: "Paste your entry",
    body: "Add it to the mcps array in directory.json. Leave other entries as they are.",
  },
  {
    title: "Run the endpoint check",
    body: "The same check CI runs, on your machine first.",
    code: `${CHECK_COMMAND} <your-id>`,
    lang: "bash",
  },
  {
    title: "Open the PR",
    body: "The template asks for your endpoint, a maintainer contact and the check output.",
    link: {
      label: "Open a pull request",
      href: `${GITHUB.directory}/compare`,
    },
  },
];

/** The listing rules in words. The numbers come from lib/listing-rules.mjs. */
export const listingRules = [
  "endpoint is the HTTPS base URL. Clients connect to <endpoint>/mcp, so do not include /mcp.",
  `chains lists only chains your endpoint accepts payment on, at most ${LIMITS.maxChains}, from chains.json.`,
  'payTo is optional and recommended: the wallet your server is paid to on each chain, like { "base": "0x..." }, right after chains and only for chains in chains. EVM addresses are EIP-55 checksummed, Solana addresses base58. The endpoint check prints your live wallets to copy, and fails the listing if the server asks to be paid to a different one.',
  `tools lists paid tools only, at most ${LIMITS.maxTools}, with names matching your live tools/list. priceUsdt is the price per call in US dollars, at most $${LIMITS.maxPriceUsdt}.`,
  `Up to ${LIMITS.maxTags} tags, each a lowercase slug like developer-tools. id is a lowercase slug too.`,
  "Only the documented fields are accepted. Put maintainer contact in the PR and your project README.",
];

export const beforeSubmit = [
  "A working HTTPS endpoint that serves MCP at /mcp.",
  "An unpaid call returns a valid x402 payment request.",
  "A README with setup steps and pricing details.",
  "Sensible per-call pricing, listed for paid tools only.",
  "A maintainer contact in the PR and in your README.",
  "Tools that fit the listing policy on /terms: no login bypass, people search, market manipulation or other tools we don't list.",
];

export const ciChecks = [
  {
    name: "validate:data",
    body: "The listing rules: fields, chains, tags, tool limits and id.",
  },
  {
    name: "check:endpoints",
    body: "Connects to your server, matches every listed tool, confirms it really reads payments and, with a payTo, that it asks to be paid to that wallet.",
  },
  {
    name: "format:check and build",
    body: "Prettier formatting and a full production build of the site.",
  },
];

export const afterMerge =
  "After merge, every listing is re-checked daily. A server that is down two days in a row leaves the lists until it passes again, and one that stays down may be removed.";

/** The badge every listing gets, at /badge/<id>.svg. */
export const listingBadgeCopy = {
  heading: "Badge for your website or README",
  body: "Every listing has a badge with its lowest price per call. It follows the prices in directory.json and links readers to your listing.",
  /** On a listing page, where the code carries that listing's id. */
  maintainer:
    "Maintain this server? The badge shows your lowest price and links to this page.",
  markdown: badgeMarkdown("<your-id>"),
  html: badgeHtml("<your-id>", { size: "standard" }),
  options:
    "Sizes: `compact`, `standard`, `card`. Themes: `dark`, `light`, `lime`, `outline`, `outline-dark`, `auto`. Add them to the badge's address, as in `?theme=light&size=standard`.",
  size: "Size",
  sizes: {
    compact: {
      label: "Compact",
      note: "20 px tall, for a row of README badges.",
    },
    standard: {
      label: "Standard",
      note: "40 px tall, for a footer or header.",
    },
    card: { label: "Card", note: "60 px tall, for a pricing or docs page." },
  },
  theme: "Theme",
  themes: {
    dark: { label: "Dark", note: "" },
    light: { label: "Light", note: "" },
    lime: { label: "Lime", note: "" },
    outline: {
      label: "Outline",
      note: "Outline has no background, so it takes the colour of your page.",
    },
    auto: {
      label: "Auto",
      note: "Auto follows each visitor's light or dark system setting.",
    },
  },
  page: "Your page",
  pages: { light: "Light", dark: "Dark" },
  preview: "Badge preview",
  format: "Code format",
  formats: { html: "HTML", markdown: "Markdown" },
  forWebsite: "For a website (HTML)",
  forReadme: "For a README (Markdown)",
  copy: "Copy",
};
