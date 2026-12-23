import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { isTrigger, TRIGGER_LABELS, TRIGGERS, type IncidentFilters } from "./incident-filters";
import { INCIDENT_STATUSES, isIncidentStatus, STATUS_LABELS } from "./incident-status";

/** Radix does not allow an empty value, so "no filter" needs a name. */
const ALL = "all";

type FilterSelectProps<T extends string> = Readonly<{
  label: string;
  allLabel: string;
  options: readonly T[];
  labels: Readonly<Record<T, string>>;
  value: T | undefined;
  onChange: (value: string) => void;
}>;

function FilterSelect<T extends string>(props: FilterSelectProps<T>) {
  const { label, allLabel, options, labels, value, onChange } = props;

  return (
    <Select value={value ?? ALL} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className="w-44 bg-surface-container-low">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{allLabel}</SelectItem>
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {labels[option]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

type IncidentFilterBarProps = Readonly<{
  filters: IncidentFilters;
  onChange: (filters: IncidentFilters) => void;
}>;

export function IncidentFilterBar({ filters, onChange }: IncidentFilterBarProps) {
  return (
    <div className="flex flex-wrap gap-space-sm">
      <FilterSelect
        label="Filter by status"
        allLabel="All statuses"
        options={INCIDENT_STATUSES}
        labels={STATUS_LABELS}
        value={filters.status}
        onChange={(value) =>
          onChange({ ...filters, status: isIncidentStatus(value) ? value : undefined })
        }
      />
      <FilterSelect
        label="Filter by trigger"
        allLabel="Auto and manual"
        options={TRIGGERS}
        labels={TRIGGER_LABELS}
        value={filters.triggered_by}
        onChange={(value) =>
          onChange({ ...filters, triggered_by: isTrigger(value) ? value : undefined })
        }
      />
    </div>
  );
}
