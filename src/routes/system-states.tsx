import { createFileRoute, notFound } from "@tanstack/react-router";

import SystemStatesPage from "@/pages/system-states";

export const Route = createFileRoute("/system-states")({
  // Design reference only: production answers 404.
  beforeLoad: () => {
    if (!import.meta.env.DEV) throw notFound();
  },
  head: () => ({
    meta: [{ title: "System states — IncidentIQ" }, { name: "robots", content: "noindex" }],
  }),
  component: SystemStatesPage,
});
