import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/error-message";

import { StatePanel } from "./state-panel";

type ErrorStateProps = Readonly<{
  error: unknown;
  title?: string;
  onRetry?: () => unknown;
}>;

/** Shown when a request failed. Pass the query's `refetch` as `onRetry`. */
export function ErrorState({ error, title = "Something went wrong", onRetry }: ErrorStateProps) {
  return (
    <StatePanel
      tone="error"
      icon="warning"
      title={title}
      body={getErrorMessage(error)}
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
