import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api";
import { useApiMutation } from "@/lib/api-hooks";
import type { Me, NewOrganisation } from "@/lib/api-models";
import { useAuth } from "@/lib/auth-context";
import { getErrorMessage } from "@/lib/error-message";

import { StepCard } from "./step-card";
import { VerifyEmailBanner } from "./verify-email-banner";

// Same limits as CreateOrganisationRequest in the backend.
const organisationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Use at least 2 characters.")
    .max(255, "Use at most 255 characters."),
});

type OrganisationValues = z.infer<typeof organisationSchema>;

const hasStatus = (error: unknown, status: number) =>
  error instanceof ApiError && error.status === status;

export function OrganisationStep() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const refreshMe = () => queryClient.invalidateQueries({ queryKey: ["me"] });

  const form = useForm<OrganisationValues>({
    resolver: zodResolver(organisationSchema),
    defaultValues: { name: "" },
  });

  // The next step appears once /me returns the organisation.
  const createOrganisation = useApiMutation<Me, NewOrganisation>({
    path: "/me/organisation",
    onSuccess: refreshMe,
    onError: async (error) => {
      if (!hasStatus(error, 409)) return;
      toast.info("You already belong to an organisation.");
      await refreshMe();
    },
  });

  const { error, isPending } = createOrganisation;
  const isUnverified = user !== null && !user.emailVerified;
  const showError = error && !hasStatus(error, 409) && !(isUnverified && hasStatus(error, 403));

  return (
    <StepCard
      title="Name your organisation"
      description="Your team's incidents, API keys and connections belong to it."
    >
      {isUnverified && <VerifyEmailBanner email={user.email} />}
      <Form {...form}>
        <form
          noValidate
          onSubmit={form.handleSubmit((values) => createOrganisation.mutate(values))}
          className="flex flex-col gap-space-md"
        >
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Organisation name</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    autoComplete="organization"
                    placeholder="Acme SRE"
                    className="h-11 rounded-xl bg-surface-container-lowest px-space-md"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          {showError && (
            <p role="alert" className="font-body-sm text-body-sm text-error">
              {getErrorMessage(error)}
            </p>
          )}
          <Button type="submit" className="h-12 rounded-xl" disabled={isPending || isUnverified}>
            {isPending ? "Creating…" : "Create organisation"}
          </Button>
        </form>
      </Form>
    </StepCard>
  );
}
