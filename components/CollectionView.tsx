import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import { McpCard } from "@/components/McpCard";
import { CollectionLinks } from "@/components/CollectionLinks";
import { PageHero } from "@/components/ui/PageHero";
import { PriceRow } from "@/components/ui/PriceRow";
import { toCard } from "@/lib/card";
import {
  cheapestTools,
  chainCollections,
  tagCollections,
  type Collection,
} from "@/lib/collections";
import { collectionCopy, collectionIndex } from "@/lib/content/collections";
import { mcpPath, money, priceRange } from "@/lib/format";
import { breadcrumbSchema, listingIndexSchema } from "@/lib/schema";

/** A tag or chain page: its listings, its cheapest tools and the way on. */
export function CollectionView({ collection }: { collection: Collection }) {
  const tools = collection.mcps.flatMap((mcp) => mcp.tools);
  const facts = [
    { label: "Servers", value: String(collection.mcps.length) },
    { label: "Paid tools", value: String(tools.length) },
    { label: "Price per call", value: priceRange(tools) },
  ];
  const cheapest = cheapestTools(collection);
  const index = collectionIndex[collection.kind];
  const others = (list: Collection[]) =>
    list.filter((other) => other.path !== collection.path);

  return (
    <main>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: index.crumb, path: index.path },
            { name: collection.label, path: collection.path },
          ]),
          listingIndexSchema(collection.mcps, collection.title),
        ]}
      />

      <PageHero
        eyebrow={
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 normal-case tracking-normal text-faint"
          >
            <Link href="/" className="pm-link">
              Directory
            </Link>
            <span aria-hidden="true">/</span>
            <Link href={index.path} className="pm-link">
              {collection.kind}
            </Link>
            <span aria-hidden="true">/</span>
            <span>{collection.slug}</span>
          </nav>
        }
        title={collection.title}
        lead={collection.lead}
      >
        <dl className="flex flex-wrap gap-x-9 gap-y-3 text-sm">
          {facts.map((fact) => (
            <div key={fact.label} className="flex flex-col gap-0.5">
              <dt className="pm-eyebrow text-faint">{fact.label}</dt>
              <dd className="font-medium">{fact.value}</dd>
            </div>
          ))}
        </dl>
        <Link href="/connect" className="pm-arrow">
          {collectionCopy.connect}
          <ArrowRight />
        </Link>
      </PageHero>

      <section aria-label="Servers" className="pm-section-sm">
        <div className="pm-wrap grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {collection.mcps.map((mcp) => (
            <McpCard key={mcp.id} card={toCard(mcp)} />
          ))}
        </div>
      </section>

      <section className="pm-section-sm border-t border-line bg-surface">
        <div className="pm-wrap flex flex-wrap gap-x-16 gap-y-6">
          <div className="flex flex-[1_1_260px] flex-col gap-2">
            <h2 className="pm-h2">{collectionCopy.cheapest.heading}</h2>
            <p className="text-15 text-muted">{collectionCopy.cheapest.note}</p>
          </div>
          <ul className="flex min-w-0 flex-[999_1_520px] flex-col gap-3">
            {cheapest.map((tool) => (
              <li key={`${tool.mcp.id}-${tool.name}`}>
                <PriceRow
                  className="text-sm"
                  price={money(tool.priceUsdt)}
                  name={
                    <>
                      <span className="font-medium">{tool.name}</span>{" "}
                      <Link href={mcpPath(tool.mcp.id)} className="pm-link">
                        {tool.mcp.name}
                      </Link>
                    </>
                  }
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pm-section-sm border-t border-line">
        <div className="pm-wrap flex flex-col gap-5">
          <h2 className="pm-h2">{collectionCopy.more}</h2>
          <CollectionLinks
            groups={[
              {
                label: collectionCopy.byTopic,
                href: collectionIndex.tag.path,
                items: others(tagCollections),
              },
              {
                label: collectionCopy.byChain,
                href: collectionIndex.chain.path,
                items: others(chainCollections),
              },
            ]}
          />
        </div>
      </section>
    </main>
  );
}
