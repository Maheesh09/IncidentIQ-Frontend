import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { ExternalLink } from "@/components/external-link";
import { Icon } from "@/components/icon";
import type { IncidentDetails } from "@/lib/api-models";
import { formatDateTime } from "@/lib/format";

import { IncidentStatusBadge, TriggerBadge } from "./incident-badges";

export function BackToIncidents() {
  return (
    <Link
      to="/incidents"
      className="flex w-fit items-center gap-space-xxs font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface"
    >
      <Icon name="arrow_back" />
      All incidents
    </Link>
  );
}

function Fact({ label, children }: Readonly<{ label: string; children: ReactNode }>) {
  return (
    <div className="flex min-w-0 gap-space-xs">
      <dt className="text-outline">{label}</dt>
      <dd className="break-all text-on-surface">{children}</dd>
    </div>
  );
}

export function IncidentHeader({ incident }: Readonly<{ incident: IncidentDetails }>) {
  const { incident_id, description, status, triggered_by, reported_at, github_repo_url } = incident;

  return (
    <header className="flex flex-col gap-space-sm">
      <BackToIncidents />
      <div className="flex flex-wrap items-center gap-space-xs">
        <IncidentStatusBadge status={status} />
        <TriggerBadge trigger={triggered_by} />
      </div>
      <h1 className="whitespace-pre-line wrap-anywhere font-headline-md text-headline-md text-on-surface">
        {description}
      </h1>
      <dl className="flex flex-wrap gap-x-space-lg gap-y-space-xxs font-body-sm text-body-sm">
        <Fact label="ID">{incident_id}</Fact>
        <Fact label="Reported">{formatDateTime(reported_at)}</Fact>
        {github_repo_url && (
          <Fact label="Repository">
            <ExternalLink href={github_repo_url} className="hover:text-primary">
              {github_repo_url.replace("https://github.com/", "")}
            </ExternalLink>
          </Fact>
        )}
      </dl>
    </header>
  );
}
