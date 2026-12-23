import { Link } from "@tanstack/react-router";

import { SectionCard } from "@/components/section-card";
import { ErrorState, PageSkeleton } from "@/components/states";
import type { RcaReport } from "@/lib/api-models";
import { formatDuration } from "@/lib/format";

import { CommitList } from "./commit-list";
import { FeedbackSection } from "./feedback-section";
import { HypothesisList } from "./hypothesis-list";
import { useIncidentReport } from "./use-incident";

function Notes({ notes }: Readonly<{ notes: readonly string[] }>) {
  return (
    <div className="flex flex-col gap-space-xxs rounded-lg border border-outline-variant p-space-sm font-body-sm text-body-sm text-on-surface-variant">
      {notes.map((note) => (
        <p key={note} className="wrap-anywhere">
          {note}
        </p>
      ))}
      <Link to="/integrations" className="w-fit text-tertiary hover:underline">
        Open integrations
      </Link>
    </div>
  );
}

function Text({ children }: Readonly<{ children: string }>) {
  return (
    <p className="whitespace-pre-line wrap-anywhere font-body-base text-body-base text-on-surface">
      {children}
    </p>
  );
}

function describeDuration({ analysis_duration_seconds: seconds }: RcaReport): string {
  return seconds === null ? "What we found." : `What we found in ${formatDuration(seconds)}.`;
}

function Report({ report }: Readonly<{ report: RcaReport }>) {
  const { summary, notes = [], root_causes, commits = [], timeline } = report;

  return (
    <>
      <SectionCard title="Summary" description={describeDuration(report)}>
        <Text>{summary}</Text>
        {notes.length > 0 && <Notes notes={notes} />}
      </SectionCard>
      {root_causes.length > 0 && (
        <SectionCard title="Possible causes" description="Most likely first.">
          <HypothesisList hypotheses={root_causes} />
        </SectionCard>
      )}
      {root_causes.length > 0 && <FeedbackSection report={report} />}
      {report.immediate_fix && (
        <SectionCard title="Immediate fix" description="Check it before you run it in production.">
          <Text>{report.immediate_fix}</Text>
        </SectionCard>
      )}
      {report.prevention_note && (
        <SectionCard title="Prevention" description="How to keep this from happening again.">
          <Text>{report.prevention_note}</Text>
        </SectionCard>
      )}
      {commits.length > 0 && (
        <SectionCard title="Recent deploys" description="Commits from around the incident.">
          <CommitList commits={commits} />
        </SectionCard>
      )}
      {timeline.length > 0 && (
        <SectionCard title="Timeline" description="What happened, in order.">
          <ol className="flex flex-col gap-space-xs border-l border-outline-variant pl-space-md font-body-sm text-body-sm text-on-surface">
            {timeline.map((entry, index) => (
              <li key={index} className="wrap-anywhere">
                {entry}
              </li>
            ))}
          </ol>
        </SectionCard>
      )}
    </>
  );
}

export function IncidentReport({ incidentId }: Readonly<{ incidentId: string }>) {
  const { data: report, error, isPending, refetch } = useIncidentReport(incidentId);

  if (isPending) return <PageSkeleton label="Loading report" />;
  if (!report) return <ErrorState error={error} onRetry={refetch} />;
  return <Report report={report} />;
}
