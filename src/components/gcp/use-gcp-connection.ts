import { useQueryClient } from "@tanstack/react-query";

import { useApiMutation, useApiQuery } from "@/lib/api-hooks";
import type { GcpConnectionInfo, LogSourceTestResult } from "@/lib/api-models";
import { ORGANISATION_QUERY_KEY } from "@/lib/use-organisation";

import type { GcpConnectionValues } from "./gcp-schema";

type TestBody = { target_project_id: string; log_filter?: string };
type SaveBody = TestBody & { source_type: "gcp_logging"; auth_mode: "impersonation" };

export function toTestBody({ projectId, logFilter }: GcpConnectionValues): TestBody {
  return { target_project_id: projectId, ...(logFilter && { log_filter: logFilter }) };
}

export function useGcpConnectionInfo() {
  return useApiQuery<GcpConnectionInfo>({
    path: "/management/gcp/connection-info",
    queryKey: ["gcp-connection-info"],
    staleTime: Infinity,
  });
}

export function useTestLogSource() {
  return useApiMutation<LogSourceTestResult, TestBody>({ path: "/management/log-source/test" });
}

export function useSaveLogSource() {
  const queryClient = useQueryClient();

  return useApiMutation<unknown, SaveBody>({
    path: "/management/log-source",
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ORGANISATION_QUERY_KEY }),
  });
}
