import { describe, expect, it } from "vitest";
import type { HealthData } from "./health.mjs";
import {
  githubOwner,
  planRemovalIssues,
  type RemovalIssue,
} from "./removal.mjs";

const listing = (id: string, github = "https://github.com/Ann/repo") => ({
  id,
  name: `Server ${id}`,
  author: "Ann",
  github,
});

const TODAY = "2026-12-20";

/** Every listing named here is down since the given day. */
const healthOf = (since: Record<string, string>): HealthData => ({
  checkedAt: `${TODAY}T06:17:00.000Z`,
  listings: Object.fromEntries(
    Object.entries(since).map(([id, day]) => [
      id,
      {
        result: "down" as const,
        reason: "could not be reached",
        since: day,
        days: { "2026-12-19": "down" as const, [TODAY]: "down" as const },
      },
    ]),
  ),
});

const plan = (
  listings: ReturnType<typeof listing>[],
  since: Record<string, string>,
  issues: RemovalIssue[] = [],
) =>
  planRemovalIssues({
    listings,
    health: healthOf(since),
    issues,
    siteUrl: "https://paidmcp.dev",
  });

const issueFrom = (
  body: string,
  state: "open" | "closed" = "open",
  created_at = "2026-12-19T06:20:00Z",
): RemovalIssue => ({ number: 7, state, body, created_at });

describe("planRemovalIssues", () => {
  it("opens one issue per author, with only the listings that are due", () => {
    const { open, update, close } = plan(
      [listing("a"), listing("b"), listing("c")],
      { a: "2026-12-01", b: "2026-12-10", c: "2026-12-11" },
    );
    expect(open).toHaveLength(1);
    expect(open[0].title).toBe("2 listings down for 10 days: Ann");
    expect(open[0].body).toContain("@Ann These listings have");
    expect(open[0].body).toContain("https://paidmcp.dev/mcp/a");
    expect(open[0].body).toContain("| 2026-12-10 | could not be reached |");
    expect(open[0].body).not.toContain("/mcp/c)");
    expect([update, close]).toEqual([[], []]);
  });

  it("mentions nobody when the source link is not on GitHub", () => {
    const { open } = plan([listing("a", "https://example.com/x")], {
      a: "2026-12-01",
    });
    expect(open[0].title).toBe("Listing down for 10 days: Server a");
    expect(open[0].body).not.toContain("@");
  });

  it("leaves an up-to-date issue alone and updates a changed one", () => {
    const listings = [listing("a"), listing("b")];
    const { body } = plan(listings, { a: "2026-12-01" }).open[0];
    expect(plan(listings, { a: "2026-12-01" }, [issueFrom(body)])).toEqual({
      open: [],
      update: [],
      close: [],
    });
    const both = { a: "2026-12-01", b: "2026-12-02" };
    const changed = plan(listings, both, [issueFrom(body)]);
    expect(changed.open).toEqual([]);
    expect(changed.update).toHaveLength(1);
    expect(changed.update[0].body).toContain("/mcp/b)");
  });

  it("closes the issue when nothing in it is due any more", () => {
    const { body } = plan([listing("a")], { a: "2026-12-01" }).open[0];
    expect(plan([listing("a")], {}, [issueFrom(body)]).close).toEqual([
      { number: 7 },
    ]);
  });

  it("does not reopen what a person closed, unless it is a new outage", () => {
    const { body } = plan([listing("a")], { a: "2026-12-01" }).open[0];
    const closed = issueFrom(body, "closed");
    expect(plan([listing("a")], { a: "2026-12-01" }, [closed]).open).toEqual(
      [],
    );
    const old = issueFrom(body, "closed", "2026-11-20T06:20:00Z");
    expect(plan([listing("a")], { a: "2026-12-01" }, [old]).open).toHaveLength(
      1,
    );
  });

  it("never touches issues it did not write", () => {
    expect(plan([], {}, [issueFrom("Something else")]).close).toEqual([]);
  });

  it("keeps listing text from adding mentions or breaking the table", () => {
    const { open } = plan(
      [{ ...listing("a"), name: "x | @someone [y](z)", author: "Ann" }],
      { a: "2026-12-01" },
    );
    expect(open[0].body).not.toContain("@someone");
    expect(open[0].title).not.toContain("@someone");
  });
});

describe("githubOwner", () => {
  it("reads the account from a repository or profile link", () => {
    expect(githubOwner("https://github.com/Ann/repo/tree/main")).toBe("Ann");
    expect(githubOwner("https://github.com/Ann")).toBe("Ann");
    expect(githubOwner("https://github.com.evil.dev/Ann")).toBeNull();
    expect(githubOwner("https://ann.workers.dev")).toBeNull();
  });
});
