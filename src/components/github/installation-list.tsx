import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import type { GithubInstallation } from "@/lib/api-models";

import { useDisconnectGithub } from "./use-github";

type InstallationProps = Readonly<{ installation: GithubInstallation; canManage: boolean }>;

function DisconnectButton({ installation }: Readonly<{ installation: GithubInstallation }>) {
  const { isPending, mutate } = useDisconnectGithub();
  const { account_login: account, installation_id } = installation;

  const disconnect = () =>
    mutate(
      { installation_id },
      {
        onSuccess: ({ manage_url }) =>
          toast.success(`${account} disconnected.`, {
            description: "To remove our access completely, uninstall the App on GitHub.",
            action: {
              label: "Open GitHub",
              onClick: () => window.open(manage_url, "_blank", "noopener,noreferrer"),
            },
          }),
      },
    );

  return (
    <ConfirmDialog
      trigger={
        <Button
          variant="ghost"
          size="sm"
          className="text-error"
          disabled={isPending}
          aria-label={`Disconnect ${account}`}
        >
          Disconnect
        </Button>
      }
      title={`Disconnect ${account}?`}
      description="New analyses can no longer check its deploys. You can connect it again later."
      confirmLabel="Disconnect"
      onConfirm={disconnect}
    />
  );
}

function Installation({ installation, canManage }: InstallationProps) {
  const { account_login, repository_selection, suspended, manage_url } = installation;

  return (
    <li className="flex flex-wrap items-center justify-between gap-space-sm rounded-lg bg-surface-container-lowest p-space-sm">
      <div className="flex min-w-0 flex-col gap-space-xxs">
        <span className="flex flex-wrap items-center gap-space-xs break-all font-body-base text-body-base font-medium text-on-surface">
          {account_login}
          {suspended && <StatusBadge tone="danger">Suspended on GitHub</StatusBadge>}
        </span>
        <span className="font-body-sm text-body-sm text-on-surface-variant">
          {repository_selection === "all" ? "All repositories" : "Selected repositories"}
        </span>
      </div>
      <div className="flex items-center gap-space-xs">
        <Button asChild variant="outline" size="sm">
          <a href={manage_url} target="_blank" rel="noreferrer">
            Manage on GitHub
          </a>
        </Button>
        {canManage && <DisconnectButton installation={installation} />}
      </div>
    </li>
  );
}

type InstallationListProps = Readonly<{
  installations: readonly GithubInstallation[];
  canManage: boolean;
}>;

export function InstallationList({ installations, canManage }: InstallationListProps) {
  return (
    <ul className="flex flex-col gap-space-xs">
      {installations.map((installation) => (
        <Installation
          key={installation.installation_id}
          installation={installation}
          canManage={canManage}
        />
      ))}
    </ul>
  );
}
