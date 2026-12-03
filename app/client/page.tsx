import Link from "next/link";
import { Faq } from "@/components/Faq";
import { FeatureSections } from "@/components/FeatureSections";
import { ArrowRight } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { PageHero } from "@/components/ui/PageHero";
import { StepList } from "@/components/ui/StepList";
import { getChangelog, versionAnchor } from "@/lib/changelog";
import {
  clientFeatures,
  clientHub,
  clientPath,
  featureMenu,
} from "@/lib/content/client";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbSchema, clientAppSchema, faqSchema } from "@/lib/schema";
import { GITHUB } from "@/lib/site";

export const metadata = pageMetadata({
  path: "/client",
  title: clientHub.metaTitle,
  description: clientHub.summary,
});

export default async function ClientPage() {
  const [latest] = await getChangelog();

  return (
    <main>
      <JsonLd
        data={[
          clientAppSchema({
            description: clientHub.summary,
            version: latest?.version,
            features: clientFeatures.map((feature) => feature.summary),
          }),
          breadcrumbSchema([{ name: "paidmcp-client", path: "/client" }]),
          faqSchema(clientHub.faq),
        ]}
      />

      <PageHero
        eyebrow="paidmcp-client"
        title={
          <>
            {clientHub.headline[0]}{" "}
            <span className="pm-hl">{clientHub.headline[1]}</span>
          </>
        }
        lead={clientHub.lead}
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a href="#start" className="pm-btn pm-btn-primary">
            Start in test mode
          </a>
          {latest ? (
            <Link
              href={`/changelog#${versionAnchor(latest.version)}`}
              className="pm-arrow text-sm"
            >
              What&apos;s new in {latest.version}
              <ArrowRight />
            </Link>
          ) : null}
        </div>
      </PageHero>

      <section className="pm-section-sm">
        <div className="pm-wrap flex flex-col gap-10">
          {featureMenu.map((group) => (
            <div key={group.id} className="flex flex-col gap-4">
              <h2 className="pm-eyebrow text-faint">{group.label}</h2>
              <ul
                className={`grid gap-4 sm:grid-cols-2 ${group.links.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}
              >
                {group.links.map((link) => {
                  const feature = clientFeatures.find(
                    (item) => clientPath(item.slug) === link.href,
                  );
                  return (
                    <li key={link.href} className="flex">
                      <Link
                        href={link.href}
                        className="pm-card pm-card-hover flex w-full flex-col gap-2 p-5"
                      >
                        <span className="pm-h3 text-lg">{link.label}</span>
                        <span className="text-sm leading-relaxed text-muted">
                          {feature?.summary}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="pm-section border-t border-line bg-surface">
        <div className="pm-wrap max-w-[900px]">
          <FeatureSections sections={[clientHub.why]} />
        </div>
      </section>

      <section id="start" className="pm-section border-t border-line">
        <div className="pm-wrap flex flex-col gap-8">
          <h2 className="pm-h2">Start in test mode</h2>
          <StepList steps={clientHub.start} />
        </div>
      </section>

      <section className="pm-section border-t border-line bg-surface">
        <div className="pm-wrap flex flex-col gap-6">
          <h2 className="pm-h2">Questions</h2>
          <Faq items={clientHub.faq} />
          <p className="text-sm text-muted">
            Source, issues and the full reference are on{" "}
            <ExternalLink href={GITHUB.client} className="pm-link">
              GitHub
            </ExternalLink>
            .
          </p>
        </div>
      </section>
    </main>
  );
}
