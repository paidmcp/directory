import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  DirectoryBrowser,
  DirectoryFallback,
} from "@/components/DirectoryBrowser";
import { Faq } from "@/components/Faq";
import { HeroInstall } from "@/components/HeroInstall";
import { CollectionLinks } from "@/components/CollectionLinks";
import { ArrowRight } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import { PaidCall } from "@/components/PaidCall";
import { CheckList } from "@/components/ui/CheckList";
import { PageHero } from "@/components/ui/PageHero";
import { CAPS } from "@/lib/caps";
import { toCard } from "@/lib/card";
import { clientTestnets, paymentOptions } from "@/lib/chains";
import {
  chainCollections,
  collectionsNow,
  tagCollections,
} from "@/lib/collections";
import { collectionCopy, collectionIndex } from "@/lib/content/collections";
import { home, homeFaq, paidCallSteps } from "@/lib/content/home";
import { chainsOf, liveMcps, statsOf } from "@/lib/directory";
import { money, usd, type Tool } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";
import { faqSchema, listingIndexSchema, siteSchema } from "@/lib/schema";
import { SKILL_COMMAND } from "@/lib/site";
import { getHealth, visible } from "@/lib/status";

// Next needs a literal here: once an hour, as HEALTH_REVALIDATE.
export const revalidate = 3600;

const base = pageMetadata({
  path: "/",
  title: home.metaTitle,
  description: home.summary,
});

export const metadata: Metadata = {
  ...base,
  alternates: {
    ...base.alternates,
    types: {
      ...base.alternates?.types,
      "application/atom+xml": "/feed.xml",
    },
  },
};

const installOptions = [
  ...(SKILL_COMMAND
    ? [
        {
          id: "skill",
          label: "Agent skill",
          command: SKILL_COMMAND,
          hint: "Teaches your agent to search this directory, read prices and stay inside your spend caps.",
        },
      ]
    : []),
  {
    id: "cli",
    label: "Wallet CLI",
    command: "npx paidmcp-client init",
    hint: `Creates a local wallet with spend caps, in test mode on ${clientTestnets()}. Free to try.`,
  },
];

const stepBadge = {
  neutral: "pm-badge",
  warn: "pm-badge pm-badge-warn",
  live: "pm-badge pm-badge-live",
};

const audiences = [
  {
    eyebrow: "If you run agents",
    title: "Give your agent a budget, not a credit card.",
    points: [
      `Caps per call, per session and per day. The defaults are ${usd(CAPS.perCall)}, ${usd(CAPS.session)} and ${usd(CAPS.daily)}.`,
      `Any payment of ${usd(CAPS.confirmAbove)} or more waits for your approval.`,
      `Start free on ${clientTestnets()} and switch to live when you trust it.`,
    ],
    href: "/client",
    cta: "See what paidmcp-client does",
  },
  {
    eyebrow: "If you build MCP servers",
    title: "Price a tool in one line. Get paid on every call.",
    points: [
      "Set priceUsdt on a tool in the open template and deploy.",
      "Payments settle to a wallet you control, in USDC on Base or USDT0 on Plasma.",
      "Listing is one pull request. CI checks your endpoint for you.",
    ],
    href: "/build",
    cta: "Build and list your server",
  },
];

/** Seconds per tool in the ticker, so more listings don't make it faster. */
const TICKER_SECONDS = 5;

function Ticker({
  tools,
  hidden = false,
}: {
  tools: Tool[];
  hidden?: boolean;
}) {
  return (
    <div className="flex gap-9 pr-9" aria-hidden={hidden}>
      {tools.map((tool, index) => (
        <span
          key={`${tool.name}-${index}`}
          className="inline-flex items-baseline gap-2.5 whitespace-nowrap font-mono text-13 text-muted"
        >
          {tool.name}
          <span className="font-medium text-accent">
            {money(tool.priceUsdt)}
          </span>
        </span>
      ))}
    </div>
  );
}

