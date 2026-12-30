// Opens, updates and closes the issues about listings that have been down for
// long (see lib/removal.mjs). It never removes a listing: that stays a pull
// request that a person reviews.
//
// Usage:
//   GITHUB_TOKEN=... GITHUB_REPOSITORY=owner/repo \
//     node scripts/removal-issues.mjs health.json
//   --dry-run   only print what would be done (no token needed)

import fs from "node:fs";
import { parseHealth, REMOVAL_AFTER_DAYS } from "../lib/health.mjs";
import { planRemovalIssues, REMOVAL_LABEL } from "../lib/removal.mjs";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const healthFile = args.find((arg) => !arg.startsWith("--"));
const { GITHUB_TOKEN, GITHUB_REPOSITORY = "paidmcp/directory" } = process.env;
const api = `${process.env.GITHUB_API_URL ?? "https://api.github.com"}/repos/${GITHUB_REPOSITORY}`;

async function github(method, path, body) {
  const response = await fetch(`${api}${path}`, {
    method,
    headers: {
      Accept: "application/vnd.github+json",
      ...(GITHUB_TOKEN ? { Authorization: `Bearer ${GITHUB_TOKEN}` } : {}),
    },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) {
    throw new Error(`GitHub ${method} ${path}: HTTP ${response.status}`);
  }
  return response.json();
}

async function labelledIssues() {
  const issues = [];
  for (let page = 1; ; page += 1) {
    const batch = await github(
      "GET",
      `/issues?labels=${REMOVAL_LABEL}&state=all&per_page=100&page=${page}`,
    );
    issues.push(...batch);
    if (batch.length < 100) return issues;
  }
}

const health =
  healthFile && parseHealth(JSON.parse(fs.readFileSync(healthFile, "utf8")));
if (!health) {
  console.error("Usage: removal-issues.mjs <health.json> [--dry-run]");
  process.exit(2);
}

const plan = planRemovalIssues({
  listings: JSON.parse(fs.readFileSync("directory.json", "utf8")).mcps,
  health,
  issues: dryRun && !GITHUB_TOKEN ? [] : await labelledIssues(),
  siteUrl: "https://paidmcp.dev",
});

if (dryRun) {
  console.log(JSON.stringify(plan, null, 2));
} else {
  for (const issue of plan.open) {
    // GitHub creates the label with the first issue that carries it.
    const { number } = await github("POST", "/issues", {
      ...issue,
      labels: [REMOVAL_LABEL],
    });
    console.log(`Opened #${number}: ${issue.title}`);
  }
  for (const { number, body } of plan.update) {
    await github("PATCH", `/issues/${number}`, { body });
    console.log(`Updated #${number}`);
  }
  for (const { number } of plan.close) {
    await github("POST", `/issues/${number}/comments`, {
      body: `None of these listings has been down for ${REMOVAL_AFTER_DAYS} days or more any longer, so this is resolved.`,
    });
    await github("PATCH", `/issues/${number}`, {
      state: "closed",
      state_reason: "completed",
    });
    console.log(`Closed #${number}`);
  }
}
