import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgePicker } from "@/components/BadgePicker";
import { CollectionLinks } from "@/components/CollectionLinks";
import { ConnectCard } from "@/components/ConnectCard";
import { CopyButton } from "@/components/CopyButton";
import { JsonLd } from "@/components/JsonLd";
import {
  SampleCall,
  SpendEstimate,
  ToolList,
  ToolSelectionProvider,
} from "@/components/ToolSelection";
import { CheckList } from "@/components/ui/CheckList";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { PageHero } from "@/components/ui/PageHero";
import { capsSummary } from "@/lib/caps";
import { clientChains, paymentOptions, sellerWallets } from "@/lib/chains";
import {
  collectionsFor,
  collectionsNow,
  getCollection,
} from "@/lib/collections";
import { collectionCopy } from "@/lib/content/collections";
import { endpointChecks, endpointChecksNote } from "@/lib/content/home";
import { passedText, statusNotice } from "@/lib/content/status";
import { listingBadgeCopy } from "@/lib/content/submit";
import { getMcp, mcps, relatedMcps } from "@/lib/directory";
import {
  connectCommand,
  formatDate,
  isLive,
  managedConfig,
  mcpPath,
  nativeConfig,
  listingTitle,
  priceRange,
  toolCount,
} from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";
import { listingSchema } from "@/lib/schema";
import { getHealth, statusOf } from "@/lib/status";

export const dynamicParams = false;
// Next needs a literal here: once an hour, as HEALTH_REVALIDATE.
export const revalidate = 3600;

export function generateStaticParams() {
  return mcps.map((mcp) => ({ id: mcp.id }));
}

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const mcp = getMcp(id);
  if (!mcp) return { title: "MCP not found" };

  return pageMetadata({
    path: mcpPath(mcp.id),
    title: listingTitle(mcp),
    description: `${mcp.tagline}. ${toolCount(mcp.tools)}, pay per call with ${paymentOptions(mcp.chains)} over x402.`,
  });
}

