import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * paidmcp-client's release notes, for /changelog and its feed.
 *
 * CHANGELOG.md in the client repository is the one source. The site reads it
 * from GitHub when it is built (and again daily where the host supports
 * revalidation), and falls back to the copy in lib/client-changelog.md when
 * GitHub cannot be reached, so a build never fails on it.
 */

export const CHANGELOG_SOURCE =
  "https://raw.githubusercontent.com/paidmcp/client/main/CHANGELOG.md";

/** Refresh the release notes at most once a day. */
export const CHANGELOG_REVALIDATE = 86_400;

export type ChangelogSection = { title: string; items: string[] };

export type ChangelogEntry = {
  version: string;
  /** YYYY-MM-DD, when the changelog gives one. */
  date?: string;
  /** The one-line summary under the version heading. */
  summary?: string;
  sections: ChangelogSection[];
};

const VERSION_HEADING =
  /^## v?(\d+\.\d+\.\d+)(?:\s*\((\d{4}-\d{2}-\d{2})\))?\s*$/;

/** The id of a version's block on /changelog, e.g. "v0-5-0". */
export const versionAnchor = (version: string) =>
  `v${version.replaceAll(".", "-")}`;

/** Parse a Keep a Changelog style file: "## 1.2.3 (date)", "### Added", "- item". */
export function parseChangelog(markdown: string): ChangelogEntry[] {
  const entries: ChangelogEntry[] = [];
  let entry: ChangelogEntry | undefined;
  let section: ChangelogSection | undefined;
  let summary: string[] = [];

  const finishSummary = () => {
    if (entry && summary.length > 0 && entry.summary === undefined) {
      entry.summary = summary.join(" ");
    }
    summary = [];
  };

  for (const raw of markdown.split(/\r?\n/)) {
    const line = raw.trimEnd();
    const version = VERSION_HEADING.exec(line);
    if (version) {
      finishSummary();
      entry = { version: version[1], date: version[2], sections: [] };
      entries.push(entry);
      section = undefined;
      continue;
    }
    if (!entry) continue;
    if (line.startsWith("## ")) {
      // A heading that is not a version (such as "Unreleased") ends the entry.
      finishSummary();
      entry = undefined;
      continue;
    }
    if (line.startsWith("### ")) {
      finishSummary();
      section = { title: line.slice(4).trim(), items: [] };
      entry.sections.push(section);
      continue;
    }
    if (line.startsWith("- ")) {
      finishSummary();
      if (!section) {
        section = { title: "Changes", items: [] };
        entry.sections.push(section);
      }
      section.items.push(line.slice(2).trim());
      continue;
    }
    if (line.trim() === "") {
      if (summary.length > 0) finishSummary();
      continue;
    }
    if (/^\s+\S/.test(line) && section && section.items.length > 0) {
      // A wrapped list item.
      section.items[section.items.length - 1] += ` ${line.trim()}`;
      continue;
    }
    if (!section && entry.summary === undefined) summary.push(line.trim());
  }
  finishSummary();
  return entries;
}

function bundledChangelog(): ChangelogEntry[] {
  return parseChangelog(
    readFileSync(join(process.cwd(), "lib", "client-changelog.md"), "utf-8"),
  );
}

const dated = (entries: ChangelogEntry[]) =>
  entries.filter((entry) => entry.date).length;

/**
 * The release notes, newest first: from GitHub, unless the bundled copy is
 * more complete (GitHub unreachable, or the client's main branch is behind
 * the copy, which happens between merging a site change and a client one).
 */
export async function getChangelog(): Promise<ChangelogEntry[]> {
  const bundled = bundledChangelog();
  try {
    const response = await fetch(CHANGELOG_SOURCE, {
      next: { revalidate: CHANGELOG_REVALIDATE },
      signal: AbortSignal.timeout(8_000),
    });
    if (response.ok) {
      const fetched = parseChangelog(await response.text());
      if (fetched.length > 0 && dated(fetched) >= dated(bundled)) {
        return fetched;
      }
    }
  } catch {
    // Offline or GitHub unavailable: use the bundled copy.
  }
  return bundled;
}
