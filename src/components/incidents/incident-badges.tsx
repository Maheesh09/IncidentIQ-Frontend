import { Icon } from "@/components/icon";
import { StatusBadge } from "@/components/status-badge";
import type { IncidentStatus, IncidentTrigger } from "@/lib/api-models";

import { TRIGGER_LABELS } from "./incident-filters";
import { STATUS_LABELS, STATUS_TONES } from "./incident-status";

export function IncidentStatusBadge({ status }: Readonly<{ status: IncidentStatus }>) {
  return <StatusBadge tone={STATUS_TONES[status]}>{STATUS_LABELS[status]}</StatusBadge>;
}

export function TriggerBadge({ trigger }: Readonly<{ trigger: IncidentTrigger }>) {
  return (
    <span className="inline-flex w-fit items-center gap-1 rounded bg-surface-container px-space-xs py-0.5 font-mono-badge text-mono-badge text-on-surface-variant">
      <Icon name={trigger === "alert" ? "bolt" : "person"} />
      {TRIGGER_LABELS[trigger]}
    </span>
  );
}
