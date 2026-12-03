import type { GuideMeta } from "./types";

export const changelogPage: GuideMeta & { lead: string } = {
  metaTitle: "paidmcp-client changelog and release notes",
  title: "Changelog",
  summary:
    "Every paidmcp-client release, newest first: what was added, changed and fixed, and what to do when you update.",
  covers: "every paidmcp-client release",
  lead: "Every release of paidmcp-client, newest first. Each version says what changed in plain words, and what to do when you update. Run npx paidmcp-client@latest to get the newest one.",
};
