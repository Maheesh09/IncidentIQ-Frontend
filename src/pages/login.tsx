import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";

import { EmailField, PasswordField } from "@/components/auth/auth-fields";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthLayout } from "@/components/auth/auth-layout";
import { GoogleButton } from "@/components/auth/google-button";
import { SignedOutOnly } from "@/components/auth/signed-out-only";
import { signInWithEmail } from "@/lib/auth-actions";
import { loginSchema } from "@/lib/auth-schemas";
import type { RedirectSearch } from "@/lib/safe-redirect";

export default function LoginPage({ redirect }: Readonly<RedirectSearch>) {
  const form = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  return (
    <AuthLayout title="Sign in to IncidentIQ" description="See what broke, and why.">
      <SignedOutOnly redirect={redirect}>
        <GoogleButton label="Continue with Google" />
        <AuthForm
          form={form}
          submitLabel="Sign in"
          onSubmit={({ email, password }) => signInWithEmail(email, password)}
        >
          <EmailField control={form.control} name="email" />
          <PasswordField control={form.control} name="password" autoComplete="current-password" />
          <Link
            to="/forgot-password"
            className="w-fit font-body-sm text-body-sm text-primary-fixed-dim hover:underline"
          >
            Forgot password?
          </Link>
        </AuthForm>
        <p className="text-center font-body-sm text-body-sm text-on-surface-variant">
          New to IncidentIQ?{" "}
          <Link
            to="/signup"
            search={{ redirect }}
            className="font-medium text-primary-fixed-dim hover:underline"
          >
            Create an account
          </Link>
        </p>
      </SignedOutOnly>
    </AuthLayout>
  );
}
