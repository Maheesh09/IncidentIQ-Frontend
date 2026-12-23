import { AppShell } from "@/components/app/app-shell";
import { GcpSection } from "@/components/integrations/gcp-section";
import { PageHeader } from "@/components/page-header";
import { ErrorState, PageSkeleton } from "@/components/states";
import { useOrganisation } from "@/lib/use-organisation";

function IntegrationSections() {
  const { data: organisation, error, isPending, refetch } = useOrganisation();

  if (isPending) return <PageSkeleton label="Loading integrations" />;
  if (!organisation) return <ErrorState error={error} onRetry={refetch} />;
  return <GcpSection organisation={organisation} />;
}

export default function IntegrationsPage() {
  return (
    <AppShell>
      <div className="flex flex-col gap-space-lg">
        <PageHeader
          title="Integrations"
          description="Connect the systems IncidentIQ reads from when an incident starts."
        />
        <IntegrationSections />
      </div>
    </AppShell>
  );
}
