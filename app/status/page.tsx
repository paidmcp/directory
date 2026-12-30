import Link from "next/link";
import { DailyStrip, DailyStripKey } from "@/components/DailyStrip";
import { JsonLd } from "@/components/JsonLd";
import { CheckList } from "@/components/ui/CheckList";
import { PageHero } from "@/components/ui/PageHero";
import {
  passedText,
  statusGroups,
  statusLabels,
  statusPage,
  statusRules,
} from "@/lib/content/status";
import { mcps } from "@/lib/directory";
import { formatDate, mcpPath } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbSchema } from "@/lib/schema";
import { getHealth, history, statusOf } from "@/lib/status";

// Next needs a literal here: once an hour, as HEALTH_REVALIDATE.
export const revalidate = 3600;

export const metadata = pageMetadata({
  path: "/status",
  title: statusPage.metaTitle,
  description: statusPage.summary,
});

export default async function StatusPage() {
  const health = await getHealth();
  const groups = statusGroups
    .map((group) => ({
      ...group,
      listings: mcps.filter((mcp) => statusOf(mcp, health) === group.status),
    }))
    .filter((group) => group.listings.length > 0);

  return (
    <main>
      <JsonLd
        data={[breadcrumbSchema([{ name: statusPage.title, path: "/status" }])]}
      />

      <PageHero
        eyebrow={
          health.checkedAt
            ? `Last check ${formatDate(health.checkedAt.slice(0, 10))}, ${health.checkedAt.slice(11, 16)} UTC`
            : "Checked every day"
        }
        title={
          <>
            Which servers are up, <span className="pm-hl">checked daily.</span>
          </>
        }
        lead={statusPage.lead}
      >
        <dl className="flex flex-wrap gap-x-9 gap-y-3 text-sm">
          {groups.map((group) => (
            <div key={group.status} className="flex flex-col gap-0.5">
              <dt className="pm-eyebrow text-faint">
                {statusLabels[group.status]}
              </dt>
              <dd className="font-medium">
                <a href={`#${group.status}`} className="pm-link">
                  {group.listings.length}
                </a>
              </dd>
            </div>
          ))}
        </dl>
        <CheckList
          items={statusRules}
          className="flex max-w-[760px] flex-col gap-2.5 text-sm text-muted"
        />
      </PageHero>

      <div className="pm-section-sm">
        <div className="pm-wrap flex flex-col gap-12">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <p className="text-sm text-muted">
              One bar per day for the last 30 days, the latest on the right.
            </p>
            <DailyStripKey />
          </div>
          {groups.map((group) => (
            <section
              key={group.status}
              id={group.status}
              aria-labelledby={`${group.status}-heading`}
              className="flex flex-col gap-4"
            >
              <div className="flex flex-col gap-1">
                <h2 id={`${group.status}-heading`} className="pm-h3 text-2xl">
                  {statusLabels[group.status]}{" "}
                  <span className="font-mono text-base text-faint">
                    {group.listings.length}
                  </span>
                </h2>
                <p className="text-sm text-muted">{group.note}</p>
              </div>
              <ul className="flex flex-col border-t border-line">
                {group.listings.map((mcp) => {
                  const record = health.records[mcp.id];
                  return (
                    <li
                      key={mcp.id}
                      id={mcp.id}
                      className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2.5 border-b border-line py-3.5 target:bg-surface"
                    >
                      <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-0.5">
                        <Link
                          href={mcpPath(mcp.id)}
                          className="break-words font-medium hover:text-accent"
                        >
                          {mcp.name}
                        </Link>
                        {record?.since ? (
                          <span className="text-13 text-muted">
                            Since {formatDate(record.since)}: {record.reason}
                          </span>
                        ) : null}
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <DailyStrip
                          days={history(mcp, health)}
                          label={passedText(mcp, health)}
                        />
                        <span
                          aria-hidden="true"
                          className="font-mono text-xs text-faint"
                        >
                          {passedText(mcp, health)}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
