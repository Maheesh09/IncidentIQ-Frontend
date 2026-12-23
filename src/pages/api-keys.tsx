import { ApiKeyTable } from "@/components/api-keys/api-key-table";
import { CreateKeyDialog } from "@/components/api-keys/create-key-dialog";
import { useApiKeys } from "@/components/api-keys/use-api-keys";
import { AppShell } from "@/components/app/app-shell";
import { PageHeader } from "@/components/page-header";
import { EmptyState, ErrorState, PageSkeleton } from "@/components/states";
import { useIsOwner } from "@/lib/use-me";

function ApiKeyList({ canManage }: Readonly<{ canManage: boolean }>) {
  const { data: apiKeys, error, isPending, refetch } = useApiKeys();

  if (isPending) return <PageSkeleton rows={4} label="Loading API keys" />;
  if (!apiKeys) return <ErrorState error={error} onRetry={refetch} />;
  if (apiKeys.length === 0) {
    return (
      <EmptyState
        icon="key"
        title="No API keys yet"
        body={
          canManage
            ? "Create your first key to call the API from CI."
            : "An owner of your organisation can create one."
        }
      />
    );
  }
  return <ApiKeyTable apiKeys={apiKeys} canManage={canManage} />;
}

export default function ApiKeysPage() {
  const isOwner = useIsOwner();

  return (
    <AppShell>
      <div className="flex flex-col gap-space-lg">
        <PageHeader
          title="API keys"
          description="Keys let scripts and CI pipelines call the IncidentIQ API for your organisation."
          action={isOwner && <CreateKeyDialog />}
        />
        <ApiKeyList canManage={isOwner} />
      </div>
    </AppShell>
  );
}
