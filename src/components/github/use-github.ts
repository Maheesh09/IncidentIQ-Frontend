import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { toast } from "sonner";

import { useApiMutation, useApiQuery } from "@/lib/api-hooks";
import type {
  DisconnectedGithub,
  GithubInstallation,
  GithubInstallationProof,
  GithubInstallations,
  InstallGithubUrl,
} from "@/lib/api-models";
import { getErrorMessage } from "@/lib/error-message";

import { parseGithubReturn } from "./github-return";

const INSTALLATIONS_PATH = "/management/github/installations";
const QUERY_KEY = ["github"] as const;

export function useGithubInstallations() {
  return useApiQuery<GithubInstallations>({
    path: "/management/github",
    queryKey: QUERY_KEY,
  });
}

/** Sends the user to GitHub to install the App. */
export function useConnectGithub() {
  return useApiMutation<InstallGithubUrl>({
    path: "/management/github/install-url",
    onSuccess: ({ url }) => window.location.assign(url),
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useDisconnectGithub() {
  const queryClient = useQueryClient();

  return useApiMutation<DisconnectedGithub, Pick<GithubInstallation, "installation_id">>({
    path: ({ installation_id }) => `${INSTALLATIONS_PATH}/${installation_id}`,
    method: "DELETE",
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEY }),
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

/**
 * Finishes an installation when GitHub has sent the user back to this page.
 * The signed-in user confirms it here, so a link opened by somebody else
 * cannot attach a GitHub account to the wrong organisation.
 */
export function useFinishGithubInstallation(): { isPending: boolean } {
  const queryClient = useQueryClient();
  const { isPending, mutate } = useApiMutation<GithubInstallation, GithubInstallationProof>({
    path: INSTALLATIONS_PATH,
    gcTime: 0,
    onSuccess: async ({ account_login }) => {
      toast.success(`GitHub account ${account_login} connected.`);
      // The first load of the list may still be running, and its answer is too old.
      await queryClient.cancelQueries({ queryKey: QUERY_KEY });
      await queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  useEffect(() => {
    const { search, hash, pathname } = window.location;
    const githubReturn = parseGithubReturn(search, hash);
    if (!githubReturn) return;

    // First of all, take the one-time code out of the address bar and the history.
    window.history.replaceState(window.history.state, "", pathname);

    if (githubReturn.status === "confirm") mutate(githubReturn.proof);
    else toast.error(githubReturn.message);
  }, [mutate]);

  return { isPending };
}
