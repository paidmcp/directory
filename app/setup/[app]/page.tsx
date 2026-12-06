import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Faq } from "@/components/Faq";
import { FeatureSections } from "@/components/FeatureSections";
import { ArrowRight } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/ui/PageHero";
import {
  getSetupApp,
  setupApps,
  setupHub,
  setupPath,
} from "@/lib/content/setup";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbSchema, faqSchema } from "@/lib/schema";

// Only the apps in lib/content/setup.ts have a page; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return setupApps.map((app) => ({ app: app.slug }));
}

type Props = { params: Promise<{ app: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const app = getSetupApp((await params).app);
  if (!app) return {};
  return pageMetadata({
    path: setupPath(app.slug),
    title: app.metaTitle,
    description: app.summary,
  });
}

export default async function SetupAppPage({ params }: Props) {
  const app = getSetupApp((await params).app);
  if (!app) notFound();
  const others = setupApps.filter((other) => other.slug !== app.slug);

  return (
    <main>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: setupHub.title, path: setupPath() },
            { name: app.name, path: setupPath(app.slug) },
          ]),
          faqSchema(app.faq),
        ]}
      />

      <PageHero
        eyebrow={
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 normal-case tracking-normal text-faint"
          >
            <Link href={setupPath()} className="pm-link">
              Setup
            </Link>
            <span aria-hidden="true">/</span>
            <span>{app.name}</span>
          </nav>
        }
        title={
          <>
            {app.headline[0]} <span className="pm-hl">{app.headline[1]}</span>
          </>
        }
        lead={app.lead}
      />

      <section className="pm-section-sm">
        <div className="pm-wrap max-w-[900px]">
          <FeatureSections sections={app.sections} />
        </div>
      </section>

      <section className="pm-section border-t border-line bg-surface">
        <div className="pm-wrap flex max-w-[900px] flex-col gap-6">
          <h2 className="pm-h2">Questions</h2>
          <Faq items={app.faq} />
        </div>
      </section>

      <section className="pm-section-sm border-t border-line">
        <div className="pm-wrap flex flex-col gap-5">
          <h2 className="pm-eyebrow text-faint">Other apps</h2>
          <ul className="flex flex-wrap gap-2.5">
            {others.map((other) => (
              <li key={other.slug}>
                <Link href={setupPath(other.slug)} className="pm-chip">
                  {other.name}
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-x-6">
            <Link href="/connect" className="pm-arrow">
              The full connect guide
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
