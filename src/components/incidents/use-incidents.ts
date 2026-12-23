import { useInfiniteQuery } from "@tanstack/react-query";

import { useApiFetch } from "@/lib/api-hooks";
import type { IncidentPage } from "@/lib/api-models";

import type { IncidentFilters } from "./incident-filters";
import { isInProgress } from "./incident-status";

const PAGE_SIZE = 20;
const REFRESH_MS = 15_000;

export function useIncidents(filters: IncidentFilters) {
  const apiFetch = useApiFetch();

  return useInfiniteQuery({
    queryKey: ["incidents", filters],
    queryFn: ({ pageParam, signal }) =>
      apiFetch<IncidentPage>("/incidents", {
        query: { ...filters, limit: PAGE_SIZE, cursor: pageParam },
        signal,
      }),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.next_cursor,
    select: ({ pages }) => pages.flatMap(({ items }) => items),
    refetchInterval: ({ state }) => {
      const isAnyInProgress = state.data?.pages.some(({ items }) =>
        items.some(({ status }) => isInProgress(status)),
      );
      return isAnyInProgress ? REFRESH_MS : false;
    },
  });
}
