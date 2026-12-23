import { Link } from "@tanstack/react-router";

import { AppShell } from "@/components/app/app-shell";
import { IncidentFilterBar } from "@/components/incidents/incident-filter-bar";
import type { IncidentFilters } from "@/components/incidents/incident-filters";
import { IncidentTable } from "@/components/incidents/incident-table";
import { useIncidents } from "@/components/incidents/use-incidents";
import { PageHeader } from "@/components/page-header";
import { EmptyState, ErrorState, PageSkeleton } from "@/components/states";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/error-message";

function NoIncidents({ isFiltered }: Readonly<{ isFiltered: boolean }>) {
  if (isFiltered) {
    return (
      <EmptyState
        icon="filter_alt_off"
        title="No incidents match"
        body="Change or clear the filters to see other incidents."
        action={
          <Button asChild variant="outline" size="lg">
            <Link to="/incidents">Clear filters</Link>
          </Button>
        }
      />
    );
  }
  return (
    <EmptyState
      icon="notifications_active"
      title="No incidents yet"
      body="Connect your Google Cloud alerts. The next alert starts an analysis and shows up here."
      action={
        <Button asChild size="lg">
          <Link to="/integrations">Connect alerts</Link>
        </Button>
      }
    />
  );
}

function IncidentResults({ filters }: Readonly<{ filters: IncidentFilters }>) {
  const incidents = useIncidents(filters);
  const { data, error, hasNextPage, isFetchingNextPage, isFetchNextPageError } = incidents;

  if (incidents.isPending) return <PageSkeleton label="Loading incidents" />;
  if (!data) return <ErrorState error={error} onRetry={incidents.refetch} />;
  if (data.length === 0) {
    return <NoIncidents isFiltered={Object.values(filters).some(Boolean)} />;
  }
  return (
    <>
      <IncidentTable incidents={data} />
      {isFetchNextPageError && (
        <p role="alert" className="text-center font-body-sm text-body-sm text-error">
          {getErrorMessage(error)}
        </p>
      )}
      {hasNextPage && (
        <Button
          variant="outline"
          className="self-center"
          disabled={isFetchingNextPage}
          onClick={() => incidents.fetchNextPage()}
        >
          {isFetchingNextPage ? "Loading…" : "Load more"}
        </Button>
      )}
    </>
  );
}

type IncidentsPageProps = Readonly<{
  filters: IncidentFilters;
  onFiltersChange: (filters: IncidentFilters) => void;
}>;

export default function IncidentsPage({ filters, onFiltersChange }: IncidentsPageProps) {
  return (
    <AppShell>
      <div className="flex flex-col gap-space-lg">
        <PageHeader
          title="Incidents"
          description="Every analysis for your organisation, newest first."
          action={<IncidentFilterBar filters={filters} onChange={onFiltersChange} />}
        />
        <IncidentResults filters={filters} />
      </div>
    </AppShell>
  );
}
