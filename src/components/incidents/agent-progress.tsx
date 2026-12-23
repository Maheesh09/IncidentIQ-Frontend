import { Icon } from "@/components/icon";
import { SectionCard } from "@/components/section-card";
import type { IncidentDetails } from "@/lib/api-models";
import { formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

const AGENTS = [
  { type: "triage", label: "Triage" },
  { type: "log_analysis", label: "Log analysis" },
  { type: "deploy_correlation", label: "Deploy correlation" },
  { type: "synthesis", label: "Synthesis" },
  { type: "report", label: "Report" },
] as const;

const STEPS = {
  done: { icon: "check_circle", text: "Done", className: "text-emerald-300" },
  running: { icon: "progress_activity", text: "Running", className: "text-tertiary" },
  waiting: { icon: "schedule", text: "Waiting", className: "text-outline" },
} as const;

function getStep(incident: IncidentDetails, agentType: string): keyof typeof STEPS {
  if (incident.agents_completed.includes(agentType)) return "done";
  return incident.current_agent === agentType ? "running" : "waiting";
}

function describe({ status, elapsed_seconds }: IncidentDetails): string {
  if (status === "pending") {
    return "The analysis starts when this incident has logs. Upload them with the API.";
  }
  if (status === "queued") return "The analysis starts in a moment. This page updates by itself.";
  const elapsed =
    elapsed_seconds === null ? "" : ` Running for ${formatDuration(elapsed_seconds)}.`;
  return `This page updates by itself.${elapsed}`;
}

export function AgentProgress({ incident }: Readonly<{ incident: IncidentDetails }>) {
  return (
    <SectionCard title="Analysis progress" description={describe(incident)}>
      <ol className="grid gap-space-xs sm:grid-cols-5">
        {AGENTS.map(({ type, label }) => {
          const step = getStep(incident, type);
          const { icon, text, className } = STEPS[step];
          return (
            <li
              key={type}
              className="flex items-center gap-space-xs rounded-lg bg-surface-container-lowest p-space-sm"
            >
              <Icon
                name={icon}
                className={cn(className, step === "running" && "motion-safe:animate-spin")}
              />
              <span className="flex min-w-0 flex-col font-body-sm text-body-sm">
                <span className="text-on-surface">{label}</span>
                <span className={className}>{text}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </SectionCard>
  );
}
