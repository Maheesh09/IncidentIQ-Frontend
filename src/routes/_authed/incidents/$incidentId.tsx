import { createFileRoute } from "@tanstack/react-router";
import IncidentDetailPage from "@/pages/incident-detail";

export const Route = createFileRoute("/_authed/incidents/$incidentId")({
  head: () => ({
    meta: [
      { title: "Incident Root Cause Analysis — IncidentIQ" },
      { name: "description", content: "Root cause analysis of a production incident." },
      { property: "og:title", content: "Incident Root Cause Analysis — IncidentIQ" },
      {
        property: "og:description",
        content: "Root cause analysis of a production incident.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  const { incidentId } = Route.useParams();
  return <IncidentDetailPage incidentId={incidentId} />;
}
