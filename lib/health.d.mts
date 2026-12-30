export type CheckResult = "pass" | "problem" | "down";

export type HealthRecord = {
  result: CheckResult;
  reason: string | null;
  since: string | null;
  days: Record<string, CheckResult>;
};

export type HealthData = {
  /** When the last check ran, as an ISO timestamp. */
  checkedAt: string;
  /** By listing id. */
  listings: Record<string, HealthRecord>;
};

export type Check = {
  id: string;
  result: CheckResult;
  reason: string | null;
};

export declare const HIDE_AFTER_DAYS: number;
export declare const REMOVAL_AFTER_DAYS: number;
export declare const HISTORY_DAYS: number;
export declare const STALE_AFTER_DAYS: number;
export declare const MAX_DOWN_SHARE: number;

export declare function resultForStatus(status: number): "problem" | "down";

export declare function updateHealth(
  previous: HealthData | null,
  checks: Check[],
  checkedAt: string,
): HealthData;

export declare function parseHealth(value: unknown): HealthData | null;

export declare function isStale(health: HealthData, now: Date): boolean;

export declare function isDown(record: HealthRecord | undefined): boolean;

export declare function isRemovalDue(
  record: HealthRecord,
  today: string,
): boolean;
