import { describe, expect, it } from "vitest";
import {
  HISTORY_DAYS,
  isDown,
  isRemovalDue,
  isStale,
  parseHealth,
  resultForStatus,
  updateHealth,
  type CheckResult,
  type HealthData,
} from "./health.mjs";

const at = (day: string) => `${day}T06:17:00.000Z`;
const dayAfter = (start: string, days: number) =>
  new Date(Date.parse(start) + days * 86_400_000).toISOString().slice(0, 10);

/** One listing checked on consecutive days, next to one that always passes. */
function run(results: CheckResult[], start = "2026-12-01"): HealthData {
  let health: HealthData | null = null;
  results.forEach((result, index) => {
    health = updateHealth(
      health,
      [
        { id: "a", result, reason: result === "pass" ? null : "is broken" },
        { id: "ok", result: "pass", reason: null },
      ],
      at(dayAfter(start, index)),
    );
  });
  return health!;
}

describe("updateHealth", () => {
  it("keeps when a listing went down, and forgets it on the first pass", () => {
    const down = run(["pass", "down", "down"]).listings.a;
    expect(down).toMatchObject({ result: "down", since: "2026-12-02" });
    expect(run(["down", "down", "pass"]).listings.a).toMatchObject({
      result: "pass",
      since: null,
      reason: null,
    });
  });

  it("starts a new count when a problem turns into down", () => {
    expect(run(["problem", "problem", "down"]).listings.a.since).toBe(
      "2026-12-03",
    );
  });

  it("lets a second check on the same day replace the first", () => {
    const first = run(["down", "down"]);
    const recovered = updateHealth(
      first,
      [
        { id: "a", result: "pass", reason: null },
        { id: "ok", result: "pass", reason: null },
      ],
      at("2026-12-02"),
    );
    expect(recovered.listings.a.days).toEqual({
      "2026-12-01": "down",
      "2026-12-02": "pass",
    });
    // Down again that same day: it never had a day on which it passed.
    const again = updateHealth(
      recovered,
      [
        { id: "a", result: "down", reason: "is broken" },
        { id: "ok", result: "pass", reason: null },
      ],
      at("2026-12-02"),
    );
    expect(again.listings.a.since).toBe("2026-12-01");
  });

  it("keeps a limited history but not a shorter down time", () => {
    const record = run(Array(HISTORY_DAYS + 5).fill("down")).listings.a;
    expect(Object.keys(record.days)).toHaveLength(HISTORY_DAYS);
    expect(record.since).toBe("2026-12-01");
  });

  it("drops listings that left the directory", () => {
    const next = updateHealth(
      run(["pass"]),
      [{ id: "ok", result: "pass", reason: null }],
      at("2026-12-02"),
    );
    expect(Object.keys(next.listings)).toEqual(["ok"]);
  });

  it("records nothing when most listings are down at once", () => {
    const checks = ["a", "b", "c"].map((id, index) => ({
      id,
      result: index < 2 ? ("down" as const) : ("pass" as const),
      reason: null,
    }));
    expect(() => updateHealth(null, checks, at("2026-12-01"))).toThrow(
      /nothing was recorded/,
    );
    expect(() => updateHealth(null, [], at("2026-12-01"))).toThrow();
  });
});

describe("isDown", () => {
  it("needs two failed days in a row", () => {
    expect(isDown(run(["pass", "down"]).listings.a)).toBe(false);
    expect(isDown(run(["down"]).listings.a)).toBe(false);
    expect(isDown(run(["pass", "down", "down"]).listings.a)).toBe(true);
    expect(isDown(run(["down", "down", "pass"]).listings.a)).toBe(false);
    expect(isDown(undefined)).toBe(false);
  });

  it("is never true for a listing that only has a problem", () => {
    expect(isDown(run(Array(12).fill("problem")).listings.a)).toBe(false);
  });
});

describe("isRemovalDue", () => {
  it("starts ten days after the listing went down", () => {
    const { listings } = run(["down", "down"]);
    expect(isRemovalDue(listings.a, "2026-12-10")).toBe(false);
    expect(isRemovalDue(listings.a, "2026-12-11")).toBe(true);
  });
});

describe("parseHealth", () => {
  it("reads what updateHealth writes", () => {
    const health = run(["pass", "problem", "down"]);
    expect(parseHealth(JSON.parse(JSON.stringify(health)))).toEqual(health);
  });

  it("drops malformed records and refuses anything else", () => {
    const health = run(["pass"]);
    expect(
      parseHealth({
        ...health,
        listings: { ...health.listings, bad: { result: "??" }, worse: null },
      }),
    ).toEqual(health);
    for (const value of [null, "x", {}, { checkedAt: "soon", listings: {} }]) {
      expect(parseHealth(value)).toBeNull();
    }
  });
});

describe("isStale", () => {
  it("is true once no check has run for three days", () => {
    const health = run(["pass"]);
    expect(isStale(health, new Date("2026-12-04T00:00:00Z"))).toBe(false);
    expect(isStale(health, new Date("2026-12-04T07:00:00Z"))).toBe(true);
  });
});

describe("resultForStatus", () => {
  it("tells a broken server from one that answered the call", () => {
    for (const status of [404, 409, 500, 503]) {
      expect(resultForStatus(status), String(status)).toBe("down");
    }
    for (const status of [200, 400, 422, 429]) {
      expect(resultForStatus(status), String(status)).toBe("problem");
    }
  });
});
