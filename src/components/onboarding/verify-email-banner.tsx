import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { refreshEmailVerification, resendVerificationEmail } from "@/lib/auth-actions";
import { getAuthErrorMessage } from "@/lib/auth-errors";

function reportError(error: unknown) {
  const message = getAuthErrorMessage(error);
  if (message) toast.error(message);
}

/** Asks for email verification and disappears once Firebase reports it done. */
export function VerifyEmailBanner({ email }: Readonly<{ email: string | null }>) {
  const [isPending, setIsPending] = useState(false);

  // People verify in another tab and come back, so check on return.
  useEffect(() => {
    const check = () => void refreshEmailVerification().catch(reportError);
    window.addEventListener("focus", check);
    return () => window.removeEventListener("focus", check);
  }, []);

  async function run(action: () => Promise<void>, successMessage?: string) {
    setIsPending(true);
    try {
      await action();
      if (successMessage) toast.success(successMessage);
    } catch (error) {
      reportError(error);
    } finally {
      setIsPending(false);
    }
  }

  return (
    <section
      aria-label="Verify your email"
      className="flex flex-col gap-space-sm rounded-xl border border-tertiary/30 bg-surface-container p-space-md"
    >
      <div className="flex items-start gap-space-sm">
        <Icon name="mark_email_unread" className="text-tertiary" />
        <div className="min-w-0">
          <h2 className="font-body-base text-body-base font-semibold text-on-surface">
            Verify your email
          </h2>
          <p className="break-words font-body-sm text-body-sm text-on-surface-variant">
            We sent a link to {email ?? "your address"}. Open it, then come back to this page.
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-space-xs">
        <Button size="sm" disabled={isPending} onClick={() => run(refreshEmailVerification)}>
          I have verified
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={isPending}
          onClick={() => run(resendVerificationEmail, "Verification email sent.")}
        >
          Resend email
        </Button>
      </div>
    </section>
  );
}
