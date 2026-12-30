import "server-only";
import type { Mcp } from "./format";
import {
  HISTORY_DAYS,
  isDown,
  isStale,
  parseHealth,
  type CheckResult,
  type HealthRecord,
} from "./health.mjs";

/**
 * The daily check's results, for hiding listings that are down and for
 * /status. The endpoint-health workflow writes them to the health-data branch,
 * and the site reads them from there at run time, so a listing comes and goes
 * without a deploy.
 */

export const HEALTH_SOURCE =
  "https://raw.githubusercontent.com/paidmcp/directory/health-data/health.json";

/** Look for new results at most once an hour. */
export const HEALTH_REVALIDATE = 3_600;

export type Health = {
  /** When the last check ran; null before the first one. */
  checkedAt: string | null;
  records: Record<string, HealthRecord>;
};

/** No results: every listing counts as not checked, and none is hidden. */
export const NO_HEALTH: Health = { checkedAt: null, records: {} };

/** The last results this server read, for when GitHub can't be reached. */
let last = NO_HEALTH;

export async function getHealth(): Promise<Health> {
  try {
    // HEALTH_SOURCE lets a local build read another file.
    const response = await fetch(process.env.HEALTH_SOURCE || HEALTH_SOURCE, {
      next: { revalidate: HEALTH_REVALIDATE },
      signal: AbortSignal.timeout(8_000),
    });
    if (response.ok) {
      const data = parseHealth(await response.json());
      if (data) last = { checkedAt: data.checkedAt, records: data.listings };
    }
  } catch {
    // Offline or GitHub unavailable: keep the last results.
  }
  return current(last, new Date());
}

/** Results too old to trust say nothing about today. */
export function current(health: Health, now: Date): Health {
  if (health.checkedAt === null) return health;
  const data = { checkedAt: health.checkedAt, listings: health.records };
  return isStale(data, now) ? NO_HEALTH : health;
}

/**
 * - working: passed the last check
 * - problem: answers, but fails part of the check
 * - failing: down on the last check, for the first day
 * - down: down for two days or more, so hidden from the lists
 * - unchecked: no result yet
 */
export type Status = "working" | "problem" | "failing" | "down" | "unchecked";

export function statusOf(mcp: Pick<Mcp, "id">, health: Health): Status {
  const record = health.records[mcp.id];
  if (!record) return "unchecked";
  if (record.result === "pass") return "working";
  if (record.result === "problem") return "problem";
  return isDown(record) ? "down" : "failing";
}

/** The listings to show in lists: all but the ones that are down. */
export const visible = (listings: Mcp[], health: Health): Mcp[] =>
  listings.filter((mcp) => statusOf(mcp, health) !== "down");

/** The daily results kept for a listing, oldest first. */
export function history(
  mcp: Pick<Mcp, "id">,
  health: Health,
): { day: string; result: CheckResult }[] {
  return Object.entries(health.records[mcp.id]?.days ?? {})
    .map(([day, result]) => ({ day, result }))
    .sort((a, b) => a.day.localeCompare(b.day))
    .slice(-HISTORY_DAYS);
}
