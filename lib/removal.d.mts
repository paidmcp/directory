import type { HealthData } from "./health.mjs";

export type RemovalIssue = {
  number: number;
  state: "open" | "closed";
  body: string | null;
  created_at: string;
};

export declare const REMOVAL_LABEL: string;

export declare function githubOwner(url: string): string | null;

export declare function planRemovalIssues(input: {
  listings: { id: string; name: string; author: string; github: string }[];
  health: HealthData;
  issues: RemovalIssue[];
  siteUrl: string;
}): {
  open: { title: string; body: string }[];
  update: { number: number; body: string }[];
  close: { number: number }[];
};
