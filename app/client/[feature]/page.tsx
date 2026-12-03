import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Faq } from "@/components/Faq";
import { FeatureSections } from "@/components/FeatureSections";
import { ArrowRight } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/ui/PageHero";
import {
  clientFeatures,
  clientPath,
  getClientFeature,
} from "@/lib/content/client";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbSchema, faqSchema } from "@/lib/schema";

// Only the pages in lib/content/client.ts exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return clientFeatures.map((feature) => ({ feature: feature.slug }));
}

type Props = { params: Promise<{ feature: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const feature = getClientFeature((await params).feature);
  if (!feature) return {};
  return pageMetadata({
    path: clientPath(feature.slug),
    title: feature.metaTitle,
    description: feature.summary,
  });
}

export default async function FeaturePage({ params }: Props) {
  const feature = getClientFeature((await params).feature);
  if (!feature) notFound();

  const related = feature.related.flatMap((slug) => {
    const item = getClientFeature(slug);
    return item ? [item] : [];
  });

  return (
    <main>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "paidmcp-client", path: "/client" },
            { name: feature.title, path: clientPath(feature.slug) },
          ]),
          faqSchema(feature.faq),
        ]}
      />

      <PageHero
        eyebrow={
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 normal-case tracking-normal text-faint"
          >
            <Link href="/client" className="pm-link">
              paidmcp-client
            </Link>
            <span aria-hidden="true">/</span>
            <span>{feature.title}</span>
          </nav>
        }
        title={
          <>
            {feature.headline[0]}{" "}
            <span className="pm-hl">{feature.headline[1]}</span>
          </>
        }
        lead={feature.lead}
      />

      <section className="pm-section-sm">
        <div className="pm-wrap max-w-[900px]">
          <FeatureSections sections={feature.sections} />
        </div>
      </section>

      <section className="pm-section border-t border-line bg-surface">
        <div className="pm-wrap flex max-w-[900px] flex-col gap-6">
          <h2 className="pm-h2">Questions</h2>
          <Faq items={feature.faq} />
        </div>
      </section>

      <section className="pm-section-sm border-t border-line">
        <div className="pm-wrap flex flex-col gap-5">
          <h2 className="pm-eyebrow text-faint">Read next</h2>
          <ul className="grid gap-4 md:grid-cols-3">
            {related.map((item) => (
              <li key={item.slug} className="flex">
                <Link
                  href={clientPath(item.slug)}
                  className="pm-card pm-card-hover flex w-full flex-col gap-2 p-5"
                >
                  <span className="pm-h3 text-lg">{item.title}</span>
                  <span className="text-sm leading-relaxed text-muted">
                    {item.summary}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-x-6">
            <Link href="/connect" className="pm-arrow">
              Connect your first paid server
              <ArrowRight />
            </Link>
            <Link href="/#directory" className="pm-arrow">
              Browse paid MCP servers
              <ArrowRight />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
