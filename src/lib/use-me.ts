import { useApiQuery } from "./api-hooks";
import type { Me } from "./api-models";
import { useAuth } from "./auth-context";

/** The signed-in user's profile, role and organisation. Idle while signed out. */
export function useMe() {
  const { user } = useAuth();

  return useApiQuery<Me>({
    path: "/me",
    queryKey: ["me", user?.uid],
    enabled: user !== null,
    staleTime: 60_000,
  });
}
