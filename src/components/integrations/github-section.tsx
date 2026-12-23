import { ConnectGithubButton } from "@/components/github/connect-github-button";
import { InstallationList } from "@/components/github/installation-list";
import {
  useFinishGithubInstallation,
  useGithubInstallations,
} from "@/components/github/use-github";
import { SectionCard } from "@/components/section-card";
import { ErrorState, PageSkeleton } from "@/components/states";
import { StatusBadge } from "@/components/status-badge";
import { useIsOwner } from "@/lib/use-me";

import { OwnerOnlyNote } from "./owner-only-note";

export function GithubSection() {
  const isOwner = useIsOwner();
  const finishing = useFinishGithubInstallation();
  const { data, error, isPending, refetch } = useGithubInstallations();

  if (isPending) return <PageSkeleton rows={1} label="Loading GitHub connections" />;
  if (!data) return <ErrorState error={error} onRetry={refetch} />;

  const { installations } = data;
  const isConnected = installations.length > 0;

  return (
    <SectionCard
      title="GitHub"
      description="Lets an analysis check whether a recent deploy caused the incident."
      status={
        isConnected ? (
          <StatusBadge tone="success">Connected</StatusBadge>
        ) : (
          <StatusBadge tone="neutral">Not connected</StatusBadge>
        )
      }
    >
      {isConnected && <InstallationList installations={installations} canManage={isOwner} />}
      {finishing.isPending && (
        <p role="status" className="font-body-sm text-body-sm text-on-surface-variant">
          Finishing the connection…
        </p>
      )}
      {isOwner ? (
        <ConnectGithubButton label={isConnected ? "Connect another account" : "Connect GitHub"} />
      ) : (
        <OwnerOnlyNote />
      )}
    </SectionCard>
  );
}
