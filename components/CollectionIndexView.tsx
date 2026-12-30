import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/ui/PageHero";
import {
  chainCollections,
  collectionFacts,
  collectionsNow,
  tagCollections,
  type Collection,
} from "@/lib/collections";
import { collectionCopy, collectionIndex } from "@/lib/content/collections";
import { breadcrumbSchema } from "@/lib/schema";
import type { Health } from "@/lib/status";

/** /tag or /chain: every topic or chain page, with what each one holds. */
export function CollectionIndexView({
  kind,
  health,
}: {
  kind: Collection["kind"];
  health: Health;
}) {
  const index = collectionIndex[kind];
  const other = collectionIndex[kind === "tag" ? "chain" : "tag"];
  const items = collectionsNow(
    kind === "tag" ? tagCollections : chainCollections,
    health,
  );

  return (
    <main>
      <JsonLd
        data={[breadcrumbSchema([{ name: index.crumb, path: index.path }])]}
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
            <span>{kind}</span>
          </nav>
        }
        title={index.title}
        lead={index.lead}
      />

      <section className="pm-section-sm">
        <div className="pm-wrap flex flex-col gap-7">
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {items.map((collection) => (
              <li key={collection.path} className="flex">
                <Link
                  href={collection.path}
                  className="pm-card pm-card-hover flex w-full flex-col gap-2 p-5.5"
                >
                  <span className="pm-h3 text-xl">{collection.label}</span>
                  <span className="font-mono text-13 text-muted">
                    {collectionFacts(collection)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href={other.path} className="pm-arrow">
              {other.title}
              <ArrowRight />
            </Link>
            <Link href="/connect" className="pm-arrow">
              {collectionCopy.connect}
              <ArrowRight />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
