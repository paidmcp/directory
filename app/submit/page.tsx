import { BadgeImage } from "@/components/BadgeImage";
import { CopyButton } from "@/components/CopyButton";
import { JsonLd } from "@/components/JsonLd";
import { ListingBuilder } from "@/components/ListingBuilder";
import { CheckList } from "@/components/ui/CheckList";
import { PageHero } from "@/components/ui/PageHero";
import { StepCards } from "@/components/ui/StepCards";
import { chains } from "@/lib/chains";
import {
  afterMerge,
  beforeSubmit,
  ciChecks,
  listingBadgeCopy,
  submitGuide,
  submitSteps,
} from "@/lib/content/submit";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbSchema } from "@/lib/schema";
import { EXAMPLE_LISTING_ID } from "@/lib/site";

export const metadata = pageMetadata({
  path: "/submit",
  title: submitGuide.metaTitle,
  description: submitGuide.summary,
});

export default function SubmitPage() {
  return (
    <main>
      <JsonLd
        data={[
          breadcrumbSchema([{ name: submitGuide.title, path: "/submit" }]),
        ]}
      />
      <PageHero
        eyebrow="Submit a listing"
        title={
          <>
            List your MCP in <span className="pm-hl">one pull request.</span>
          </>
        }
        lead={submitGuide.lead}
      />

      <section className="pm-section-sm">
        <ListingBuilder
          chains={chains}
          buildDate={new Date().toISOString().slice(0, 10)}
        />
      </section>

      <section className="pm-section-sm border-t border-line bg-surface">
        <div className="pm-wrap flex flex-col gap-6">
          <h2 className="pm-h2">3. Open the pull request</h2>
          <StepCards steps={submitSteps} surface="bg" />
        </div>
      </section>

      <section className="pm-section-sm border-t border-line">
        <div className="pm-wrap grid gap-5 lg:grid-cols-2">
          <div className="pm-card flex flex-col gap-4 p-7">
            <h2 className="pm-h3 text-xl">Before you submit</h2>
            <CheckList
              items={beforeSubmit}
              className="flex flex-col gap-3 text-15 text-muted"
            />
          </div>
          <div className="pm-card flex flex-col gap-4 p-7">
            <h2 className="pm-h3 text-xl">What CI runs on your PR</h2>
            <dl className="flex flex-col gap-3.5 text-sm leading-normal">
              {ciChecks.map((check) => (
                <div key={check.name} className="flex flex-col gap-0.5">
                  <dt className="font-mono text-13 font-medium">
                    {check.name}
                  </dt>
                  <dd className="text-muted">{check.body}</dd>
                </div>
              ))}
            </dl>
            <p className="border-t border-line pt-3.5 text-13 leading-normal text-faint">
              {afterMerge}
            </p>
          </div>
          <div className="pm-card flex flex-col gap-4 p-7 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
              <h2 className="pm-h3 text-xl">{listingBadgeCopy.heading}</h2>
              <BadgeImage id={EXAMPLE_LISTING_ID} />
            </div>
            <p className="max-w-[70ch] text-15 text-muted">
              {listingBadgeCopy.body}
            </p>
            <pre className="pm-code whitespace-pre-wrap break-all">
              {listingBadgeCopy.markdown}
            </pre>
            <div>
              <CopyButton text={listingBadgeCopy.markdown} />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
