import { useApiQuery } from "./api-hooks";
import type { OrganisationDetails } from "./api-models";

export const ORGANISATION_QUERY_KEY = ["organisation"] as const;

/** The organisation's connections and settings. */
export function useOrganisation() {
  return useApiQuery<OrganisationDetails>({
    path: "/management/organisations/me",
    queryKey: ORGANISATION_QUERY_KEY,
  });
}
