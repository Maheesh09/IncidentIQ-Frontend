import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { SectionCard } from "@/components/section-card";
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
import { useApiMutation } from "@/lib/api-hooks";
import type { OrganisationDetails, OrganisationUpdate } from "@/lib/api-models";
import { getErrorMessage } from "@/lib/error-message";
import { useIsOwner } from "@/lib/use-me";
import { ORGANISATION_QUERY_KEY } from "@/lib/use-organisation";

import { repositorySchema, type RepositoryValues } from "./repository-schema";

function RepositoryForm({ currentUrl }: Readonly<{ currentUrl: string | null }>) {
  const queryClient = useQueryClient();
  const form = useForm<RepositoryValues>({
    resolver: zodResolver(repositorySchema),
    defaultValues: { url: currentUrl ?? "" },
  });

  const update = useApiMutation<unknown, OrganisationUpdate>({
    path: "/management/organisation",
    method: "PATCH",
    onSuccess: () => {
      toast.success("Default repository saved.");
      return queryClient.invalidateQueries({ queryKey: ORGANISATION_QUERY_KEY });
    },
  });

  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit(({ url }) =>
          update.mutate({ default_github_repo_url: url || null }),
        )}
        className="flex flex-col gap-space-md"
      >
        <FormField
          control={form.control}
          name="url"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Repository URL</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  type="url"
                  autoComplete="off"
                  placeholder="https://github.com/acme/checkout"
                  className="h-11 bg-surface-container-lowest"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {update.error && (
          <p role="alert" className="font-body-sm text-body-sm text-error">
            {getErrorMessage(update.error)}
          </p>
        )}
        <Button type="submit" className="w-fit" disabled={update.isPending}>
          {update.isPending ? "Saving…" : "Save"}
        </Button>
      </form>
    </Form>
  );
}

export function DefaultRepositorySection({
  organisation,
}: Readonly<{ organisation: OrganisationDetails }>) {
  const isOwner = useIsOwner();
  const url = organisation.default_github_repo_url ?? null;

  return (
    <SectionCard
      title="Default repository"
      description="Alerts do not say which code they are about. We check this repository's deploys."
    >
      {isOwner ? (
        <RepositoryForm currentUrl={url} />
      ) : (
        <p className="break-all font-mono-code text-mono-code text-on-surface">
          {url ?? "Not set"}
        </p>
      )}
    </SectionCard>
  );
}
