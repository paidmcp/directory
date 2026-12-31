import { formatDate, type Mcp } from "../format";
import { HIDE_AFTER_DAYS, REMOVAL_AFTER_DAYS } from "../health.mjs";
import { history, statusOf, type Health, type Status } from "../status";
import type { GuideMeta } from "./types";

export const statusPage: GuideMeta & { lead: string } = {
  metaTitle: "Which paid MCP servers are up",
  title: "Listing status",
  summary:
    "The daily check of every paid MCP server in the directory: which ones work, which have a problem and which are down, with their last 30 days.",
  covers: "which listed servers pass the daily check, and which are down",
  lead: "Every listed server is checked once a day: it has to answer, still offer its listed tools, and ask for payment the way it should.",
};

export const statusRules = [
  `A server that is down ${HIDE_AFTER_DAYS} days in a row leaves the directory's lists. Its own page stays.`,
  "It comes back by itself after the first daily check it passes.",
  `After ${REMOVAL_AFTER_DAYS} days down, we ask its author on GitHub whether it is coming back.`,
];

export const statusLabels: Record<Status, string> = {
  working: "Working",
  problem: "Has a problem",
  failing: "Down today",
  down: "Down",
  unchecked: "Not checked yet",
};

/** The sections of the status page, in order: what works comes first. */
export const statusGroups: { status: Status; note: string }[] = [
  { status: "working", note: "Passed the last daily check." },
  {
    status: "problem",
    note: "They answer, but part of the check fails. Look twice before you pay.",
  },
  {
    status: "failing",
    note: "Down on the last check. Hidden if the next one fails too.",
  },
  { status: "down", note: "Hidden from the directory's lists for now." },
  {
    status: "unchecked",
    note: "Their first result comes with the next check.",
  },
];

/** "28 of 30 daily checks passed" */
export function passedText(mcp: Pick<Mcp, "id">, health: Health): string {
  const days = history(mcp, health);
  if (days.length === 0) return "No daily checks yet";
  const passed = days.filter((day) => day.result === "pass").length;
  return `${passed} of ${days.length} daily ${days.length === 1 ? "check" : "checks"} passed`;
}

/** What is wrong with a listing, for its own page; null when nothing is. */
export function statusNotice(
  mcp: Pick<Mcp, "id">,
  health: Health,
): { title: string; body: string } | null {
  const status = statusOf(mcp, health);
  const record = health.records[mcp.id];
  if (status === "working" || status === "unchecked") return null;
  const since = record.since ? ` since ${formatDate(record.since)}` : "";
  const reason = `On the last daily check, this server ${record.reason ?? "did not pass"}.`;
  if (status === "down") {
    return {
      title: `Down${since}`,
      body: `${reason} It is hidden from the directory's lists until it passes a daily check again.`,
    };
  }
  if (status === "failing") {
    return {
      title: "Down on the last check",
      body: `${reason} If the next check fails too, it leaves the directory's lists.`,
    };
  }
  return {
    title: `Has a problem${since}`,
    body: `${reason} Check what it does before you pay.`,
  };
}