export default async function HomePage() {
  const health = await getHealth();
  // Live servers that are up. The PaidMCP examples keep their own pages and
  // their place on the tag and chain pages.
  const servers = visible(liveMcps, health);
  const down = liveMcps.length - servers.length;
  const stats = statsOf(servers);
  const chains = chainsOf(servers);
  const glance = [
    { value: stats.servers, label: "live servers" },
    { value: stats.tools, label: "paid tools" },
    { value: money(stats.lowestPrice), label: "lowest price per call" },
    {
      value: stats.chains,
      label: `chains: ${chains.map((chain) => chain.label).join(", ")}`,
    },
  ];
  const topicPages = collectionsNow(tagCollections, health);
  const browser = {
    cards: servers.map(toCard),
    chains,
    // The topics with a page of their own that a live server carries.
    topics: topicPages
      .filter((topic) => servers.some((mcp) => mcp.tags.includes(topic.slug)))
      .map((topic) => ({ id: topic.slug, label: topic.label })),
  };
  // The first two tools of each listing, for the price ticker.
  const ticker = servers.flatMap((mcp) => mcp.tools.slice(0, 2));
  // The first listing ever added, so the hero example stays the same as new
  // listings arrive at the top of the list.
  const example = servers[servers.length - 1];

  return (
    <main>
      <JsonLd
        data={[
          ...siteSchema(home.summary),
          listingIndexSchema(servers),
          faqSchema(homeFaq),
        ]}
      />

      <PageHero
        size="display"
        eyebrow={
          <span className="flex items-center gap-2.5">
            <span className="pm-live" aria-hidden="true" />
            {stats.servers} live servers, every endpoint probed daily
          </span>
        }
        title={
          <>
            Paid MCP servers your agent can{" "}
            <span className="pm-hl">pay per call.</span>
          </>
        }
        lead={home.lead}
        aside={
          <PaidCall
            className="pm-rise min-w-0"
            header={`one paid call to ${example.name}`}
            tool={example.tools[0].name}
            price={example.tools[0].priceUsdt}
            pay={paymentOptions(example.chains)}
          />
        }
      >
        <HeroInstall options={installOptions} />
        <Link href="/build" className="pm-arrow">
          Building a server? List it and get paid per call
          <ArrowRight />
        </Link>
      </PageHero>

      <section
        aria-label="Directory at a glance"
        className="border-b border-line"
      >
        <dl className="pm-wrap grid grid-cols-2 gap-5 py-5.5 md:grid-cols-4">
          {glance.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse gap-0.5">
              <dt className="text-13 text-muted">{stat.label}</dt>
              <dd className="font-head text-3xl font-semibold tracking-tight">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="pm-marquee-box border-b border-line bg-surface">
        <div
          className="pm-marquee py-3"
          style={{ animationDuration: `${ticker.length * TICKER_SECONDS}s` }}
        >
          <Ticker tools={ticker} />
          <Ticker tools={ticker} hidden />
        </div>
      </div>

      <section id="directory" aria-label="Directory" className="pm-section">
        <div className="pm-wrap">
          <Suspense fallback={<DirectoryFallback {...browser} />}>
            <DirectoryBrowser {...browser} />
          </Suspense>
          <p className="mt-6 text-sm text-muted">
            {down > 0
              ? `${down} ${down === 1 ? "server is" : "servers are"} down and hidden from this list. `
              : null}
            <Link href="/status" className="pm-link">
              See every server&apos;s status
            </Link>
          </p>
          <div className="mt-12 flex flex-col gap-5 border-t border-line pt-10">
            <div className="flex flex-col gap-2">
              <h2 className="pm-h3 text-2xl">
                {collectionCopy.browse.heading}
              </h2>
              <p className="max-w-[60ch] text-15 text-muted">
                {collectionCopy.browse.note}
              </p>
            </div>
            <CollectionLinks
              groups={[
                {
                  label: collectionCopy.byTopic,
                  href: collectionIndex.tag.path,
                  items: topicPages,
                },
                {
                  label: collectionCopy.byChain,
                  href: collectionIndex.chain.path,
                  items: collectionsNow(chainCollections, health),
                },
              ]}
            />
          </div>
        </div>
      </section>

      <section className="pm-section border-t border-line bg-surface">
        <div className="pm-wrap flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <h2 className="pm-h2">How a paid call works</h2>
            <p className="max-w-[60ch] text-15 text-muted">
              x402 puts the price inside the request. There is no account to
              open and no key to rotate.
            </p>
          </div>
          <ol className="grid gap-5 md:grid-cols-3">
            {paidCallSteps.map((step, index) => (
              <li
                key={step.title}
                className="flex flex-col gap-3 rounded-card border border-line bg-bg p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-13 text-faint">
                    0{index + 1}
                  </span>
                  <span className={stepBadge[step.tone]}>{step.badge}</span>
                </div>
                <h3 className="pm-h3 text-xl">{step.title}</h3>
                <p className="text-15 leading-relaxed text-muted">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="pm-section border-t border-line">
        <div className="pm-wrap grid gap-5 lg:grid-cols-2">
          {audiences.map((audience) => (
            <div
              key={audience.href}
              className="pm-card flex flex-col gap-4.5 p-7"
            >
              <span className="pm-eyebrow text-faint">{audience.eyebrow}</span>
              <h3 className="pm-h3 text-2xl leading-tight">{audience.title}</h3>
              <CheckList
                items={audience.points}
                className="flex flex-col gap-3 text-15 text-muted"
              />
              <Link href={audience.href} className="pm-arrow mt-auto">
                {audience.cta}
                <ArrowRight />
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="pm-section border-t border-line">
        <div className="pm-wrap flex flex-wrap gap-x-16 gap-y-6">
          <div className="flex flex-[1_1_260px] flex-col gap-2">
            <h2 className="pm-h2">Questions people ask first</h2>
            <p className="text-15 text-muted">
              Short answers, with the details in the guides.
            </p>
          </div>
          <div className="min-w-0 flex-[999_1_520px]">
            <Faq items={homeFaq} />
          </div>
        </div>
      </section>
    </main>
  );
}
