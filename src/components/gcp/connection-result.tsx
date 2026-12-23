import { CodeBlock } from "@/components/code-block";
import type { LogSourceTestCode, LogSourceTestResult } from "@/lib/api-models";

/** For these codes `fix` is a command to run. For the others it is a sentence. */
const CODES_WITH_COMMAND: ReadonlySet<LogSourceTestCode | undefined> = new Set([
  "permission_denied",
  "api_disabled",
] as const);

function describeSamples(count: number): string {
  return count > 0
    ? "We can read your logs."
    : "Access works. No log entry matched in the last 24 hours, which is fine.";
}

export function ConnectionResult({ result }: Readonly<{ result: LogSourceTestResult }>) {
  if (result.ok) {
    return (
      <p
        role="status"
        className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-space-sm font-body-sm text-body-sm text-emerald-300"
      >
        {describeSamples(result.sample_count ?? 0)}
      </p>
    );
  }

  return (
    <div
      role="alert"
      className="flex flex-col gap-space-sm rounded-lg border border-error/30 bg-error-container/20 p-space-sm font-body-sm text-body-sm"
    >
      <p className="break-words text-error">{result.message}</p>
      {result.fix &&
        (CODES_WITH_COMMAND.has(result.code) ? (
          <CodeBlock label="fix command" code={result.fix} />
        ) : (
          <p className="text-on-surface">{result.fix}</p>
        ))}
    </div>
  );
}
