import type { StatusTone } from "@/components/status-badge";
import type { IncidentStatus } from "@/lib/api-models";

export const INCIDENT_STATUSES: readonly IncidentStatus[] = [
  "pending",
  "queued",
  "processing",
  "completed",
  "failed",
  "skipped",
];

export const STATUS_LABELS: Readonly<Record<IncidentStatus, string>> = {
  pending: "Pending",
  queued: "Queued",
  processing: "Processing",
  completed: "Completed",
  failed: "Failed",
  skipped: "Skipped",
};

export const STATUS_TONES: Readonly<Record<IncidentStatus, StatusTone>> = {
  pending: "neutral",
  queued: "info",
  processing: "info",
  completed: "success",
  failed: "danger",
  skipped: "neutral",
};

export function isIncidentStatus(value: unknown): value is IncidentStatus {
  return INCIDENT_STATUSES.some((status) => status === value);
}

const IN_PROGRESS: ReadonlySet<IncidentStatus> = new Set(["pending", "queued", "processing"]);

/** True while the analysis can still change, so the page has to keep asking. */
export function isInProgress(status: IncidentStatus): boolean {
  return IN_PROGRESS.has(status);
}
