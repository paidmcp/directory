import Link from "next/link";
import { Faq } from "@/components/Faq";
import { FeatureSections } from "@/components/FeatureSections";
import { ArrowRight } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/ui/PageHero";
import {
  statelessFaq,
  statelessGuide,
  statelessSections,
} from "@/lib/content/stateless";
import { pageMetadata } from "@/lib/metadata";
import { faqSchema } from "@/lib/schema";

export const metadata = pageMetadata({
  path: "/stateless-mcp",
  title: statelessGuide.metaTitle,
  description: statelessGuide.summary,
});

export default function StatelessMcpPage() {
  return (
    <main>
      <JsonLd data={[faqSchema(statelessFaq)]} />

      <PageHero
        eyebrow="MCP revision 2026-07-28, tested"
        title={
          <>
            {statelessGuide.headline[0]}{" "}
            <span className="pm-hl">{statelessGuide.headline[1]}</span>
          </>
        }
        lead={statelessGuide.lead}
      />

      <section className="pm-section-sm">
        <div className="pm-wrap max-w-[900px]">
          <FeatureSections sections={statelessSections} />
        </div>
      </section>

      <section className="pm-section border-t border-line bg-surface">
        <div className="pm-wrap flex max-w-[900px] flex-col gap-6">
          <h2 className="pm-h2">Questions</h2>
          <Faq items={statelessFaq} />
        </div>
      </section>

      <section className="pm-section-sm border-t border-line">
        <div className="pm-wrap flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/build" className="pm-arrow">
            Build a paid server
            <ArrowRight />
          </Link>
          <Link href="/pricing" className="pm-arrow">
            What paid tools cost
            <ArrowRight />
          </Link>
        </div>
      </section>
    </main>
  );
}
