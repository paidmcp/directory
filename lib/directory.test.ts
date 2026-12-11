import { describe, expect, it } from "vitest";
import data from "../directory.json";
import { exampleMcps, liveMcps, mcps } from "./directory";
import { isLive, type Mcp } from "./format";

describe("listing order", () => {
  it("shows live listings first, newest first, then the examples", () => {
    expect(mcps).toEqual([...liveMcps, ...exampleMcps]);
    const dates = liveMcps.map((mcp) => mcp.addedAt);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it("puts the listing added later to directory.json first on the same day", () => {
    const fileOrder = (data.mcps as Mcp[]).filter(isLive).map((m) => m.id);
    for (let i = 1; i < liveMcps.length; i++) {
      const [newer, older] = [liveMcps[i - 1], liveMcps[i]];
      if (newer.addedAt !== older.addedAt) continue;
      expect(fileOrder.indexOf(newer.id)).toBeGreaterThan(
        fileOrder.indexOf(older.id),
      );
    }
  });

  it("keeps the examples in file order", () => {
    const fileOrder = (data.mcps as Mcp[])
      .filter((mcp) => !isLive(mcp))
      .map((mcp) => mcp.id);
    expect(exampleMcps.map((mcp) => mcp.id)).toEqual(fileOrder);
  });
});
