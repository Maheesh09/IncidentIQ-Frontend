import { createFileRoute } from "@tanstack/react-router";
import { parseIncidentFilters } from "@/components/incidents/incident-filters";
import IncidentsPage from "@/pages/incidents";

export const Route = createFileRoute("/_authed/incidents/")({
  validateSearch: parseIncidentFilters,
  head: () => ({
    meta: [
      { title: "Incidents — IncidentIQ" },
      {
        name: "description",
        content: "Root cause analyses of your organisation's production incidents.",
      },
      { property: "og:title", content: "Incidents — IncidentIQ" },
      {
        property: "og:description",
        content: "Root cause analyses of your organisation's production incidents.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  const filters = Route.useSearch();
  const navigate = Route.useNavigate();

  return <IncidentsPage filters={filters} onFiltersChange={(search) => navigate({ search })} />;
}
