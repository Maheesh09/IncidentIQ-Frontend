import { useId, useState } from "react";
import { toast } from "sonner";

import { CodeBlock } from "@/components/code-block";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { OneTimeSecret } from "@/components/one-time-secret";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import type { RotatedIngestToken } from "@/lib/api-models";
import { getErrorMessage } from "@/lib/error-message";
import { formatDateTime } from "@/lib/format";

import { useRotateIngestToken } from "./use-ingest";

type NewTokenDialogProps = Readonly<{
  rotated: RotatedIngestToken;
  replacedToken: boolean;
  onClose: () => void;
}>;

function describeOldToken(rotated: RotatedIngestToken): string {
  return rotated.previous_token_valid_until
    ? `The previous token works until ${formatDateTime(rotated.previous_token_valid_until)}.`
    : "The previous token no longer works.";
}

function NewTokenDialog({ rotated, replacedToken, onClose }: NewTokenDialogProps) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="max-h-dvh overflow-y-auto"
        // A stray click must not close the only view of the token.
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>Your ingest token</DialogTitle>
          <DialogDescription>
            Use it as the password of the notification channel.{" "}
            {replacedToken && describeOldToken(rotated)}
          </DialogDescription>
        </DialogHeader>
        <OneTimeSecret label="token" value={rotated.token} />
        <div className="flex min-w-0 flex-col gap-space-xs">
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Or create the channel with this command. It contains the token.
          </p>
          <CodeBlock label="gcloud command" code={rotated.gcloud_command} />
        </div>
        <DialogFooter>
          <Button onClick={onClose}>I have saved it</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Creates the first ingest token, or replaces the current one after a confirmation. */
export function RotateToken({ hasToken }: Readonly<{ hasToken: boolean }>) {
  const leakedId = useId();
  const [isLeaked, setIsLeaked] = useState(false);
  // Remembered from before the request: afterwards there always is a token.
  const [replacedToken, setReplacedToken] = useState(false);
  const { data: rotated, isPending, mutate, reset } = useRotateIngestToken();

  function rotate() {
    setReplacedToken(hasToken);
    mutate(
      { revoke_previous: isLeaked },
      { onError: (error) => toast.error(getErrorMessage(error)) },
    );
  }

  function close() {
    setIsLeaked(false);
    reset();
  }

  return (
    <>
      {hasToken ? (
        <ConfirmDialog
          trigger={
            <Button variant="outline" disabled={isPending}>
              Rotate token
            </Button>
          }
          title="Rotate the ingest token?"
          description="Existing notification channels keep working for 24 hours. Update them with the new token before then."
          confirmLabel="Rotate token"
          onConfirm={rotate}
        >
          <div className="flex items-start gap-space-xs">
            <Checkbox
              id={leakedId}
              checked={isLeaked}
              onCheckedChange={(checked) => setIsLeaked(checked === true)}
            />
            <Label htmlFor={leakedId}>
              The current token leaked. Stop it now, without the 24 hours.
            </Label>
          </div>
        </ConfirmDialog>
      ) : (
        <Button disabled={isPending} onClick={rotate}>
          Create token
        </Button>
      )}
      {rotated && (
        <NewTokenDialog rotated={rotated} replacedToken={replacedToken} onClose={close} />
      )}
    </>
  );
}
