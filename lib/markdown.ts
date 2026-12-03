import "server-only";
import { CAP_SETTINGS, capsSentence } from "./caps";
import { clientTestnets, paymentOptions } from "./chains";
import {
  buildGuide,
  buildSteps,
  securityNotice,
  templateHandles,
  toolSample,
} from "./content/build";
import {
  connectFaq,
  connectGuide,
  guardrailNotes,
  manualSteps,
} from "./content/connect";
import {
  endpointChecks,
  endpointChecksNote,
  home,
  homeFaq,
  paidCallSteps,
} from "./content/home";
import {
  afterMerge,
  beforeSubmit,
  ciChecks,
  listingRules,
  submitGuide,
  submitSteps,
} from "./content/submit";
import type { ChangelogEntry } from "./changelog";
import { changelogPage } from "./content/changelog";
import {
  clientFeatures,
  clientHub,
  clientPath,
  getClientFeature,
  type ClientFeature,
  type FeatureSection,
} from "./content/client";
import type { FaqItem, GuideMeta, Step } from "./content/types";
import { exampleMcps, getMcp, liveMcps, mcps, stats } from "./directory";
import {
  connectCommand,
  formatDate,
  isLive,
  managedConfig,
  mcpPath,
  money,
  nativeConfig,
  priceRange,
  toolCount,
  usd,
  type Mcp,
} from "./format";
import { draftListing, exampleForm } from "./listing";
import {
  EXAMPLE_LISTING_ID,
  GITHUB,
  GUIDE_SLUGS,
  SITE_NAME,
  SITE_URL,
} from "./site";

/**
 * Markdown versions of the site's pages, for agents. Each page is served at
 * its own URL plus ".md" (and at the page URL itself when the request asks for
 * text/markdown), and all of them are joined into /llms-full.txt.
 *
 * The copy comes from lib/content, the same data the HTML pages render.
 */

// ---------- renderers ----------

const fence = (code: string, lang = "") => `\`\`\`${lang}\n${code}\n\`\`\``;

const bullets = (items: string[]) =>
  items.map((item) => `- ${item}`).join("\n");

function stepsMarkdown(steps: Step[]): string {
  return steps
    .map((step, index) =>
      [
        `## ${index + 1}. ${step.title}`,
        step.body,
        ...(step.code ? [fence(step.code, step.lang)] : []),
        ...(step.link ? [absoluteLink(step.link)] : []),
      ].join("\n\n"),
    )
    .join("\n\n");
}

function absoluteLink(link: { label: string; href: string }): string {
  const href = link.href.startsWith("/")
    ? `${SITE_URL}${link.href}`
    : link.href;
  return `[${link.label}](${href})`;
}

const faqMarkdown = (items: FaqItem[]) =>
  items.map((item) => `**${item.question}** ${item.answer}`).join("\n\n");

const page = (title: string, summary: string, ...sections: string[]) =>
  [`# ${title}`, `> ${summary}`, ...sections].join("\n\n") + "\n";

// ---------- listings ----------

const mdUrl = (path: string) => `${SITE_URL}${path}.md`;

function listingLine(mcp: Mcp): string {
  return `- [${mcp.name}](${mdUrl(mcpPath(mcp.id))}): ${mcp.tagline}. ${toolCount(mcp.tools)}, ${priceRange(mcp.tools)} per call, pay with ${paymentOptions(mcp.chains)}.`;
}

const listingLists = () =>
  [
    "## Live servers",
    liveMcps.map(listingLine).join("\n"),
    "## Example servers",
    exampleMcps.map(listingLine).join("\n"),
  ].join("\n\n");

function listingMarkdown(mcp: Mcp): string {
  const kind = isLive(mcp) ? "live" : "PaidMCP example";
  const toolRows = mcp.tools.map(
    (tool) =>
      `| \`${tool.name}\` | ${money(tool.priceUsdt)} | ${tool.description.replace(/\|/g, "\\|")} |`,
  );

  return page(
    mcp.name,
    `${mcp.tagline}. A ${kind} paid MCP server: ${toolCount(mcp.tools)}, ${priceRange(mcp.tools)} per call, paid with ${paymentOptions(mcp.chains)} over x402.`,
    mcp.description,
    bullets([
      `Page: ${SITE_URL}${mcpPath(mcp.id)}`,
      `Endpoint: ${mcp.endpoint} (MCP at ${mcp.endpoint}/mcp)`,
      `Listing: ${mcp.listingType}${mcp.trialSupported ? ", free testnet trial" : ""}`,
      `Pay with: ${paymentOptions(mcp.chains)}`,
      `Author: ${mcp.author}`,
      `Source: ${mcp.github}`,
      `Tags: ${mcp.tags.join(", ")}`,
      `Listed: ${formatDate(mcp.addedAt)}`,
    ]),
    "## Tools and prices",
    "Prices are per call, in US dollars. The amount in the server's 402 response is what is actually charged.",
    [
      "| Tool | Price per call | What it does |",
      "| --- | --- | --- |",
      ...toolRows,
    ].join("\n"),
    "## Connect",
    "With spend caps, through `paidmcp-client` (recommended):",
    fence(managedConfig(mcp), "json"),
    "Or print that config after checking the endpoint and your wallet:",
    fence(connectCommand(mcp), "bash"),
    "Native MCP URL, for clients that already speak x402:",
    fence(nativeConfig(mcp), "json"),
    "## Checks",
    endpointChecksNote,
    bullets(endpointChecks),
  );
}

