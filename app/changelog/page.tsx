import type { Metadata } from "next";
import Link from "next/link";
import { InlineMarkdown } from "@/components/InlineMarkdown";
import { JsonLd } from "@/components/JsonLd";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { PageHero } from "@/components/ui/PageHero";
import { getChangelog, versionAnchor } from "@/lib/changelog";
import { changelogPage } from "@/lib/content/changelog";
import { formatDate } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbSchema } from "@/lib/schema";
import { GITHUB } from "@/lib/site";

// Next needs a literal here: once a day, as CHANGELOG_REVALIDATE.
export const revalidate = 86400;

const base = pageMetadata({
  path: "/changelog",
  title: changelogPage.metaTitle,
  description: changelogPage.summary,
});

export const metadata: Metadata = {
  ...base,
  alternates: {
    ...base.alternates,
    types: {
      ...base.alternates?.types,
      "application/atom+xml": "/changelog.xml",
    },
  },
};

const NPM = "https://www.npmjs.com/package/paidmcp-client";

export default async function ChangelogPage() {
  const entries = await getChangelog();

  return (
    <main>
      <JsonLd
        data={[breadcrumbSchema([{ name: "Changelog", path: "/changelog" }])]}
      />

      <PageHero
        eyebrow="paidmcp-client"
        title={
          <>
            What changed, <span className="pm-hl">release by release.</span>
          </>
        }
        lead={changelogPage.lead}
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <a href="/changelog.xml" className="pm-link">
            Follow with the Atom feed
          </a>
          <ExternalLink href={`${GITHUB.client}/releases`} className="pm-link">
            GitHub releases
          </ExternalLink>
          <ExternalLink href={NPM} className="pm-link">
            npm
          </ExternalLink>
        </div>
      </PageHero>

      <section className="pm-section-sm">
        <div className="pm-wrap flex max-w-[900px] flex-col">
          {entries.map((entry, index) => (
            <article
              key={entry.version}
              id={versionAnchor(entry.version)}
              aria-labelledby={`${versionAnchor(entry.version)}-title`}
              className="flex scroll-mt-6 flex-col gap-4 border-b border-line py-10 first:pt-0 last:border-b-0"
            >
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <h2
                  id={`${versionAnchor(entry.version)}-title`}
                  className="pm-h3 font-mono text-2xl"
                >
                  <a href={`#${versionAnchor(entry.version)}`}>
                    {entry.version}
                  </a>
                </h2>
                {index === 0 ? (
                  <span className="pm-badge pm-badge-live">Latest</span>
                ) : null}
                {entry.date ? (
                  <time dateTime={entry.date} className="text-sm text-faint">
                    {formatDate(entry.date)}
                  </time>
                ) : null}
              </div>
              {entry.summary ? (
                <p className="pm-h3 max-w-[60ch] text-xl leading-snug">
                  <InlineMarkdown text={entry.summary} />
                </p>
              ) : null}
              {entry.sections.map((section) => (
                <div
                  key={section.title}
                  className={
                    section.title === "Upgrade notes"
                      ? "flex flex-col gap-2 rounded-xl border border-line-2 bg-surface p-4.5"
                      : "flex flex-col gap-2"
                  }
                >
                  <h3 className="pm-eyebrow text-faint">{section.title}</h3>
                  <ul className="flex max-w-[72ch] list-disc flex-col gap-2 pl-5 text-15 leading-relaxed text-muted marker:text-faint">
                    {section.items.map((item) => (
                      <li key={item}>
                        <InlineMarkdown text={item} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
                <ExternalLink
                  href={`${GITHUB.client}/releases/tag/v${entry.version}`}
                  className="pm-link"
                >
                  Release on GitHub
                </ExternalLink>
                <ExternalLink
                  href={`${NPM}/v/${entry.version}`}
                  className="pm-link"
                >
                  {entry.version} on npm
                </ExternalLink>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="pm-section-sm border-t border-line bg-surface">
        <div className="pm-wrap flex flex-wrap items-center justify-between gap-5">
          <p className="max-w-[60ch] text-15 text-muted">
            New to paidmcp-client? See what it does and start free on testnet.
          </p>
          <Link href="/client" className="pm-btn pm-btn-primary">
            paidmcp-client features
          </Link>
        </div>
      </section>
    </main>
  );
}
