// The issues that ask authors about listings that have been down for long.
// One issue per author, so a server with many listings gets one message.
// Nothing here does I/O; scripts/removal-issues.mjs does.

import { isRemovalDue, REMOVAL_AFTER_DAYS } from "./health.mjs";

export const REMOVAL_LABEL = "listing-down";

/** The GitHub account a listing's source link belongs to, or null. */
export function githubOwner(url) {
  const match = /^https:\/\/github\.com\/([A-Za-z0-9-]{1,39})(?:\/|$)/.exec(
    url,
  );
  return match ? match[1] : null;
}

/** Who a listing belongs to: its GitHub account, else its author's name. */
const ownerKey = (mcp) =>
  githubOwner(mcp.github)?.toLowerCase() ?? `author ${mcp.author}`;

const marker = (key) =>
  `<!-- listing-down:${encodeURIComponent(key).replaceAll("-", "%2D")} -->`;

const cell = (text) =>
  text
    .replace(/[|<>@`[\]\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

function issueBody(key, owner, listings, siteUrl) {
  const rows = listings.map(
    ({ mcp, record }) =>
      `| [${cell(mcp.name)}](${siteUrl}/mcp/${mcp.id}) | ${record.since} | ${cell(record.reason ?? "")} |`,
  );
  const one = listings.length === 1;
  return [
    marker(key),
    `${owner ? `@${owner} ` : ""}${one ? "This listing has" : "These listings have"} failed the daily check for ${REMOVAL_AFTER_DAYS} days or more, so ${one ? "it is" : "they are"} hidden from the directory's lists.`,
    [
      "| Listing | Down since | Last check: this server |",
      "| --- | --- | --- |",
      ...rows,
    ].join("\n"),
    `- **Coming back?** Nothing to do here. The first daily check that passes puts a listing back, and this issue closes once ${one ? "it is" : "all of them are"} up.`,
    "- **Moved?** Open a pull request that changes the `endpoint` in `directory.json`.",
    `- **Gone for good?** Say so here and we'll remove ${one ? "it" : "them"}. Listings that stay down are removed.`,
    `Every listing's daily results: ${siteUrl}/status`,
  ].join("\n\n");
}

/**
 * What to do with the issues, given the ones with REMOVAL_LABEL (open and
 * closed): which to open, update or close. An issue that a person closed while
 * the listings are still down is not opened again.
 */
export function planRemovalIssues({ listings, health, issues, siteUrl }) {
  const today = health.checkedAt.slice(0, 10);
  const due = new Map();
  for (const mcp of listings) {
    const record = health.listings[mcp.id];
    if (!record || !isRemovalDue(record, today)) continue;
    const key = ownerKey(mcp);
    due.set(key, [...(due.get(key) ?? []), { mcp, record }]);
  }

  const plan = { open: [], update: [], close: [] };
  const handled = new Set();
  for (const [key, group] of due) {
    const own = issues.filter((issue) => issue.body?.includes(marker(key)));
    const current = own.find((issue) => issue.state === "open");
    const owner = githubOwner(group[0].mcp.github);
    const body = issueBody(key, owner, group, siteUrl);
    if (current) {
      handled.add(current.number);
      if (current.body !== body) {
        plan.update.push({ number: current.number, body });
      }
      continue;
    }
    // Only listings that went down after the last issue are news.
    const lastOpened = own
      .map((issue) => issue.created_at.slice(0, 10))
      .sort()
      .at(-1);
    if (lastOpened && group.every(({ record }) => record.since <= lastOpened)) {
      continue;
    }
    const names = group.map(({ mcp }) => cell(mcp.name));
    plan.open.push({
      title:
        names.length === 1
          ? `Listing down for ${REMOVAL_AFTER_DAYS} days: ${names[0]}`
          : `${names.length} listings down for ${REMOVAL_AFTER_DAYS} days: ${cell(group[0].mcp.author)}`,
      body,
    });
  }
  for (const issue of issues) {
    if (
      issue.state === "open" &&
      !handled.has(issue.number) &&
      issue.body?.includes("<!-- listing-down:")
    ) {
      plan.close.push({ number: issue.number });
    }
  }
  return plan;
}