// ---------- home and guides ----------

const guideMeta: Record<string, GuideMeta> = {
  connect: connectGuide,
  build: buildGuide,
  submit: submitGuide,
};

const guideLinks = () =>
  bullets(
    GUIDE_SLUGS.map((slug) => {
      const guide = guideMeta[slug];
      return `[${guide.title}](${mdUrl(`/${slug}`)}): ${guide.covers}`;
    }),
  );

function homeMarkdown(): string {
  return page(
    home.metaTitle,
    home.summary,
    `${stats.servers} servers and ${stats.tools} paid tools are listed, from ${money(stats.lowestPrice)} per call. ${home.checked}`,
    "## How a paid call works",
    paidCallSteps
      .map((step, index) => `${index + 1}. **${step.title}.** ${step.body}`)
      .join("\n"),
    listingLists(),
    "## Guides",
    guideLinks(),
    "## Questions",
    faqMarkdown(homeFaq),
  );
}

const capsTable = [
  "| Setting | Default | What it does |",
  "| --- | --- | --- |",
  ...CAP_SETTINGS.map(
    (cap) => `| \`${cap.key}\` | ${usd(cap.value)} | ${cap.meaning} |`,
  ),
].join("\n");

const guides: Record<string, () => string> = {
  connect: () =>
    page(
      connectGuide.title,
      connectGuide.summary,
      connectGuide.lead,
      stepsMarkdown(manualSteps(getMcp(EXAMPLE_LISTING_ID) ?? mcps[0])),
      "## Spend guardrails",
      "Defaults in `~/.paidmcp/config.json`, in US dollars:",
      capsTable,
      bullets(guardrailNotes),
      "## If something stops a call",
      faqMarkdown(connectFaq),
      `Source and full reference: ${GITHUB.client}`,
    ),

  build: () => {
    const sample = toolSample(0.01);
    return page(
      buildGuide.title,
      buildGuide.summary,
      `${buildGuide.lead} ${buildGuide.requires}`,
      `Template: ${GITHUB.template} (MIT). Examples: ${GITHUB.examples}.`,
      stepsMarkdown(buildSteps),
      "## A paid tool",
      "Each tool in `src/tools.ts` has a name, a description, a price per call in US dollars, a schema and a handler:",
      fence([sample.before, sample.priceLine, sample.after].join("\n"), "ts"),
      "## What the template handles",
      bullets(templateHandles),
      `Security notice: ${securityNotice.text} ${securityNotice.href}`,
      `When your server is running, list it: ${mdUrl("/submit")}`,
    );
  },

  submit: () =>
    page(
      submitGuide.title,
      submitGuide.summary,
      `Repository: ${GITHUB.directory}. An entry builder that checks your entry against these rules is at ${SITE_URL}/submit`,
      stepsMarkdown(submitSteps),
      "## Entry format",
      fence(
        JSON.stringify(draftListing(exampleForm, "YYYY-MM-DD"), null, 2),
        "json",
      ),
      "## Listing rules",
      bullets(listingRules),
      "## Before you submit",
      bullets(beforeSubmit),
      "## What CI runs on your PR",
      bullets(ciChecks.map((check) => `\`${check.name}\`: ${check.body}`)),
      afterMerge,
    ),
};

// ---------- paidmcp-client pages ----------

function sectionMarkdown(section: FeatureSection): string {
  return [
    `## ${section.heading}`,
    ...section.paragraphs,
    ...(section.bullets ? [bullets(section.bullets)] : []),
    ...(section.table
      ? [
          [
            `| ${section.table.head.join(" | ")} |`,
            `| ${section.table.head.map(() => "---").join(" | ")} |`,
            ...section.table.rows.map(
              (row) =>
                `| ${row.map((cell) => cell.replace(/\|/g, "\\|")).join(" | ")} |`,
            ),
          ].join("\n"),
        ]
      : []),
    ...(section.code ? [fence(section.code, section.lang)] : []),
    ...(section.link ? [absoluteLink(section.link)] : []),
  ].join("\n\n");
}

const featureLinks = () =>
  bullets(
    clientFeatures.map(
      (feature) =>
        `[${feature.title}](${mdUrl(clientPath(feature.slug))}): ${feature.covers}`,
    ),
  );

