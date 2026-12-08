import { FeatureSections } from "@/components/FeatureSections";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/ui/PageHero";
import { TERMS_UPDATED, termsPage, termsSections } from "@/lib/content/terms";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbSchema } from "@/lib/schema";

export const metadata = pageMetadata({
  path: "/terms",
  title: termsPage.metaTitle,
  description: termsPage.summary,
});

export default function TermsPage() {
  return (
    <main>
      <JsonLd
        data={[breadcrumbSchema([{ name: termsPage.title, path: "/terms" }])]}
      />

      <PageHero
        eyebrow={`Last updated ${TERMS_UPDATED}`}
        title={
          <>
            Terms and <span className="pm-hl">listing policy.</span>
          </>
        }
        lead={termsPage.lead}
      />

      <section className="pm-section-sm">
        <div className="pm-wrap max-w-[900px]">
          <FeatureSections sections={termsSections} />
        </div>
      </section>
    </main>
  );
}
