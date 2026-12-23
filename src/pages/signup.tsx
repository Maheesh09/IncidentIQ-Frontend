import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";

import { EmailField, PasswordField } from "@/components/auth/auth-fields";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthLayout } from "@/components/auth/auth-layout";
import { GoogleButton } from "@/components/auth/google-button";
import { SignedOutOnly } from "@/components/auth/signed-out-only";
import { signUpWithEmail } from "@/lib/auth-actions";
import { MIN_PASSWORD_LENGTH, signupSchema } from "@/lib/auth-schemas";
import type { RedirectSearch } from "@/lib/safe-redirect";

export default function SignupPage({ redirect }: Readonly<RedirectSearch>) {
  const form = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: { email: "", password: "" },
  });

  return (
    <AuthLayout
      title="Create your account"
      description="We will email you a link to verify your address."
    >
      <SignedOutOnly redirect={redirect}>
        <GoogleButton label="Sign up with Google" />
        <AuthForm
          form={form}
          submitLabel="Create account"
          onSubmit={({ email, password }) => signUpWithEmail(email, password)}
        >
          <EmailField control={form.control} name="email" />
          <PasswordField
            control={form.control}
            name="password"
            autoComplete="new-password"
            hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
          />
        </AuthForm>
        <p className="text-center font-body-sm text-body-sm text-on-surface-variant">
          Already have an account?{" "}
          <Link
            to="/login"
            search={{ redirect }}
            className="font-medium text-primary-fixed-dim hover:underline"
          >
            Sign in
          </Link>
        </p>
      </SignedOutOnly>
    </AuthLayout>
  );
}
