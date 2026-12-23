import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ApiKey } from "@/lib/api-models";
import { getErrorMessage } from "@/lib/error-message";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

import { useRevokeApiKey } from "./use-api-keys";

function RevokeButton({ apiKey }: Readonly<{ apiKey: ApiKey }>) {
  const revoke = useRevokeApiKey();

  const handleConfirm = () =>
    revoke.mutate(
      { id: apiKey.id },
      {
        onSuccess: () => toast.success(`Key "${apiKey.name}" revoked.`),
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    );

  return (
    <ConfirmDialog
      trigger={
        <Button
          variant="ghost"
          size="sm"
          className="text-error"
          disabled={revoke.isPending}
          aria-label={`Revoke ${apiKey.name}`}
        >
          Revoke
        </Button>
      }
      title={`Revoke "${apiKey.name}"?`}
      description="Anything that uses this key stops working immediately. This cannot be undone."
      confirmLabel="Revoke key"
      onConfirm={handleConfirm}
    />
  );
}

type ApiKeyTableProps = Readonly<{ apiKeys: readonly ApiKey[]; canManage: boolean }>;

export function ApiKeyTable({ apiKeys, canManage }: ApiKeyTableProps) {
  return (
    <div className="overflow-hidden rounded-xl bg-surface-container-low">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Prefix</TableHead>
            <TableHead>Created</TableHead>
            <TableHead>Last used</TableHead>
            <TableHead>Status</TableHead>
            {canManage && (
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {apiKeys.map((apiKey) => (
            <TableRow key={apiKey.id} className={cn(!apiKey.is_active && "opacity-60")}>
              <TableCell className="font-medium text-on-surface">{apiKey.name}</TableCell>
              <TableCell>
                <code className="font-mono-code text-mono-code">{apiKey.key_prefix}…</code>
              </TableCell>
              <TableCell className="whitespace-nowrap">
                {formatDateTime(apiKey.created_at)}
              </TableCell>
              <TableCell className="whitespace-nowrap">
                {apiKey.last_used_at ? formatDateTime(apiKey.last_used_at) : "Never"}
              </TableCell>
              <TableCell>
                {apiKey.is_active ? (
                  <StatusBadge tone="success">Active</StatusBadge>
                ) : (
                  <StatusBadge tone="neutral">Revoked</StatusBadge>
                )}
              </TableCell>
              {canManage && (
                <TableCell className="text-right">
                  {apiKey.is_active && <RevokeButton apiKey={apiKey} />}
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
