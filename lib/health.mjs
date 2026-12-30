// The daily check's results, kept from one run to the next. Shared by the
// scripts that write them and the site that reads them. Nothing here does I/O.
//
// One record per listing:
//   result     "pass", "problem" (it answers, but fails a check) or "down"
//   reason     why the last check did not pass, in our own words, else null
//   since      the first day of the current run of the same bad result, or null
//   days       the last HISTORY_DAYS results by day (UTC), oldest first

/** A listing leaves the lists after this many failed days in a row. */
export const HIDE_AFTER_DAYS = 2;

/** A listing down for this many days gets a removal issue. */
export const REMOVAL_AFTER_DAYS = 10;

/** How many days of results are kept. */
export const HISTORY_DAYS = 30;

/** Results older than this say nothing about today, so they hide nothing. */
export const STALE_AFTER_DAYS = 3;

/** Above this share of listings down at once, our own check is the suspect. */
export const MAX_DOWN_SHARE = 0.5;

const RESULTS = new Set(["pass", "problem", "down"]);
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86_400_000;

/** Statuses that a working server also gives, to a call it does not like. */
const ANSWERED = new Set([400, 402, 422, 429]);

/**
 * What an HTTP status says about a server that did not do what was asked:
 * "down" when it is missing or broken, "problem" when it did answer the call.
 */
export function resultForStatus(status) {
  return status >= 400 && !ANSWERED.has(status) ? "down" : "problem";
}

const daysBetween = (from, to) =>
  Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);

/**
 * The record after one more check. A second check on the same day replaces the
 * first.
 */
function nextRecord(previous, check, today) {
  const days = Object.entries({ ...previous?.days, [today]: check.result })
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-HISTORY_DAYS);
  if (check.result === "pass") {
    return {
      result: "pass",
      reason: null,
      since: null,
      days: Object.fromEntries(days),
    };
  }
  // The run may be longer than the days kept, so its first day is carried over.
  let since = previous?.result === check.result ? previous.since : null;
  if (!since) {
    since = today;
    for (const [day, result] of [...days].reverse()) {
      if (result !== check.result) break;
      since = day;
    }
  }
  return {
    result: check.result,
    reason: check.reason,
    since,
    days: Object.fromEntries(days),
  };
}

/**
 * Yesterday's data plus today's checks. Listings that were not checked (they
 * left the directory) are dropped. Throws when so many are down at once that
 * the check itself must be at fault, so that a bad run changes nothing.
 */
export function updateHealth(previous, checks, checkedAt) {
  if (checks.length === 0) throw new Error("No check results to record.");
  const down = checks.filter((check) => check.result === "down").length;
  if (down / checks.length > MAX_DOWN_SHARE) {
    throw new Error(
      `${down} of ${checks.length} listings look down at once. That points at this check and not at the servers, so nothing was recorded.`,
    );
  }
  const today = checkedAt.slice(0, 10);
  return {
    checkedAt,
    listings: Object.fromEntries(
      checks.map((check) => [
        check.id,
        nextRecord(previous?.listings?.[check.id], check, today),
      ]),
    ),
  };
}

const isRecord = (record) =>
  RESULTS.has(record?.result) &&
  (record.reason === null || typeof record.reason === "string") &&
  (record.since === null || DAY.test(record.since)) &&
  typeof record.days === "object" &&
  record.days !== null &&
  Object.entries(record.days).every(
    ([day, result]) => DAY.test(day) && RESULTS.has(result),
  );

/** The data in a health.json, without any malformed record; null if unusable. */
export function parseHealth(value) {
  if (
    typeof value?.checkedAt !== "string" ||
    Number.isNaN(Date.parse(value.checkedAt)) ||
    typeof value.listings !== "object" ||
    value.listings === null
  ) {
    return null;
  }
  return {
    checkedAt: value.checkedAt,
    listings: Object.fromEntries(
      Object.entries(value.listings).filter(([, record]) => isRecord(record)),
    ),
  };
}

/** Whether the data is too old to act on. */
export const isStale = (health, now) =>
  now.getTime() - Date.parse(health.checkedAt) > STALE_AFTER_DAYS * DAY_MS;

/** Down on enough days in a row to leave the lists. */
export function isDown(record) {
  if (record?.result !== "down") return false;
  const results = Object.values(record.days).slice(-HIDE_AFTER_DAYS);
  return (
    results.length === HIDE_AFTER_DAYS &&
    results.every((result) => result === "down")
  );
}

/** Down for so long that its removal is due. */
export const isRemovalDue = (record, today) =>
  isDown(record) && daysBetween(record.since, today) >= REMOVAL_AFTER_DAYS;
