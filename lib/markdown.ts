import "server-only";
import { CAP_SETTINGS, capOutcome, capsSentence, capsSummary } from "./caps";
import { clientTestnets, paymentOptions, sellerWallets } from "./chains";
import {
  chainCollections,
  cheapestTools,
  collections,
  collectionNow,
  collectionsFor,
  collectionsNow,
  getCollection,
  tagCollections,
  type Collection,
} from "./collections";
import {
  buildGuide,
  buildSteps,
  pricingLink,
  securityNotice,
  templateHandles,
  toolSample,
} from "./content/build";
import {
  outcomeLabel,
  pricingBands,
  pricingFaq,
  pricingFacts,
  pricingFree,
  pricingGuide,
  pricingRules,
  pricingTopics,
} from "./content/pricing";
import { collectionCopy, collectionIndex } from "./content/collections";
import {
  capOutcomeText,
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
  listingBadgeCopy,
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
import {
  getSetupApp,
  setupApps,
  setupHub,
  setupPath,
  type SetupApp,
} from "./content/setup";
import {
  passedText,
  statusGroups,
  statusLabels,
  statusNotice,
  statusPage,
  statusRules,
} from "./content/status";
import type { FaqItem, GuideMeta, Step } from "./content/types";
import { exampleMcps, getMcp, liveMcps, mcps, statsOf } from "./directory";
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
  statelessFaq,
  statelessGuide,
  statelessSections,
} from "./content/stateless";
import { compareFaq, compareGuide, compareSections } from "./content/compare";
import { survey, topicPrices } from "./pricing";
import { NO_HEALTH, statusOf, visible, type Health } from "./status";
import {
  EXAMPLE_SERVER,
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

const table = (columns: string[], rows: string[][]) =>
  [
    `| ${columns.join(" | ")} |`,
    `| ${columns.map(() => "---").join(" | ")} |`,
    ...rows.map((row) => `| ${row.join(" | ")} |`),
  ].join("\n");

const faqMarkdown = (items: FaqItem[]) =>
  items.map((item) => `**${item.question}** ${item.answer}`).join("\n\n");

const page = (title: string, summary: string, ...sections: string[]) =>
  [`# ${title}`, `> ${summary}`, ...sections].join("\n\n") + "\n";

// ---------- listings ----------

const mdUrl = (path: string) => `${SITE_URL}${path}.md`;

function listingLine(mcp: Mcp): string {
  return `- [${mcp.name}](${mdUrl(mcpPath(mcp.id))}): ${mcp.tagline}. ${toolCount(mcp.tools)}, ${priceRange(mcp.tools)} per call, pay with ${paymentOptions(mcp.chains)}.`;
}

const listingLists = (health: Health) =>
  [
    "## Live servers",
    visible(liveMcps, health).map(listingLine).join("\n"),
    ...(exampleMcps.length > 0
      ? ["## Example servers", exampleMcps.map(listingLine).join("\n")]
      : []),
  ].join("\n\n");

function listingMarkdown(mcp: Mcp, health: Health): string {
  const kind = isLive(mcp) ? "live" : "PaidMCP example";
  const toolRows = mcp.tools.map(
    (tool) =>
      `| \`${tool.name}\` | ${money(tool.priceUsdt)} | ${capOutcomeText[capOutcome(tool.priceUsdt)].label} | ${tool.description.replace(/\|/g, "\\|")} |`,
  );
  const listedIn = collectionsNow(collectionsFor(mcp), health);
  const notice = statusNotice(mcp, health);
  const wallets = sellerWallets(mcp);

  return page(
    mcp.name,
    `${mcp.tagline}. A ${kind} paid MCP server: ${toolCount(mcp.tools)}, ${priceRange(mcp.tools)} per call, paid with ${paymentOptions(mcp.chains)} over x402.`,
    ...(notice ? [`**${notice.title}.** ${notice.body}`] : []),
    mcp.description,
    bullets([
      `Page: ${SITE_URL}${mcpPath(mcp.id)}`,
      `Endpoint: ${mcp.endpoint} (MCP at ${mcp.endpoint}/mcp)`,
      `Listing: ${mcp.listingType}${mcp.trialSupported ? ", free testnet trial" : ""}`,
      `Pay with: ${paymentOptions(mcp.chains)}`,
      ...(wallets.length > 0
        ? [
            `Seller wallet (payTo): ${wallets.map((w) => `${w.chain.label} \`${w.address}\``).join(", ")}`,
          ]
        : []),
      `Author: ${mcp.author}`,
      `Source: ${mcp.github}`,
      `Tags: ${mcp.tags.join(", ")}`,
      `Listed: ${formatDate(mcp.addedAt)}`,
      ...(statusOf(mcp, health) === "unchecked"
        ? []
        : [`Status: ${passedText(mcp, health)}`]),
    ]),
    "## Tools and prices",
    `Prices are per call, in US dollars. The amount in the server's 402 response is what is actually charged. ${capsSummary(mcp.tools.map((tool) => tool.priceUsdt))}`,
    [
      "| Tool | Price per call | With the default caps | What it does |",
      "| --- | --- | --- | --- |",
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
    ...(listedIn.length > 0
      ? ["## Listed in", bullets(listedIn.map(collectionLink))]
      : []),
  );
}

// ---------- tag and chain pages ----------

const collectionLink = (collection: Collection) =>
  `[${collection.title}](${mdUrl(collection.path)}): ${collection.mcps.length} ${collection.mcps.length === 1 ? "server" : "servers"}`;

const collectionLists = (health: Health) =>
  [
    `### ${collectionCopy.byTopic}`,
    bullets(collectionsNow(tagCollections, health).map(collectionLink)),
    `### ${collectionCopy.byChain}`,
    bullets(collectionsNow(chainCollections, health).map(collectionLink)),
  ].join("\n\n");

function collectionIndexMarkdown(
  kind: Collection["kind"],
  health: Health,
): string {
  const index = collectionIndex[kind];
  return page(
    index.title,
    index.summary,
    index.lead,
    bullets(
      collectionsNow(
        kind === "tag" ? tagCollections : chainCollections,
        health,
      ).map(collectionLink),
    ),
  );
}

function collectionMarkdown(listed: Collection, health: Health): string {
  const collection = collectionNow(listed, health);
  return page(
    collection.title,
    collection.summary,
    collection.lead,
    ...(collection.mcps.length > 0
      ? [
          "## Servers",
          collection.mcps.map(listingLine).join("\n"),
          `## ${collectionCopy.cheapest.heading}`,
          collectionCopy.cheapest.note,
          [
            "| Tool | Server | Price per call |",
            "| --- | --- | --- |",
            ...cheapestTools(collection).map(
              (tool) =>
                `| \`${tool.name}\` | [${tool.mcp.name}](${mdUrl(mcpPath(tool.mcp.id))}) | ${money(tool.priceUsdt)} |`,
            ),
          ].join("\n"),
        ]
      : []),
    `## ${collectionCopy.more}`,
    bullets(
      collectionsNow(collections, health)
        .filter((other) => other.path !== collection.path)
        .map(collectionLink),
    ),
    `Connect with spend caps: ${mdUrl("/connect")}`,
  );
}

// ---------- home and guides ----------

const guideMeta: Record<string, GuideMeta> = {
  connect: connectGuide,
  build: buildGuide,
  pricing: pricingGuide,
  "stateless-mcp": statelessGuide,
  compare: compareGuide,
  submit: submitGuide,
};

const guideLinks = () =>
  bullets(
    GUIDE_SLUGS.map((slug) => {
      const guide = guideMeta[slug];
      return `[${guide.title}](${mdUrl(`/${slug}`)}): ${guide.covers}`;
    }),
  );

function homeMarkdown(health: Health): string {
  const stats = statsOf(visible(mcps, health));
  return page(
    home.metaTitle,
    home.summary,
    `${stats.servers} servers and ${stats.tools} paid tools are listed, from ${money(stats.lowestPrice)} per call. ${home.checked}`,
    "## How a paid call works",
    paidCallSteps
      .map((step, index) => `${index + 1}. **${step.title}.** ${step.body}`)
      .join("\n"),
    listingLists(health),
    `## ${collectionCopy.browse.heading}`,
    collectionLists(health),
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
      stepsMarkdown(manualSteps(EXAMPLE_SERVER)),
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
      `Template: ${GITHUB.template} (MIT).`,
      stepsMarkdown(buildSteps),
      "## A paid tool",
      "Each tool in `src/tools.ts` has a name, a description, a price per call in US dollars, a schema and a handler:",
      fence([sample.before, sample.priceLine, sample.after].join("\n"), "ts"),
      "## What the template handles",
      bullets(templateHandles),
      `Security notice: ${securityNotice.text} ${securityNotice.href}`,
      `${pricingLink.label}: ${mdUrl(pricingLink.href)}`,
      `When your server is running, list it: ${mdUrl("/submit")}`,
    );
  },

  "stateless-mcp": () =>
    page(
      statelessGuide.metaTitle,
      statelessGuide.summary,
      statelessGuide.lead,
      ...statelessSections.map(sectionMarkdown),
      "## Questions",
      faqMarkdown(statelessFaq),
    ),

  compare: () =>
    page(
      compareGuide.metaTitle,
      compareGuide.summary,
      compareGuide.lead,
      ...compareSections.map(sectionMarkdown),
      "## Questions",
      faqMarkdown(compareFaq),
    ),

  pricing: () =>
    page(
      pricingGuide.title,
      pricingGuide.summary,
      pricingGuide.lead,
      bullets(
        pricingFacts(survey).map((fact) => `${fact.label}: ${fact.value}`),
      ),
      `## ${pricingBands.heading}`,
      pricingBands.note(survey),
      table(
        pricingBands.columns,
        survey.bands.map((band) => [
          band.label,
          String(band.tools),
          `${band.share}%`,
          outcomeLabel[band.outcome],
        ]),
      ),
      ...(topicPrices.length > 0
        ? [
            `## ${pricingTopics.heading}`,
            pricingTopics.note,
            table(
              pricingTopics.columns,
              topicPrices.map((topic) => [
                `[${topic.label}](${mdUrl(topic.path)})`,
                String(topic.tools),
                money(topic.median),
                topic.low === topic.high
                  ? money(topic.low)
                  : `${money(topic.low)} to ${money(topic.high)}`,
              ]),
            ),
          ]
        : []),
      "## Pricing your own tool",
      pricingRules(survey)
        .map(
          (rule) =>
            `**${rule.title}.** ${rule.body}${rule.link ? ` ${absoluteLink(rule.link)}` : ""}`,
        )
        .join("\n\n"),
      `## ${pricingFree.heading}`,
      bullets(pricingFree.points),
      "## Questions",
      faqMarkdown(pricingFaq),
      `Build a paid server: ${mdUrl("/build")}. Connect with spend caps: ${mdUrl("/connect")}.`,
    ),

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
      `## ${listingBadgeCopy.heading}`,
      listingBadgeCopy.body,
      listingBadgeCopy.forReadme,
      fence(listingBadgeCopy.markdown, "text"),
      listingBadgeCopy.forWebsite,
      fence(listingBadgeCopy.html, "html"),
      listingBadgeCopy.options,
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

// ---------- setup pages ----------

const setupLinks = () =>
  bullets(
    setupApps.map(
      (app) => `[${app.name}](${mdUrl(setupPath(app.slug))}): ${app.covers}`,
    ),
  );

function setupHubMarkdown(): string {
  return page(
    setupHub.title,
    setupHub.summary,
    setupHub.lead,
    setupLinks(),
    `Any other MCP client: ${mdUrl("/connect")}`,
  );
}

function setupMarkdown(app: SetupApp): string {
  return page(
    app.title,
    app.summary,
    app.lead,
    ...app.sections.map(sectionMarkdown),
    "## Questions",
    faqMarkdown(app.faq),
    "## Other apps",
    bullets(
      setupApps
        .filter((other) => other.slug !== app.slug)
        .map((other) => `[${other.name}](${mdUrl(setupPath(other.slug))})`),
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

// ---------- status ----------

function statusMarkdown(health: Health): string {
  return page(
    statusPage.title,
    statusPage.summary,
    statusPage.lead,
    ...(health.checkedAt
      ? [`Last check: ${health.checkedAt.slice(0, 16).replace("T", " ")} UTC.`]
      : []),
    bullets(statusRules),
    ...statusGroups.flatMap(({ status, note }) => {
      const group = mcps.filter((mcp) => statusOf(mcp, health) === status);
      if (group.length === 0) return [];
      return [
        `## ${statusLabels[status]} (${group.length})`,
        note,
        bullets(
          group.map((mcp) => {
            const record = health.records[mcp.id];
            const wrong = record?.since
              ? `since ${formatDate(record.since)}, ${record.reason}. `
              : "";
            return `[${mcp.name}](${mdUrl(mcpPath(mcp.id))}): ${wrong}${passedText(mcp, health)}`;
          }),
        ),
      ];
    }),
  );
}

// ---------- routing ----------

/** The Markdown for a path such as [], ["connect"] or ["mcp", "<id>"]. */
export function markdownFor(
  slug: string[],
  health: Health = NO_HEALTH,
): string | null {
  if (slug.length === 0) return homeMarkdown(health);
  if (slug.length === 1 && slug[0] in guides) return guides[slug[0]]();
  if (slug.length === 1 && slug[0] === "status") return statusMarkdown(health);
  if (slug.length === 1 && slug[0] === "client") return clientHubMarkdown();
  if (slug.length === 2 && slug[0] === "client") {
    const feature = getClientFeature(slug[1]);
    return feature ? featureMarkdown(feature) : null;
  }
  if (slug.length === 1 && slug[0] === "setup") return setupHubMarkdown();
  if (slug.length === 2 && slug[0] === "setup") {
    const app = getSetupApp(slug[1]);
    return app ? setupMarkdown(app) : null;
  }
  if (slug.length === 2 && slug[0] === "mcp") {
    const mcp = getMcp(slug[1]);
    return mcp ? listingMarkdown(mcp, health) : null;
  }
  if (slug.length === 1 && (slug[0] === "tag" || slug[0] === "chain")) {
    return collectionIndexMarkdown(slug[0], health);
  }
  if (slug.length === 2 && (slug[0] === "tag" || slug[0] === "chain")) {
    const collection = getCollection(slug[0], slug[1]);
    return collection ? collectionMarkdown(collection, health) : null;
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
    ["setup"],
    ...setupApps.map((app) => ["setup", app.slug]),
    ...mcps.map((mcp) => ["mcp", mcp.id]),
    ["tag"],
    ["chain"],
    ...collections.map((collection) => [collection.kind, collection.slug]),
    ["status"],
  ];
}

// ---------- llms.txt ----------

/** /llms.txt, in the llmstxt.org layout. */
export function llmsTxt(health: Health = NO_HEALTH): string {
  return page(
    SITE_NAME,
    "The open directory of paid MCP servers. Each tool has a price per call in US dollars, and callers pay in stablecoins over x402 (HTTP 402 Payment Required). No signup, no API keys, no subscription.",
    "How a paid call works: the client calls a tool at `<endpoint>/mcp`, the server answers 402 with the amount, token and chain, the client attaches a signed payment and retries, and the result comes back.",
    `To pay safely, use \`paidmcp-client\`, a local proxy with spend caps: ${capsSentence}. It starts in test mode on ${clientTestnets()}.`,
    `Every page on ${SITE_URL} has a Markdown version at the same URL plus \`.md\`, and also returns Markdown when the request sends \`Accept: text/markdown\`.`,
    "## Guides",
    guideLinks(),
    "## Setup by app",
    setupLinks(),
    "## paidmcp-client",
    `[Overview](${mdUrl("/client")}): ${clientHub.summary}`,
    featureLinks(),
    `[Changelog](${mdUrl("/changelog")}): ${changelogPage.covers}`,
    listingLists(health),
    `## ${collectionCopy.browse.heading}`,
    collectionLists(health),
    "## Data",
    bullets([
      `[directory.json](${SITE_URL}/directory.json): every listing, tool and price as JSON, plus the chain and token table`,
      `[Listing status](${mdUrl("/status")}): ${statusPage.covers}. Servers that are down are left out of the lists above`,
      `[feed.xml](${SITE_URL}/feed.xml): an Atom feed of listings, newest first`,
      `[llms-full.txt](${SITE_URL}/llms-full.txt): the guides and every listing in one Markdown file`,
    ]),
    "## Optional",
    bullets([
      `[paidmcp-client](${GITHUB.client}): source of the managed-wallet MCP proxy`,
      `[Server template](${GITHUB.template}): source of the native MCP server that charges per call`,
      `[Directory](${GITHUB.directory}): source of this site and directory.json`,
    ]),
  );
}

/** /llms-full.txt: every page's Markdown, back to back. */
export function llmsFullTxt(health: Health = NO_HEALTH): string {
  return markdownPaths()
    .map((slug) => markdownFor(slug, health))
    .join("\n---\n\n");
}
