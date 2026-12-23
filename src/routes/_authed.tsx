import { createFileRoute, Outlet, useNavigate, useRouter } from "@tanstack/react-router";
import { Fragment, useEffect } from "react";

import { FullPage, FullPageSkeleton } from "@/components/app/full-page";
import { SignOutButton } from "@/components/app/sign-out-button";
import { ErrorState } from "@/components/states";
import { useAuth } from "@/lib/auth-context";
import { toSafeRedirect } from "@/lib/safe-redirect";
import { useMe } from "@/lib/use-me";

const LOGIN_PATH = "/login";
const ONBOARDING_PATH = "/onboarding";

export const Route = createFileRoute("/_authed")({
  // The Firebase session exists only in the browser, so the server cannot tell
  // who is asking and must not render these pages.
  ssr: false,
  pendingComponent: FullPageSkeleton,
  component: AuthedLayout,
});

/**
 * Decides which screen to show. It is a convenience for the user, not the
 * security boundary: the backend checks the token on every request.
 */
function AuthedLayout() {
  const { user, isLoading } = useAuth();
  const me = useMe();
  const navigate = useNavigate();
  const router = useRouter();

  const isSignedOut = !isLoading && user === null;
  const needsOrganisation = me.data?.organisation === null;

  useEffect(() => {
    const { href, pathname } = router.history.location;

    if (isSignedOut) {
      // This layout stays mounted while /login loads. Running again then would
      // replace the page to return to with /login itself.
      if (pathname === LOGIN_PATH) return;
      const redirect = toSafeRedirect(href) ?? undefined;
      navigate({ to: LOGIN_PATH, search: { redirect }, replace: true });
    } else if (needsOrganisation && pathname !== ONBOARDING_PATH) {
      navigate({ to: ONBOARDING_PATH, replace: true });
    }
  }, [isSignedOut, needsOrganisation, navigate, router]);

  if (me.isLoadingError) {
    return (
      <FullPage>
        <ErrorState error={me.error} onRetry={me.refetch} />
        <div className="mt-space-md flex justify-center">
          <SignOutButton />
        </div>
      </FullPage>
    );
  }

  if (!user || !me.data) return <FullPageSkeleton />;

  // The key remounts every page when the account changes, for example in another tab.
  return (
    <Fragment key={user.uid}>
      <Outlet />
    </Fragment>
  );
}
