import type { ReactNode } from "react";
import type { FieldValues, UseFormReturn } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useAuth } from "@/lib/auth-context";
import { getAuthErrorMessage } from "@/lib/auth-errors";

type AuthFormProps<TValues extends FieldValues> = Readonly<{
  form: UseFormReturn<TValues>;
  submitLabel: string;
  onSubmit: (values: TValues) => Promise<void>;
  children: ReactNode;
}>;

/** Form frame shared by the auth pages: runs `onSubmit` and shows a readable error. */
export function AuthForm<TValues extends FieldValues>({
  form,
  submitLabel,
  onSubmit,
  children,
}: AuthFormProps<TValues>) {
  const { isLoading } = useAuth();
  const { errors, isSubmitting } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    try {
      await onSubmit(values);
    } catch (error) {
      const message = getAuthErrorMessage(error);
      if (message) form.setError("root", { message });
    }
  });

  return (
    <Form {...form}>
      {/* POST, so a submit before the page is interactive can never put the
          password in the URL. */}
      <form method="post" noValidate onSubmit={submit}>
        {/* Disabled until the page is interactive: React would discard earlier typing. */}
        <fieldset disabled={isLoading} className="flex min-w-0 flex-col gap-space-md">
          {children}
          {errors.root?.message && (
            <p role="alert" className="font-body-sm text-body-sm text-error">
              {errors.root.message}
            </p>
          )}
          <Button type="submit" className="h-12 rounded-xl" disabled={isSubmitting}>
            {isSubmitting ? "Please wait…" : submitLabel}
          </Button>
        </fieldset>
      </form>
    </Form>
  );
}