function clientHubMarkdown(): string {
  return page(
    clientHub.title,
    clientHub.summary,
    clientHub.lead,
    sectionMarkdown(clientHub.why),
    "## Features",
    featureLinks(),
    "## Start in test mode",
    stepsMarkdown(clientHub.start).replace(/^## /gm, "### "),
    "## Questions",
    faqMarkdown(clientHub.faq),
    `Source: ${GITHUB.client}. Release notes: ${mdUrl("/changelog")}`,
  );
}

function featureMarkdown(feature: ClientFeature): string {
  return page(
    `${feature.title}: ${feature.metaTitle}`,
    feature.summary,
    feature.lead,
    ...feature.sections.map(sectionMarkdown),
    "## Questions",
    faqMarkdown(feature.faq),
    "## Related",
    bullets(
      feature.related.flatMap((slug) => {
        const item = getClientFeature(slug);
        return item
          ? [`[${item.title}](${mdUrl(clientPath(item.slug))}): ${item.covers}`]
          : [];
      }),
    ),
  );
}

/** /changelog as Markdown. The entries are read by the caller (async). */
export function changelogMarkdown(entries: ChangelogEntry[]): string {
  return page(
    `paidmcp-client ${changelogPage.title.toLowerCase()}`,
    changelogPage.summary,
    ...entries.map((entry) =>
      [
        `## ${entry.version}${entry.date ? ` (${entry.date})` : ""}`,
        ...(entry.summary ? [entry.summary] : []),
        ...entry.sections.map(
          (section) => `### ${section.title}\n\n${bullets(section.items)}`,
        ),
      ].join("\n\n"),
    ),
  );
}

// ---------- routing ----------

/** The Markdown for a path such as [], ["connect"] or ["mcp", "<id>"]. */
export function markdownFor(slug: string[]): string | null {
  if (slug.length === 0) return homeMarkdown();
  if (slug.length === 1 && slug[0] in guides) return guides[slug[0]]();
  if (slug.length === 1 && slug[0] === "client") return clientHubMarkdown();
  if (slug.length === 2 && slug[0] === "client") {
    const feature = getClientFeature(slug[1]);
    return feature ? featureMarkdown(feature) : null;
  }
  if (slug.length === 2 && slug[0] === "mcp") {
    const mcp = getMcp(slug[1]);
    return mcp ? listingMarkdown(mcp) : null;
  }
  return null;
}

/** Every path that has a Markdown version. */
export function markdownPaths(): string[][] {
  return [
    [],
    ...GUIDE_SLUGS.map((slug) => [slug]),
    ["client"],
    ...clientFeatures.map((feature) => ["client", feature.slug]),
    ...mcps.map((mcp) => ["mcp", mcp.id]),
  ];
}

// ---------- llms.txt ----------

/** /llms.txt, in the llmstxt.org layout. */
export function llmsTxt(): string {
  return page(
    SITE_NAME,
    "The open directory of paid MCP servers. Each tool has a price per call in US dollars, and callers pay in stablecoins over x402 (HTTP 402 Payment Required). No signup, no API keys, no subscription.",
    "How a paid call works: the client calls a tool at `<endpoint>/mcp`, the server answers 402 with the amount, token and chain, the client attaches a signed payment and retries, and the result comes back.",
    `To pay safely, use \`paidmcp-client\`, a local proxy with spend caps: ${capsSentence}. It starts in test mode on ${clientTestnets()}.`,
    `Every page on ${SITE_URL} has a Markdown version at the same URL plus \`.md\`, and also returns Markdown when the request sends \`Accept: text/markdown\`.`,
    "## Guides",
    guideLinks(),
    "## paidmcp-client",
    `[Overview](${mdUrl("/client")}): ${clientHub.summary}`,
    featureLinks(),
    `[Changelog](${mdUrl("/changelog")}): ${changelogPage.covers}`,
    listingLists(),
    "## Data",
    bullets([
      `[directory.json](${SITE_URL}/directory.json): every listing, tool and price as JSON, plus the chain and token table`,
      `[llms-full.txt](${SITE_URL}/llms-full.txt): the guides and every listing in one Markdown file`,
    ]),
    "## Optional",
    bullets([
      `[paidmcp-client](${GITHUB.client}): source of the managed-wallet MCP proxy`,
      `[Server template](${GITHUB.template}): source of the native MCP server that charges per call`,
      `[Example servers](${GITHUB.examples}): source of the PaidMCP reference servers`,
      `[Directory](${GITHUB.directory}): source of this site and directory.json`,
    ]),
  );
}

/** /llms-full.txt: every page's Markdown, back to back. */
export function llmsFullTxt(): string {
  return markdownPaths()
    .map((slug) => markdownFor(slug))
    .join("\n---\n\n");
}
