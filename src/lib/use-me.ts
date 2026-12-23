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

/** For hiding controls only. The backend enforces the role on every request. */
export function useIsOwner(): boolean {
  return useMe().data?.user.role === "owner";
}
