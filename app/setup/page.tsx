import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/ui/PageHero";
import { setupApps, setupHub, setupPath } from "@/lib/content/setup";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbSchema } from "@/lib/schema";

export const metadata = pageMetadata({
  path: setupPath(),
  title: setupHub.metaTitle,
  description: setupHub.summary,
});

export default function SetupPage() {
  return (
    <main>
      <JsonLd
        data={[breadcrumbSchema([{ name: setupHub.title, path: setupPath() }])]}
      />

      <PageHero
        eyebrow="Setup, app by app"
        title={
          <>
            {setupHub.headline[0]}{" "}
            <span className="pm-hl">{setupHub.headline[1]}</span>
          </>
        }
        lead={setupHub.lead}
      />

      <section className="pm-section-sm">
        <div className="pm-wrap flex flex-col gap-7">
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {setupApps.map((app) => (
              <li key={app.slug} className="flex">
                <Link
                  href={setupPath(app.slug)}
                  className="pm-card pm-card-hover flex w-full flex-col gap-2 p-5.5"
                >
                  <span className="pm-h3 text-xl">{app.name}</span>
                  <span className="text-sm leading-relaxed text-muted">
                    {app.summary}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/connect" className="pm-arrow">
            Using another app? The connect guide covers any MCP client
            <ArrowRight />
          </Link>
        </div>
      </section>
    </main>
  );
}
