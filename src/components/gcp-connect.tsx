import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { ConnectionResult } from "@/components/gcp/connection-result";
import { gcpConnectionSchema, type GcpConnectionValues } from "@/components/gcp/gcp-schema";
import { GrantInstructions } from "@/components/gcp/grant-instructions";
import {
  toTestBody,
  useGcpConnectionInfo,
  useSaveLogSource,
  useTestLogSource,
} from "@/components/gcp/use-gcp-connection";
import { ErrorState, PageSkeleton } from "@/components/states";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import type { GcpConnectionInfo } from "@/lib/api-models";
import { getErrorMessage } from "@/lib/error-message";

const GUIDE_URL = "https://github.com/Maheesh09/IncidentIQ/blob/main/docs/gcp-setup.md";

type GcpConnectProps = Readonly<{
  /** The project that is connected now, if any. */
  currentProjectId?: string | null | undefined;
  onSaved?: (() => void) | undefined;
}>;

type ConnectFormProps = GcpConnectProps & Readonly<{ info: GcpConnectionInfo }>;

function ConnectForm({ info, currentProjectId, onSaved }: ConnectFormProps) {
  const test = useTestLogSource();
  const save = useSaveLogSource();
  const form = useForm<GcpConnectionValues>({
    resolver: zodResolver(gcpConnectionSchema),
    defaultValues: { projectId: currentProjectId ?? "", logFilter: "" },
  });

  const result = test.data;
  const error = test.error ?? save.error;
  const isBusy = test.isPending || save.isPending;

  const handleTest = form.handleSubmit((values) => {
    save.reset();
    test.mutate(toTestBody(values));
  });

  const handleSave = form.handleSubmit((values) => {
    save.mutate(
      { ...toTestBody(values), source_type: "gcp_logging", auth_mode: "impersonation" },
      {
        onSuccess: () => {
          toast.success(`Connected to ${values.projectId}.`);
          onSaved?.();
        },
      },
    );
  });

  // A result only counts for the values it was made with.
  const clearResult = () => {
    test.reset();
    save.reset();
  };

  return (
    <div className="flex flex-col gap-space-lg">
      <GrantInstructions info={info} projectId={form.watch("projectId")} />
      <Form {...form}>
        <form noValidate onSubmit={handleTest} className="flex flex-col gap-space-md">
          <FormField
            control={form.control}
            name="projectId"
            rules={{ onChange: clearResult }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Google Cloud project ID</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    disabled={isBusy}
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="acme-prod"
                    className="h-11 bg-surface-container-lowest font-mono-code"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="logFilter"
            rules={{ onChange: clearResult }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Log filter (optional)</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    disabled={isBusy}
                    autoComplete="off"
                    spellCheck={false}
                    placeholder='resource.type="cloud_run_revision"'
                    className="h-11 bg-surface-container-lowest font-mono-code"
                  />
                </FormControl>
                <FormDescription>
                  Limits what we read. Without one, we read entries of severity ERROR or higher.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          {result && <ConnectionResult result={result} />}
          {error && (
            <p role="alert" className="font-body-sm text-body-sm text-error">
              {getErrorMessage(error)}
            </p>
          )}
          <div className="flex flex-wrap gap-space-xs">
            <Button type="submit" variant="outline" size="lg" disabled={isBusy}>
              {test.isPending ? "Testing…" : "Test connection"}
            </Button>
            <Button size="lg" type="button" disabled={isBusy || !result?.ok} onClick={handleSave}>
              {save.isPending ? "Saving…" : "Save"}
            </Button>
            {result && !result.ok && (
              <Button
                size="lg"
                type="button"
                variant="ghost"
                disabled={isBusy}
                onClick={handleSave}
              >
                Save anyway
              </Button>
            )}
          </div>
        </form>
      </Form>
      <a
        href={GUIDE_URL}
        target="_blank"
        rel="noreferrer"
        className="w-fit font-body-sm text-body-sm text-primary-fixed-dim hover:underline"
      >
        Read the full setup guide
      </a>
    </div>
  );
}

/** Connects a Google Cloud project without a key: grant, test, save. Owners only. */
export function GcpConnect({ currentProjectId, onSaved }: GcpConnectProps) {
  const { data: info, error, isPending, refetch } = useGcpConnectionInfo();

  if (isPending) return <PageSkeleton rows={3} label="Preparing your service account" />;
  if (!info) return <ErrorState error={error} onRetry={refetch} />;
  return <ConnectForm info={info} currentProjectId={currentProjectId} onSaved={onSaved} />;
}
