import { describe, expect, it } from "vitest";
import {
  collectionFacts,
  collectionNow,
  collections,
  collectionsNow,
} from "./collections";
import { passedText, statusNotice } from "./content/status";
import { mcps, relatedMcps } from "./directory";
import type { CheckResult, HealthRecord } from "./health.mjs";
import { llmsTxt, markdownFor } from "./markdown";
import { current, NO_HEALTH, statusOf, visible, type Health } from "./status";

const record = (...results: CheckResult[]): HealthRecord => {
  const result = results[results.length - 1];
  const passed = result === "pass";
  return {
    result,
    reason: passed ? null : "could not be reached",
    since: passed ? null : "2026-12-28",
    days: Object.fromEntries(
      results.map((value, index) => [`2026-12-${28 + index}`, value]),
    ),
  };
};

const healthOf = (records: Record<string, HealthRecord>): Health => ({
  checkedAt: "2026-12-30T06:17:00.000Z",
  records,
});

const [first, second, third, fourth] = mcps;
const health = healthOf({
  [first.id]: record("down", "down"),
  [second.id]: record("pass", "down"),
  [third.id]: record("problem", "problem"),
  [fourth.id]: record("down", "pass"),
});

describe("statusOf", () => {
  it("reads each kind of result", () => {
    expect(
      [first, second, third, fourth, mcps[4]].map((m) => statusOf(m, health)),
    ).toEqual(["down", "failing", "problem", "working", "unchecked"]);
  });
});

describe("visible", () => {
  it("leaves out only the listings that are down", () => {
    expect(visible(mcps, health)).toEqual(mcps.slice(1));
    expect(visible(mcps, NO_HEALTH)).toEqual(mcps);
  });
});

describe("current", () => {
  it("ignores results that are too old, so nothing stays hidden", () => {
    expect(current(health, new Date("2026-12-31T00:00:00Z"))).toBe(health);
    expect(current(health, new Date("2027-01-05T00:00:00Z"))).toBe(NO_HEALTH);
  });
});

describe("lists while a listing is down", () => {
  it("leave it out of collections, with counts that match", () => {
    for (const collection of collections) {
      const now = collectionNow(collection, health);
      expect(now.path).toBe(collection.path);
      expect(now.mcps).toEqual(collection.mcps.filter((m) => m !== first));
      if (collection.mcps.includes(first) && now.mcps.length > 0) {
        expect(now.lead).toContain(`${now.mcps.length} paid MCP server`);
      } else if (now.mcps.length > 0) {
        expect(now).toBe(collection);
      }
    }
  });

  it("handle a collection with nothing left", () => {
    const collection = collections[0];
    const allDown = healthOf(
      Object.fromEntries(
        collection.mcps.map((mcp) => [mcp.id, record("down", "down")]),
      ),
    );
    const now = collectionNow(collection, allDown);
    expect(now.mcps).toEqual([]);
    expect(collectionFacts(now)).toBe("No servers up right now");
    expect(
      collectionsNow(collections, allDown).map((c) => c.path),
    ).not.toContain(collection.path);
    const page = markdownFor([collection.kind, collection.slug], allDown) ?? "";
    expect(page).toContain("passes the daily check right now");
    expect(page).not.toMatch(/Infinity|NaN|undefined/);
  });

  it("leave it out of related listings", () => {
    for (const mcp of mcps) {
      expect(relatedMcps(mcp, health)).not.toContain(first);
    }
  });
});

describe("the Markdown pages", () => {
  const link = (id: string) => `/mcp/${id}.md)`;

  it("leave a down listing out of the lists but keep its page", () => {
    expect(llmsTxt(health)).not.toContain(link(first.id));
    expect(llmsTxt(health)).toContain(link(second.id));
    expect(markdownFor([], health)).not.toContain(link(first.id));
    expect(markdownFor(["mcp", first.id], health)).toContain(
      "**Down since 28 Dec 2026.**",
    );
    expect(markdownFor(["mcp", fourth.id], health)).not.toContain("**Down");
  });

  it("list every server's status", () => {
    const page = markdownFor(["status"], health) ?? "";
    const headings = page.match(/^## .+(?= \()/gm);
    expect(headings).toEqual([
      "## Working",
      "## Has a problem",
      "## Down today",
      "## Down",
      "## Not checked yet",
    ]);
    expect(page).toContain("## Down (1)");
    expect(page).toContain("## Down today (1)");
    expect(page).toContain("Last check: 2026-12-30 06:17 UTC.");
    for (const mcp of mcps) expect(page).toContain(link(mcp.id));
  });
});

describe("the wording", () => {
  it("counts the checks that passed", () => {
    expect(passedText(fourth, health)).toBe("1 of 2 daily checks passed");
    expect(passedText(fourth, NO_HEALTH)).toBe("No daily checks yet");
  });

  it("gives a notice only when something is wrong", () => {
    expect(statusNotice(fourth, health)).toBeNull();
    expect(statusNotice(first, NO_HEALTH)).toBeNull();
    expect(statusNotice(second, health)?.title).toBe("Down on the last check");
    expect(statusNotice(third, health)?.body).toContain(
      "this server could not be reached.",
    );
  });
});
