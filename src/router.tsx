import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";

import { ApiError } from "./lib/api";
import { routeTree } from "./routeTree.gen";

const MAX_RETRIES = 2;

/** Retry network failures and 5xx. A 4xx gives the same answer every time. */
function shouldRetry(failureCount: number, error: Error): boolean {
  const isClientError = error instanceof ApiError && error.status < 500;
  return !isClientError && failureCount < MAX_RETRIES;
}

export const getRouter = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: shouldRetry } } });

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
  });

  return router;
};
