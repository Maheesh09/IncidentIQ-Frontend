import { createFileRoute } from "@tanstack/react-router";
import { parseRedirectSearch } from "@/lib/safe-redirect";
import SignupPage from "@/pages/signup";

export const Route = createFileRoute("/signup")({
  validateSearch: parseRedirectSearch,
  head: () => ({
    meta: [
      { title: "Create your IncidentIQ account" },
      {
        name: "description",
        content: "Start analyzing incidents with zero agents and zero stored credentials.",
      },
      { property: "og:title", content: "Create your IncidentIQ account" },
      {
        property: "og:description",
        content: "Start analyzing incidents with zero agents and zero stored credentials.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  const { redirect } = Route.useSearch();
  return <SignupPage redirect={redirect} />;
}
