import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { onIdTokenChanged, signOut as firebaseSignOut, type User } from "firebase/auth";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type { GetToken } from "./api";
import { getFirebaseAuth } from "./firebase";

export type AuthUser = Readonly<{
  uid: string;
  email: string | null;
  emailVerified: boolean;
}>;

type AuthContextValue = Readonly<{
  user: AuthUser | null;
  /** True until Firebase has reported whether somebody is signed in. */
  isLoading: boolean;
  getToken: GetToken;
  signOut: () => Promise<void>;
}>;

type Session = Pick<AuthContextValue, "user" | "isLoading">;

const AuthContext = createContext<AuthContextValue | null>(null);

// Firebase mutates one User object in place. A copy per update lets React see
// changes such as emailVerified.
function toAuthUser(user: User): AuthUser {
  return { uid: user.uid, email: user.email, emailVerified: user.emailVerified };
}

const getToken: GetToken = async ({ forceRefresh = false } = {}) => {
  const auth = getFirebaseAuth();
  if (!auth) return null;
  await auth.authStateReady();
  return auth.currentUser ? auth.currentUser.getIdToken(forceRefresh) : null;
};

export function AuthProvider({ children }: Readonly<{ children: ReactNode }>) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [session, setSession] = useState<Session>({ user: null, isLoading: true });
  const currentUid = useRef<string | null>(null);

  useEffect(() => {
    try {
      const auth = getFirebaseAuth();
      if (!auth) return undefined;

      return onIdTokenChanged(auth, (firebaseUser) => {
        const uid = firebaseUser?.uid ?? null;
        // Also covers signing out or switching account in another tab.
        if (currentUid.current !== null && currentUid.current !== uid) queryClient.clear();
        currentUid.current = uid;
        setSession({ user: firebaseUser && toAuthUser(firebaseUser), isLoading: false });
      });
    } catch (error) {
      // Missing Firebase config: public pages must still work.
      console.error(error);
      setSession({ user: null, isLoading: false });
      return undefined;
    }
  }, [queryClient]);

  const signOut = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (auth) await firebaseSignOut(auth);
    queryClient.clear();
    await navigate({ to: "/login" });
  }, [navigate, queryClient]);

  const value = useMemo(() => ({ ...session, getToken, signOut }), [session, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside <AuthProvider>");
  return value;
}
