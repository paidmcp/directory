import Link from "next/link";
import { Faq } from "@/components/Faq";
import { FeatureSections } from "@/components/FeatureSections";
import { ArrowRight } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/ui/PageHero";
import {
  compareFaq,
  compareGuide,
  compareSections,
} from "@/lib/content/compare";
import { pageMetadata } from "@/lib/metadata";
import { faqSchema } from "@/lib/schema";

export const metadata = pageMetadata({
  path: "/compare",
  title: compareGuide.metaTitle,
  description: compareGuide.summary,
});

export default function ComparePage() {
  return (
    <main>
      <JsonLd data={[faqSchema(compareFaq)]} />

      <PageHero
        eyebrow="Checked against the published packages"
        title={
          <>
            {compareGuide.headline[0]}{" "}
            <span className="pm-hl">{compareGuide.headline[1]}</span>
          </>
        }
        lead={compareGuide.lead}
      />

      <section className="pm-section-sm">
        <div className="pm-wrap max-w-[900px]">
          <FeatureSections sections={compareSections} />
        </div>
      </section>

      <section className="pm-section border-t border-line bg-surface">
        <div className="pm-wrap flex max-w-[900px] flex-col gap-6">
          <h2 className="pm-h2">Questions</h2>
          <Faq items={compareFaq} />
        </div>
      </section>

      <section className="pm-section-sm border-t border-line">
        <div className="pm-wrap flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/connect" className="pm-arrow">
            Connect and pay
            <ArrowRight />
          </Link>
          <Link href="/setup" className="pm-arrow">
            Setup by app
            <ArrowRight />
          </Link>
        </div>
      </section>
    </main>
  );
}
