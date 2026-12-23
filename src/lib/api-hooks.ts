import {
  useMutation,
  useQuery,
  type UseMutationOptions,
  type UseQueryOptions,
} from "@tanstack/react-query";

import { api, type ApiRequestBody, type ApiRequestOptions } from "./api";

/** Includes `getToken`, which is forwarded to every request the hook makes. */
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
  return useQuery({
    ...options,
    queryKey,
    queryFn: ({ signal }) => api.get<TData>(path, { ...request, signal }),
  });
}

type ApiMutationOptions<TData, TVariables> = Omit<
  UseMutationOptions<TData, Error, TVariables>,
  "mutationFn"
> & {
  path: string;
  method?: "POST" | "PUT" | "PATCH" | "DELETE";
  request?: HookRequestOptions;
};

export function useApiMutation<TData, TVariables extends ApiRequestBody = ApiRequestBody>({
  path,
  method = "POST",
  request,
  ...options
}: ApiMutationOptions<TData, TVariables>) {
  return useMutation({
    ...options,
    mutationFn: (variables: TVariables) =>
      api.fetch<TData>(path, {
        ...request,
        body: method === "DELETE" ? undefined : variables,
        method,
      }),
  });
}
