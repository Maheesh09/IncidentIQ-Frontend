import { useApiQuery } from "@/lib/api-hooks";
import type { IncidentDetails, RcaReport } from "@/lib/api-models";

import { isInProgress } from "./incident-status";

const POLL_MS = 3_000;

const incidentPath = (incidentId: string) => `/incidents/${encodeURIComponent(incidentId)}`;

/** Follows an analysis until it ends. React Query pauses this in background tabs. */
export function useIncident(incidentId: string) {
  return useApiQuery<IncidentDetails>({
    path: incidentPath(incidentId),
    queryKey: ["incident", incidentId],
    refetchInterval: ({ state }) =>
      state.data && isInProgress(state.data.status) ? POLL_MS : false,
  });
}

export function useIncidentReport(incidentId: string) {
  return useApiQuery<RcaReport>({
    path: `${incidentPath(incidentId)}/report`,
    queryKey: ["incident", incidentId, "report"],
  });
}
