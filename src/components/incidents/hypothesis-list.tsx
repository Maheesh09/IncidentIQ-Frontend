import { Progress } from "@/components/ui/progress";
import type { Hypothesis } from "@/lib/api-models";
import { formatPercent } from "@/lib/format";

function HypothesisCard({ hypothesis }: Readonly<{ hypothesis: Hypothesis }>) {
  const { rank, confidence, root_cause, evidence, reasoning } = hypothesis;

  return (
    <li className="flex flex-col gap-space-md rounded-lg bg-surface-container-lowest p-space-md">
      <div className="flex flex-wrap items-center justify-between gap-space-sm font-mono-badge text-mono-badge text-on-surface-variant">
        <span>{rank === 1 ? "Most likely cause" : `Alternative ${rank - 1}`}</span>
        <span className="flex items-center gap-space-xs">
          <Progress value={confidence * 100} aria-hidden className="w-24" />
          {formatPercent(confidence)} confidence
        </span>
      </div>
      <h3 className="wrap-anywhere font-headline-sm text-headline-sm text-on-surface">
        {root_cause}
      </h3>
      {evidence.length > 0 && (
        <div className="flex flex-col gap-space-xs">
          <h4 className="font-body-sm text-body-sm font-semibold text-on-surface">Evidence</h4>
          <ul className="flex list-disc flex-col gap-space-xxs pl-space-md font-body-sm text-body-sm text-on-surface-variant">
            {evidence.map((item, index) => (
              <li key={index} className="wrap-anywhere">
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}
      {reasoning && (
        <p className="whitespace-pre-line wrap-anywhere font-body-sm text-body-sm text-on-surface-variant">
          {reasoning}
        </p>
      )}
    </li>
  );
}

export function HypothesisList({ hypotheses }: Readonly<{ hypotheses: readonly Hypothesis[] }>) {
  return (
    <ol className="flex flex-col gap-space-md">
      {hypotheses.map((hypothesis) => (
        <HypothesisCard
          key={`${hypothesis.rank}-${hypothesis.root_cause}`}
          hypothesis={hypothesis}
        />
      ))}
    </ol>
  );
}
