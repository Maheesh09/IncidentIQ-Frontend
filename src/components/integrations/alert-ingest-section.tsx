import { CodeBlock } from "@/components/code-block";
import { CopyField } from "@/components/copy-field";
import { SectionCard } from "@/components/section-card";
import { ErrorState, PageSkeleton } from "@/components/states";
import { StatusBadge } from "@/components/status-badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { IngestSettings } from "@/lib/api-models";
import { formatDateTime } from "@/lib/format";
import { useIsOwner } from "@/lib/use-me";

import { OwnerOnlyNote } from "./owner-only-note";
import { RotateToken } from "./rotate-token";
import { useIngestSettings } from "./use-ingest";

const TOKEN_PLACEHOLDER = "<TOKEN>";

function buildChannelCommand({ ingest_url, username }: IngestSettings): string {
  return [
    "gcloud beta monitoring channels create \\",
    '  --display-name="IncidentIQ" \\',
    "  --type=webhook_basicauth \\",
    `  --channel-labels="url=${ingest_url},username=${username},password=${TOKEN_PLACEHOLDER}"`,
  ].join("\n");
}

function SetupInstructions({ settings }: Readonly<{ settings: IngestSettings }>) {
  return (
    <Tabs defaultValue="console">
      <TabsList>
        <TabsTrigger value="console">Console</TabsTrigger>
        <TabsTrigger value="gcloud">gcloud</TabsTrigger>
      </TabsList>
      <TabsContent value="console" className="pt-space-xs">
        <ol className="list-decimal space-y-space-xs pl-space-lg font-body-sm text-body-sm text-on-surface-variant">
          <li>In Google Cloud, open Monitoring &gt; Alerting &gt; Edit notification channels.</li>
          <li>Next to Webhooks, click Add new.</li>
          <li>Paste the endpoint URL and turn on Use HTTP Basic Auth.</li>
          <li>Enter the username above, and the token as the password.</li>
          <li>Click Test connection, then Save.</li>
          <li>Add the channel to the alerting policies that should start an analysis.</li>
        </ol>
      </TabsContent>
      <TabsContent value="gcloud" className="flex flex-col gap-space-xs">
        <p className="font-body-sm text-body-sm text-on-surface-variant">
          Replace {TOKEN_PLACEHOLDER} with your token. A new token comes with this command filled
          in.
        </p>
        <CodeBlock label="gcloud command" code={buildChannelCommand(settings)} />
      </TabsContent>
    </Tabs>
  );
}

function TokenStatus({ settings }: Readonly<{ settings: IngestSettings }>) {
  if (!settings.has_token) {
    return (
      <p className="font-body-sm text-body-sm text-on-surface-variant">
        There is no token yet, so alerts are not accepted.
      </p>
    );
  }

  return (
    <dl className="grid gap-space-sm font-body-sm text-body-sm sm:grid-cols-3">
      <div>
        <dt className="text-on-surface-variant">Token</dt>
        <dd className="font-mono-code text-mono-code text-on-surface">
          {settings.token_prefix}
          <span aria-hidden="true">••••••••</span>
        </dd>
      </div>
      <div>
        <dt className="text-on-surface-variant">Created</dt>
        <dd className="text-on-surface">
          {settings.created_at ? formatDateTime(settings.created_at) : "Unknown"}
        </dd>
      </div>
      <div>
        <dt className="text-on-surface-variant">Last used</dt>
        <dd className="text-on-surface">
          {settings.last_used_at ? formatDateTime(settings.last_used_at) : "Never"}
        </dd>
      </div>
    </dl>
  );
}

export function AlertIngestSection() {
  const isOwner = useIsOwner();
  const { data: settings, error, isPending, refetch } = useIngestSettings();

  if (isPending) return <PageSkeleton rows={3} label="Loading alert settings" />;
  if (!settings) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <SectionCard
      title="Google Cloud alerts"
      description="Cloud Monitoring sends its alerts here, and each one starts an analysis."
      status={
        settings.has_token ? (
          <StatusBadge tone="success">Ready</StatusBadge>
        ) : (
          <StatusBadge tone="neutral">Not set up</StatusBadge>
        )
      }
    >
      <CopyField label="Endpoint URL" value={settings.ingest_url} />
      <CopyField label="Username" value={settings.username} />
      <TokenStatus settings={settings} />
      <div>{isOwner ? <RotateToken hasToken={settings.has_token} /> : <OwnerOnlyNote />}</div>
      <SetupInstructions settings={settings} />
    </SectionCard>
  );
}
