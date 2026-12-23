import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";

import { EmailField } from "@/components/auth/auth-fields";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthLayout } from "@/components/auth/auth-layout";
import { requestPasswordReset } from "@/lib/auth-actions";
import { forgotPasswordSchema } from "@/lib/auth-schemas";

export default function ForgotPasswordPage() {
  const form = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  return (
    <AuthLayout
      title="Reset your password"
      description="Enter your work email and we will send you a reset link."
    >
      {form.formState.isSubmitSuccessful ? (
        <p
          role="status"
          className="rounded-xl bg-surface-container p-space-md font-body-base text-body-base text-on-surface"
        >
          If an account exists, we sent a link. Check your inbox and your spam folder.
        </p>
      ) : (
        <AuthForm
          form={form}
          submitLabel="Send reset link"
          onSubmit={({ email }) => requestPasswordReset(email)}
        >
          <EmailField control={form.control} name="email" />
        </AuthForm>
      )}
      <Link
        to="/login"
        className="text-center font-body-sm text-body-sm text-primary-fixed-dim hover:underline"
      >
        Back to sign in
      </Link>
    </AuthLayout>
  );
}
