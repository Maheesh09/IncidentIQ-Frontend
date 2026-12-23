import { Link } from "@tanstack/react-router";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { IncidentSummary } from "@/lib/api-models";
import { formatDateTime, formatPercent } from "@/lib/format";

import { IncidentStatusBadge, TriggerBadge } from "./incident-badges";

function TopHypothesis({ incident }: Readonly<{ incident: IncidentSummary }>) {
  const { top_hypothesis_title: title, top_hypothesis_confidence: confidence } = incident;
  if (!title) return null;

  return (
    <p className="line-clamp-1 font-body-sm text-body-sm text-on-surface-variant">
      {confidence != null && (
        <span className="font-mono-code text-tertiary">{formatPercent(confidence)} </span>
      )}
      {title}
    </p>
  );
}

export function IncidentTable({ incidents }: Readonly<{ incidents: readonly IncidentSummary[] }>) {
  return (
    <div className="overflow-hidden rounded-xl bg-surface-container-low">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Incident</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Trigger</TableHead>
            <TableHead>Reported</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {incidents.map((incident) => (
            <TableRow key={incident.id} className="relative">
              <TableCell className="min-w-72">
                {/* The link's ::after covers the row, so a click anywhere opens the incident. */}
                <Link
                  to="/incidents/$incidentId"
                  params={{ incidentId: incident.id }}
                  className="line-clamp-2 font-medium text-on-surface after:absolute after:inset-0 hover:text-primary focus-visible:outline-none focus-visible:after:ring-1 focus-visible:after:ring-ring"
                >
                  {incident.description}
                </Link>
                <TopHypothesis incident={incident} />
              </TableCell>
              <TableCell>
                <IncidentStatusBadge status={incident.status} />
              </TableCell>
              <TableCell>
                <TriggerBadge trigger={incident.triggered_by} />
              </TableCell>
              <TableCell className="whitespace-nowrap">
                {formatDateTime(incident.reported_at)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
