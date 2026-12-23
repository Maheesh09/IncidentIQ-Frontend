import { useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { ErrorState } from "@/components/states";
import { useAuth } from "@/lib/auth-context";
import { useMe } from "@/lib/use-me";

type SignedOutOnlyProps = Readonly<{
  /** Already checked by `parseRedirectSearch`. */
  redirect?: string | undefined;
  children: ReactNode;
}>;

/**
 * Shows the auth page to signed-out visitors. As soon as somebody is signed in,
 * whether just now or from an earlier visit, sends them into the app.
 */
export function SignedOutOnly({ redirect, children }: SignedOutOnlyProps) {
  const { user } = useAuth();
  const me = useMe();
  const navigate = useNavigate();
  const router = useRouter();

  const isSignedIn = user !== null;
  const profile = me.data;

  useEffect(() => {
    if (!isSignedIn) return;
    if (redirect) {
      router.history.replace(redirect);
    } else if (profile) {
      navigate({ to: profile.organisation ? "/incidents" : "/onboarding", replace: true });
    }
  }, [isSignedIn, profile, redirect, navigate, router]);

  if (!isSignedIn) return children;
  if (me.isError && !redirect) return <ErrorState error={me.error} onRetry={me.refetch} />;

  return (
    <p role="status" className="font-body-base text-body-base text-on-surface-variant">
      Signing you in…
    </p>
  );
}
