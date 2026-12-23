import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import type { User } from "firebase/auth";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AuthProvider, useAuth } from "../auth-context";

type Listener = (user: Partial<User> | null) => void;

const firebase = vi.hoisted(() => ({ listener: undefined as Listener | undefined }));

vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn() }));
vi.mock("../firebase", () => ({ getFirebaseAuth: () => ({}) }));
vi.mock("firebase/auth", () => ({
  signOut: vi.fn(),
  onIdTokenChanged: (_auth: unknown, listener: Listener) => {
    firebase.listener = listener;
    return () => undefined;
  },
}));

const alice = { uid: "alice", email: "alice@example.test", emailVerified: false };
const bob = { uid: "bob", email: "bob@example.test", emailVerified: true };

function renderAuth() {
  const queryClient = new QueryClient();
  const { result } = renderHook(useAuth, {
    wrapper: ({ children }) => (
      <QueryClientProvider client={queryClient}>
        <AuthProvider>{children}</AuthProvider>
      </QueryClientProvider>
    ),
  });
  const report = (user: Partial<User> | null) => act(() => firebase.listener?.(user));
  return { queryClient, result, report };
}

beforeEach(() => {
  firebase.listener = undefined;
});

describe("AuthProvider", () => {
  it("is loading until Firebase reports the session", () => {
    const { result, report } = renderAuth();
    expect(result.current).toMatchObject({ user: null, isLoading: true });

    report(null);
    expect(result.current).toMatchObject({ user: null, isLoading: false });
  });

  it("publishes changes Firebase makes to the same user object", () => {
    const { result, report } = renderAuth();
    const user = { ...alice };

    report(user);
    user.emailVerified = true;
    report(user);

    expect(result.current.user?.emailVerified).toBe(true);
  });

  it.each([
    ["another account signs in", bob],
    ["the user signs out in another tab", null],
  ])("clears cached data when %s", (_name, nextUser) => {
    const { queryClient, report } = renderAuth();
    report(alice);
    queryClient.setQueryData(["incidents"], ["private to alice"]);

    report(nextUser);

    expect(queryClient.getQueryData(["incidents"])).toBeUndefined();
  });

  it("keeps cached data when only the token is refreshed", () => {
    const { queryClient, report } = renderAuth();
    report(alice);
    queryClient.setQueryData(["incidents"], ["data"]);

    report(alice);

    expect(queryClient.getQueryData(["incidents"])).toEqual(["data"]);
  });
});
