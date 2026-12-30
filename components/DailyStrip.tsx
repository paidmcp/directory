import { formatDate } from "@/lib/format";
import { HISTORY_DAYS, type CheckResult } from "@/lib/health.mjs";

/** Height as well as color tells the results apart. */
const bars: Record<CheckResult, string> = {
  pass: "h-5 bg-accent",
  problem: "h-3 border border-warn bg-warn-soft",
  down: "h-1.5 bg-warn",
};

const words: Record<CheckResult, string> = {
  pass: "passed",
  problem: "had a problem",
  down: "down",
};

/** One bar per day for the last 30 days, today on the right. */
export function DailyStrip({
  days,
  label,
}: {
  days: { day: string; result: CheckResult }[];
  /** What the strip says, for people who can't see it. */
  label: string;
}) {
  const missing = Math.max(0, HISTORY_DAYS - days.length);
  return (
    <div role="img" aria-label={label} className="flex h-5 items-end gap-0.5">
      {Array.from({ length: missing }, (_, index) => (
        <span key={index} className="h-px w-1.5 bg-line-2" />
      ))}
      {days.map(({ day, result }) => (
        <span
          key={day}
          title={`${formatDate(day)}: ${words[result]}`}
          className={`w-1.5 rounded-[1px] ${bars[result]}`}
        />
      ))}
    </div>
  );
}

/** What the bars mean, for the top of a page with strips. */
export function DailyStripKey() {
  return (
    <ul className="flex flex-wrap items-end gap-x-5 gap-y-2 text-13 text-muted">
      {(["pass", "problem", "down"] as const).map((result) => (
        <li key={result} className="flex items-end gap-2">
          <span
            aria-hidden="true"
            className={`mb-0.5 w-1.5 rounded-[1px] ${bars[result]}`}
          />
          {words[result]}
        </li>
      ))}
    </ul>
  );
}
