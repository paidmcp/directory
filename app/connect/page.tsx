import { CapSimulator } from "@/components/CapSimulator";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { PathSwitcher } from "@/components/PathSwitcher";
import { PageHero } from "@/components/ui/PageHero";
import { PriceRow } from "@/components/ui/PriceRow";
import { StepList } from "@/components/ui/StepList";
import { CAP_SETTINGS } from "@/lib/caps";
import {
  agentSteps,
  connectFaq,
  connectGuide,
  manualSteps,
} from "@/lib/content/connect";
import { usd } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";
import { faqSchema } from "@/lib/schema";
import { EXAMPLE_SERVER, SKILL_COMMAND } from "@/lib/site";

export const metadata = pageMetadata({
  path: "/connect",
  title: connectGuide.metaTitle,
  description: connectGuide.summary,
});

const agentFiles = [
  {
    href: "/llms.txt",
    body: "A short map of the site for coding agents: what PaidMCP is, how to connect and where the data lives.",
  },
  {
    href: "/connect.md",
    body: "Any page as Markdown: add .md to its URL, or send Accept: text/markdown. The whole site in one file is at /llms-full.txt.",
  },
  {
    href: "/directory.json",
    body: "Every listing, tool and price as JSON. It is the same source the site is built from.",
  },
];

export default function ConnectPage() {
  const manual = <StepList steps={manualSteps(EXAMPLE_SERVER)} />;

  return (
    <main>
      <JsonLd data={[faqSchema(connectFaq)]} />

      <PageHero
        eyebrow="Connect and pay"
        title={
          <>
            Give your agent a budget.{" "}
            <span className="pm-hl">Start free on testnet.</span>
          </>
        }
        lead={connectGuide.lead}
      />

      <section className="pm-section-sm">
        <div className="pm-wrap flex flex-wrap items-start gap-x-14 gap-y-10">
          <div className="min-w-0 flex-[999_1_560px]">
            {SKILL_COMMAND ? (
              <PathSwitcher
                manual={manual}
                agent={<StepList steps={agentSteps(SKILL_COMMAND)} />}
              />
            ) : (
              manual
            )}
          </div>

          <aside className="min-w-0 flex-[1_1_340px] lg:sticky lg:top-6">
            <div className="pm-card flex flex-col gap-4 p-5.5">
              <div className="flex flex-col gap-1.5">
                <h2 className="pm-h3 text-xl">Your spend guardrails</h2>
                <p className="text-sm text-muted">
                  The defaults in ~/.paidmcp/config.json. Change any of them.
                </p>
              </div>
              <ul className="flex flex-col gap-2.5">
                {CAP_SETTINGS.map((cap) => (
                  <li key={cap.key}>
                    <PriceRow name={cap.key} price={usd(cap.value)} muted />
                  </li>
                ))}
              </ul>
              <CapSimulator />
            </div>
          </aside>
        </div>
      </section>

      <section className="pm-section-sm border-t border-line bg-surface">
        <div className="pm-wrap flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h2 className="pm-h2">Built to be read by agents</h2>
            <p className="max-w-[60ch] text-15 text-muted">
              The same directory, without the HTML. Point an agent at any of
              these.
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {agentFiles.map((file) => (
              <a
                key={file.href}
                href={file.href}
                className="pm-card pm-card-hover flex flex-col gap-2.5 bg-bg p-5.5"
              >
                <span className="font-mono text-15 font-medium text-accent">
                  {file.href}
                </span>
                <span className="text-sm leading-normal text-muted">
                  {file.body}
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="pm-section-sm border-t border-line">
        <div className="pm-wrap flex flex-wrap gap-x-16 gap-y-6">
          <div className="flex flex-[1_1_260px] flex-col gap-2">
            <h2 className="pm-h2">If something stops a call</h2>
            <p className="text-15 text-muted">
              It is almost always a guardrail doing its job.
            </p>
          </div>
          <div className="min-w-0 flex-[999_1_520px]">
            <Faq items={connectFaq} />
          </div>
        </div>
      </section>
    </main>
  );
}
