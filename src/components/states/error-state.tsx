import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";

import { StatePanel } from "./state-panel";

type ErrorStateProps = Readonly<{
  error: unknown;
  title?: string;
  onRetry?: () => unknown;
}>;

const FALLBACK_MESSAGE = "We could not reach IncidentIQ. Check your connection and try again.";

/** Only ApiError messages are written for users; anything else could leak internals. */
function toMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : FALLBACK_MESSAGE;
}

/** Shown when a request failed. Pass the query's `refetch` as `onRetry`. */
export function ErrorState({ error, title = "Something went wrong", onRetry }: ErrorStateProps) {
  return (
    <StatePanel
      tone="error"
      icon="warning"
      title={title}
      body={toMessage(error)}
      action={
        onRetry && (
          <Button variant="outline" size="lg" onClick={() => onRetry()}>
            <Icon name="replay" className="text-[18px]" />
            Retry
          </Button>
        )
      }
    />
  );
}
