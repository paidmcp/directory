import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import {
  BuildPriceProvider,
  EarningsCalculator,
  PricedToolCode,
} from "@/components/BuildPlayground";
import { CheckList } from "@/components/ui/CheckList";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { PageHero } from "@/components/ui/PageHero";
import { StepCards } from "@/components/ui/StepCards";
import {
  buildGuide,
  buildSteps,
  pricingLink,
  securityNotice,
  templateHandles,
} from "@/lib/content/build";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbSchema } from "@/lib/schema";
import { GITHUB } from "@/lib/site";

export const metadata = pageMetadata({
  path: "/build",
  title: buildGuide.metaTitle,
  description: buildGuide.summary,
});

export default function BuildPage() {
  return (
    <main>
      <JsonLd
        data={[breadcrumbSchema([{ name: buildGuide.title, path: "/build" }])]}
      />
      <BuildPriceProvider>
        <PageHero
          size="display"
          eyebrow="Build, open source, MIT"
          title={
            <>
              MCP servers that <span className="pm-hl">get paid per call.</span>
            </>
          }
          lead={buildGuide.lead}
          aside={<PricedToolCode />}
        >
          <div className="flex flex-wrap gap-x-3 gap-y-2.5">
            <ExternalLink
              href={GITHUB.template}
              className="pm-btn pm-btn-primary"
            >
              View the template
            </ExternalLink>
            <ExternalLink href={GITHUB.examples} className="pm-btn">
              See example servers
            </ExternalLink>
          </div>
        </PageHero>

        <section className="pm-section">
          <div className="pm-wrap flex flex-col gap-7">
            <div className="flex flex-col gap-2">
              <h2 className="pm-h2">From one command to first paid call</h2>
              <p className="max-w-[60ch] text-15 text-muted">
                {buildGuide.requires}
              </p>
            </div>
            <StepCards steps={buildSteps} />
            <Link href={pricingLink.href} className="pm-arrow">
              {pricingLink.label}
              <ArrowRight />
            </Link>
          </div>
        </section>

        <section className="pm-section border-t border-line bg-surface">
          <div className="pm-wrap flex flex-wrap items-start gap-x-14 gap-y-10">
            <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-5">
              <div className="flex flex-col gap-2">
                <h2 className="pm-h2">
                  The payment edge cases are already handled
                </h2>
                <p className="max-w-[56ch] text-15 text-muted">
                  You write the tool. The template takes care of the parts that
                  lose money when they go wrong.
                </p>
              </div>
              <CheckList
                items={templateHandles}
                className="grid gap-x-8 gap-y-4 text-sm leading-normal text-muted sm:grid-cols-2"
              />
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5 rounded-xl border border-warn bg-warn-soft px-4.5 py-4">
                <span className="pm-badge pm-badge-warn">Security notice</span>
                <p className="flex-[1_1_280px] text-sm leading-normal">
                  {securityNotice.text}{" "}
                  <ExternalLink href={securityNotice.href} className="pm-link">
                    {securityNotice.linkLabel}
                  </ExternalLink>
                </p>
              </div>
            </div>
            <aside className="min-w-0 flex-[1_1_340px]">
              <EarningsCalculator />
            </aside>
          </div>
        </section>
      </BuildPriceProvider>

      <section className="pm-section border-t border-line">
        <div className="pm-wrap flex flex-wrap items-center justify-between gap-x-10 gap-y-5">
          <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-2">
            <h2 className="pm-h2">Server running? Put it where agents look.</h2>
            <p className="max-w-[56ch] text-15 text-muted">
              A listing is one pull request. CI checks your endpoint and tells
              you exactly what to fix.
            </p>
          </div>
          <Link href="/submit" className="pm-btn pm-btn-primary">
            Submit your listing
          </Link>
        </div>
      </section>
    </main>
  );
}
