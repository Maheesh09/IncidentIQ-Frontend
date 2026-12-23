import { useQueryClient } from "@tanstack/react-query";

import { useApiMutation, useApiQuery } from "@/lib/api-hooks";
import type { IngestSettings, IngestTokenRotation, RotatedIngestToken } from "@/lib/api-models";

const QUERY_KEY = ["ingest"] as const;

export function useIngestSettings() {
  return useApiQuery<IngestSettings>({ path: "/management/ingest", queryKey: QUERY_KEY });
}

export function useRotateIngestToken() {
  const queryClient = useQueryClient();

  return useApiMutation<RotatedIngestToken, IngestTokenRotation>({
    path: "/management/ingest/token/rotate",
    // The response holds the raw token: drop it as soon as the dialog lets go of it.
    gcTime: 0,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEY }),
  });
}
