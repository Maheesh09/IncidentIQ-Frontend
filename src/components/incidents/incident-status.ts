import type { StatusTone } from "@/components/status-badge";
import type { IncidentStatus } from "@/lib/api-models";

export const INCIDENT_STATUSES: readonly IncidentStatus[] = [
  "pending",
  "processing",
  "completed",
  "failed",
  "skipped",
];

export const STATUS_LABELS: Readonly<Record<IncidentStatus, string>> = {
  pending: "Pending",
  processing: "Processing",
  completed: "Completed",
  failed: "Failed",
  skipped: "Skipped",
};

export const STATUS_TONES: Readonly<Record<IncidentStatus, StatusTone>> = {
  pending: "neutral",
  processing: "info",
  completed: "success",
  failed: "danger",
  skipped: "neutral",
};

export function isIncidentStatus(value: unknown): value is IncidentStatus {
  return INCIDENT_STATUSES.some((status) => status === value);
}

/** True while the analysis can still change, so the page has to keep asking. */
export function isInProgress(status: IncidentStatus): boolean {
  return status === "pending" || status === "processing";
}
