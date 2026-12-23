import {
  useMutation,
  useQuery,
  type UseMutationOptions,
  type UseQueryOptions,
} from "@tanstack/react-query";
import { useCallback } from "react";

import { api, ApiError, type ApiRequestBody, type ApiRequestOptions } from "./api";
import { useAuth } from "./auth-context";

/**
 * Returns a fetch function that sends the signed-in user's token.
 * `api.fetch` already retries a 401 with a fresh token, so a 401 that reaches
 * this point means the session is over and the user is signed out.
 */
export function useApiFetch() {
  const { getToken, signOut } = useAuth();

  return useCallback(
    async <TResponse>(path: string, options?: ApiRequestOptions): Promise<TResponse> => {
      try {
        return await api.fetch<TResponse>(path, { getToken, ...options });
      } catch (error) {
        if (error instanceof ApiError && error.status === 401 && !options?.skipAuth) {
          await signOut();
        }
        throw error;
      }
    },
    [getToken, signOut],
  );
}

type HookRequestOptions = Omit<ApiRequestOptions, "method" | "body">;

type ApiQueryOptions<TData> = Omit<UseQueryOptions<TData>, "queryKey" | "queryFn"> & {
  path: string;
  queryKey: readonly unknown[];
  request?: HookRequestOptions;
};

export function useApiQuery<TData>({
  path,
  queryKey,
  request,
  ...options
}: ApiQueryOptions<TData>) {
  const apiFetch = useApiFetch();

  return useQuery({
    ...options,
    queryKey,
    queryFn: ({ signal }) => apiFetch<TData>(path, { ...request, signal }),
  });
}

type ApiMutationOptions<TData, TVariables> = Omit<
  UseMutationOptions<TData, Error, TVariables>,
  "mutationFn"
> & {
  /** A function when the URL depends on the variables, e.g. DELETE /api-keys/{id}. */
  path: string | ((variables: TVariables) => string);
  method?: "POST" | "PUT" | "PATCH" | "DELETE";
  request?: HookRequestOptions;
};

export function useApiMutation<TData, TVariables extends ApiRequestBody = ApiRequestBody>({
  path,
  method = "POST",
  request,
  ...options
}: ApiMutationOptions<TData, TVariables>) {
  const apiFetch = useApiFetch();

  return useMutation({
    ...options,
    mutationFn: (variables: TVariables) =>
      apiFetch<TData>(typeof path === "function" ? path(variables) : path, {
        ...request,
        body: method === "DELETE" ? undefined : variables,
        method,
      }),
  });
}
