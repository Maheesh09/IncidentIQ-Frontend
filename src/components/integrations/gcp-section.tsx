import { GcpConnect } from "@/components/gcp-connect";
import { SectionCard } from "@/components/section-card";
import { StatusBadge } from "@/components/status-badge";
import type { OrganisationDetails } from "@/lib/api-models";
import { useIsOwner } from "@/lib/use-me";

import { OwnerOnlyNote } from "./owner-only-note";

export function GcpSection({ organisation }: Readonly<{ organisation: OrganisationDetails }>) {
  const isOwner = useIsOwner();
  const projectId = organisation.log_source_target_project_id;

  return (
    <SectionCard
      title="Google Cloud Logging"
      description="Lets an analysis read your logs. You grant read access and never share a key."
      status={
        projectId ? (
          <StatusBadge tone="success">Connected to {projectId}</StatusBadge>
        ) : (
          <StatusBadge tone="neutral">Not connected</StatusBadge>
        )
      }
    >
      {isOwner ? <GcpConnect currentProjectId={projectId} /> : <OwnerOnlyNote />}
    </SectionCard>
  );
}
