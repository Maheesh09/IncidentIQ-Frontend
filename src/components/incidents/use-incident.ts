import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { hasStatus } from "@/lib/api";
import { useApiMutation, useApiQuery } from "@/lib/api-hooks";
import type { HypothesisFeedback, IncidentDetails, RcaReport } from "@/lib/api-models";

import { isInProgress } from "./incident-status";

const POLL_MS = 3_000;

const reportKey = (incidentId: string) => ["incident", incidentId, "report"] as const;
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
    queryKey: reportKey(incidentId),
  });
}

export function useSubmitFeedback(incidentId: string) {
  const queryClient = useQueryClient();

  return useApiMutation<unknown, HypothesisFeedback>({
    path: `${incidentPath(incidentId)}/feedback`,
    onSuccess: () => toast.success("Thank you. Your feedback is saved."),
    onError: (error) => {
      if (hasStatus(error, 409)) toast.info("Someone already gave feedback on this incident.");
    },
    // Also after an error: a 409 means the report now contains somebody else's answer.
    onSettled: () => queryClient.invalidateQueries({ queryKey: reportKey(incidentId) }),
  });
}
