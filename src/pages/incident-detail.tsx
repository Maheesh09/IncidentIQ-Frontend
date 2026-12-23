import { Link } from "@tanstack/react-router";

import { AppShell } from "@/components/app/app-shell";
import { AgentProgress } from "@/components/incidents/agent-progress";
import { IncidentHeader } from "@/components/incidents/incident-header";
import { IncidentReport } from "@/components/incidents/incident-report";
import { useIncident } from "@/components/incidents/use-incident";
import { EmptyState, ErrorState, PageSkeleton } from "@/components/states";
import { Button } from "@/components/ui/button";
import { hasStatus } from "@/lib/api";
import type { IncidentDetails } from "@/lib/api-models";

function IncidentNotFound() {
  return (
    <EmptyState
      icon="search_off"
      title="Incident not found"
      body="It does not exist, or it belongs to another organisation."
      action={
        <Button asChild size="lg">
          <Link to="/incidents">Back to incidents</Link>
        </Button>
      }
    />
  );
}

type NoReportProps = Readonly<{ title: string; reason: string | null | undefined }>;

function NoReport({ title, reason }: NoReportProps) {
  return (
    <section
      role="alert"
      className="flex flex-col gap-space-xs rounded-xl border border-error/30 bg-error-container/20 p-space-lg"
    >
      <h2 className="font-headline-sm text-headline-sm text-error">{title}</h2>
      <p className="wrap-anywhere font-body-base text-body-base text-on-surface">
        {reason ?? "No reason was given."}
      </p>
    </section>
  );
}

function IncidentResult({ incident }: Readonly<{ incident: IncidentDetails }>) {
  switch (incident.status) {
    case "pending":
    case "queued":
    case "processing":
      return <AgentProgress incident={incident} />;
    case "completed":
      return <IncidentReport incidentId={incident.incident_id} />;
    case "failed":
      return <NoReport title="The analysis failed" reason={incident.error_message} />;
    case "skipped":
      return <NoReport title="The analysis was skipped" reason={incident.error_message} />;
  }
}

function Incident({ incidentId }: Readonly<{ incidentId: string }>) {
  const { data: incident, error, isPending, refetch } = useIncident(incidentId);

  if (isPending) return <PageSkeleton label="Loading incident" />;
  if (hasStatus(error, 404)) return <IncidentNotFound />;
  if (!incident) return <ErrorState error={error} onRetry={refetch} />;
  return (
    <>
      <IncidentHeader incident={incident} />
      <IncidentResult incident={incident} />
    </>
  );
}

export default function IncidentDetailPage({ incidentId }: Readonly<{ incidentId: string }>) {
  return (
    <AppShell>
      <div className="flex flex-col gap-space-lg">
        <Incident incidentId={incidentId} />
      </div>
    </AppShell>
  );
}