export default async function McpDetailPage({ params }: PageProps) {
  const { id } = await params;
  const mcp = getMcp(id);
  if (!mcp) notFound();

  const live = isLive(mcp);
  const health = await getHealth();
  const status = statusOf(mcp, health);
  const down = status === "down" || status === "failing";
  const notice = statusNotice(mcp, health);
  const pay = paymentOptions(mcp.chains);
  // The chains of this listing that paidmcp-client can pay on.
  const payable = clientChains
    .filter((chain) => mcp.chains.includes(chain.id))
    .map((chain) => chain.id);
  const payableGuide =
    payable.length === 1 && payable[0] === "solana"
      ? "/client/solana"
      : "/client/chains";
  const wallets = sellerWallets(mcp);
  const facts = [
    { label: "Pay with", value: pay },
    { label: "Price per call", value: priceRange(mcp.tools) },
    { label: "Paid tools", value: String(mcp.tools.length) },
    { label: "Author", value: mcp.author },
    { label: "Listed", value: formatDate(mcp.addedAt) },
  ];

  return (
    <main>
      <JsonLd data={listingSchema(mcp)} />

      <PageHero
        beam
        eyebrow={
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 normal-case tracking-normal text-faint"
          >
            <Link href="/" className="pm-link">
              Directory
            </Link>
            <span aria-hidden="true">/</span>
            <span>{mcp.id}</span>
          </nav>
        }
        title={
          <span className="flex flex-wrap items-center gap-x-4 gap-y-3">
            {mcp.name}
            {down ? (
              <span className="pm-badge pm-badge-warn">Down</span>
            ) : (
              <span className={live ? "pm-badge pm-badge-live" : "pm-badge"}>
                {live ? <span className="pm-live" aria-hidden="true" /> : null}
                {live ? "Live" : "Example"}
              </span>
            )}
            {mcp.trialSupported ? (
              <span className="pm-badge">Free testnet trial</span>
            ) : null}
          </span>
        }
        lead={mcp.description}
      >
        {notice ? (
          <div
            role="status"
            className="flex max-w-[760px] flex-col gap-1 rounded-xl border border-warn bg-warn-soft px-4.5 py-3.5"
          >
            <span className="font-medium text-warn">{notice.title}</span>
            <p className="text-sm leading-normal">{notice.body}</p>
          </div>
        ) : null}
        <div className="flex max-w-[760px] flex-wrap items-center gap-x-7 gap-y-2 rounded-xl border border-line bg-surface px-4.5 py-3.5">
          <div className="flex items-center gap-3">
            {down ? null : (
              <span className="pm-eq" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
              </span>
            )}
            <span className="text-sm font-medium">
              {status === "unchecked" ? (
                "Endpoint checked daily"
              ) : (
                <Link href={`/status#${mcp.id}`} className="pm-link">
                  {passedText(mcp, health)}
                </Link>
              )}
            </span>
          </div>
          <span className="min-w-0 break-all font-mono text-13 text-faint">
            {mcp.endpoint}
          </span>
        </div>
        <dl className="flex flex-wrap gap-x-9 gap-y-3 text-sm">
          {facts.map((fact) => (
            <div key={fact.label} className="flex flex-col gap-0.5">
              <dt className="pm-eyebrow text-faint">{fact.label}</dt>
              <dd className="font-medium">{fact.value}</dd>
            </div>
          ))}
        </dl>
        {wallets.length > 0 ? (
          <div className="flex max-w-[760px] flex-col gap-3 rounded-xl border border-line bg-surface px-4.5 py-3.5">
            <dl className="flex flex-col gap-3 text-sm">
              {wallets.map(({ chain, address }) => (
                <div key={chain.id} className="flex flex-col gap-1">
                  <dt className="pm-eyebrow text-faint">
                    Seller wallet on {chain.label}
                  </dt>
                  <dd className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <span className="min-w-0 break-all font-mono text-13">
                      {address}
                    </span>
                    <CopyButton
                      text={address}
                      label={`Copy ${chain.label} wallet`}
                    />
                  </dd>
                </div>
              ))}
            </dl>
            <p className="text-13 leading-normal text-muted">
              The wallet this server is paid to, from its listing. The daily
              check fails the listing if the server asks to be paid to a
              different wallet.
            </p>
          </div>
        ) : null}
        <p className="text-sm text-muted">
          {payable.length > 0 ? (
            <>
              paidmcp-client pays this server with{" "}
              {paymentOptions(payable).replaceAll(" · ", " or ")}, inside your
              spend caps.{" "}
              <Link href={payableGuide} className="pm-link">
                Chains and tokens
              </Link>
            </>
          ) : (
            <>
              paidmcp-client does not pay on this server&apos;s chains yet.{" "}
              <Link href="/client/chains" className="pm-link">
                Supported chains
              </Link>
            </>
          )}
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5">
          <a href="#connect" className="pm-btn pm-btn-primary">
            Connect this server
          </a>
          <ExternalLink href={mcp.github} className="pm-btn">
            View source on GitHub
          </ExternalLink>
        </div>
        <ul aria-label="Tags" className="flex flex-wrap gap-2">
          {mcp.tags.map((tag) => {
            const collection = getCollection("tag", tag);
            return (
              <li key={tag}>
                {collection ? (
                  <Link
                    href={collection.path}
                    className="pm-badge transition-colors hover:border-accent hover:text-accent"
                  >
                    {tag}
                  </Link>
                ) : (
                  <span className="pm-badge">{tag}</span>
                )}
              </li>
            );
          })}
        </ul>
      </PageHero>

      <section className="pm-section-sm">
        <ToolSelectionProvider tools={mcp.tools}>
          <div className="pm-wrap flex flex-wrap items-start gap-x-12 gap-y-10">
            <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-10">
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <h2 className="pm-h3 text-2xl">Tools and prices</h2>
                  <p className="text-sm text-muted">
                    Pick a tool to replay a call and estimate what it will cost
                    you. {capsSummary(mcp.tools.map((tool) => tool.priceUsdt))}
                  </p>
                </div>
                <ToolList />
              </div>

              <div className="pm-card flex flex-col gap-4.5 p-6">
                <div className="flex flex-col gap-1.5">
                  <h2 className="pm-h3 text-xl">What PaidMCP checks</h2>
                  <p className="text-sm text-muted">{endpointChecksNote}</p>
                </div>
                <CheckList
                  animated
                  items={endpointChecks}
                  className="grid gap-x-7 gap-y-3.5 text-sm leading-normal text-muted sm:grid-cols-2"
                />
              </div>

              <div className="pm-card flex flex-col gap-4 p-6">
                <div className="flex flex-col gap-1.5">
                  <h2 className="pm-h3 text-xl">{listingBadgeCopy.heading}</h2>
                  <p className="text-sm text-muted">
                    {listingBadgeCopy.maintainer}
                  </p>
                </div>
                <BadgePicker id={mcp.id} />
              </div>
            </div>

            <aside className="flex min-w-0 flex-[1_1_340px] flex-col gap-5 lg:sticky lg:top-6">
              <SampleCall pay={pay} />
              <ConnectCard
                snippets={{
                  managed: managedConfig(mcp),
                  native: nativeConfig(mcp),
                  cli: connectCommand(mcp),
                }}
              />
              <SpendEstimate />
            </aside>
          </div>
        </ToolSelectionProvider>
      </section>

      <section className="pm-section-sm border-t border-line bg-surface">
        <div className="pm-wrap flex flex-col gap-5">
          <h2 className="pm-h3 text-2xl">More servers like this</h2>
          <div className="grid gap-5 md:grid-cols-3">
            {relatedMcps(mcp, health).map((other) => (
              <article
                key={other.id}
                className="pm-card pm-card-hover flex flex-col gap-2.5 bg-bg p-5.5"
              >
                <h3 className="pm-h3 text-lg">
                  <Link
                    href={mcpPath(other.id)}
                    className="pm-cardlink transition-colors"
                  >
                    {other.name}
                  </Link>
                </h3>
                <p className="text-sm text-muted">{other.tagline}</p>
                <span className="mt-auto font-mono text-xs text-faint">
                  {toolCount(other.tools)}, {priceRange(other.tools)} per call
                </span>
              </article>
            ))}
          </div>
          <CollectionLinks
            groups={[
              {
                label: collectionCopy.more,
                items: collectionsNow(collectionsFor(mcp), health),
              },
            ]}
          />
        </div>
      </section>
    </main>
  );
}
