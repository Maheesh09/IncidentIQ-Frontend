import { useQueryClient } from "@tanstack/react-query";

import { useApiMutation, useApiQuery } from "@/lib/api-hooks";
import type {
  GcpConnectionInfo,
  LogSourceTest,
  LogSourceTestResult,
  NewLogSource,
} from "@/lib/api-models";
import { ORGANISATION_QUERY_KEY } from "@/lib/use-organisation";

import type { GcpConnectionValues } from "./gcp-schema";

export function toTestBody({ projectId, logFilter }: GcpConnectionValues): LogSourceTest {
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
  return useApiMutation<LogSourceTestResult, LogSourceTest>({
    path: "/management/log-source/test",
  });
}

export function useSaveLogSource() {
  const queryClient = useQueryClient();

  return useApiMutation<unknown, NewLogSource>({
    path: "/management/log-source",
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ORGANISATION_QUERY_KEY }),
  });
}
