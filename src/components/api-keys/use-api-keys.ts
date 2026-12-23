import { useQueryClient } from "@tanstack/react-query";

import { useApiMutation, useApiQuery } from "@/lib/api-hooks";
import type { ApiKey, CreatedApiKey, NewApiKey } from "@/lib/api-models";

const PATH = "/management/api-keys";
const QUERY_KEY = ["api-keys"] as const;

export function useApiKeys() {
  return useApiQuery<ApiKey[]>({ path: PATH, queryKey: QUERY_KEY });
}

export function useCreateApiKey() {
  const queryClient = useQueryClient();

  return useApiMutation<CreatedApiKey, NewApiKey>({
    path: PATH,
    // The response holds the raw key: drop it as soon as the dialog lets go of it.
    gcTime: 0,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEY }),
  });
}

export function useRevokeApiKey() {
  const queryClient = useQueryClient();

  return useApiMutation<null, { id: string }>({
    path: ({ id }) => `${PATH}/${encodeURIComponent(id)}`,
    method: "DELETE",
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEY }),
  });
}
