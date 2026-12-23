import type { IncidentStatus, IncidentTrigger } from "@/lib/api-models";

import { isIncidentStatus } from "./incident-status";

export const TRIGGERS: readonly IncidentTrigger[] = ["alert", "manual"];

export const TRIGGER_LABELS: Readonly<Record<IncidentTrigger, string>> = {
  alert: "Auto",
  manual: "Manual",
};

export type IncidentFilters = {
  status?: IncidentStatus | undefined;
  triggered_by?: IncidentTrigger | undefined;
};

export function isTrigger(value: unknown): value is IncidentTrigger {
  return TRIGGERS.some((trigger) => trigger === value);
}

/** Reads the filters from the URL. Anyone can edit a URL, so unknown values are dropped. */
export function parseIncidentFilters(search: Record<string, unknown>): IncidentFilters {
  const { status, triggered_by } = search;
  return {
    status: isIncidentStatus(status) ? status : undefined,
    triggered_by: isTrigger(triggered_by) ? triggered_by : undefined,
  };
}
