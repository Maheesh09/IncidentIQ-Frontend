import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { CopyButton } from "@/components/copy-button";
import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { getErrorMessage } from "@/lib/error-message";

import { useCreateApiKey } from "./use-api-keys";

// Same limits as CreateAPIKeyRequest in the backend.
const keySchema = z.object({
  name: z.string().trim().min(1, "Give the key a name.").max(100, "Use at most 100 characters."),
});

type KeyValues = z.infer<typeof keySchema>;

type KeyFormProps = Readonly<{
  error: Error | null;
  isPending: boolean;
  onSubmit: (values: KeyValues) => void;
}>;

function KeyForm({ error, isPending, onSubmit }: KeyFormProps) {
  const form = useForm<KeyValues>({
    resolver: zodResolver(keySchema),
    defaultValues: { name: "" },
  });

  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-col gap-space-md"
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input {...field} autoComplete="off" placeholder="CI pipeline" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {error && (
          <p role="alert" className="font-body-sm text-body-sm text-error">
            {getErrorMessage(error)}
          </p>
        )}
        <DialogFooter>
          <Button type="submit" disabled={isPending}>
            {isPending ? "Creating…" : "Create key"}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}

function NewKey({ rawKey, onDone }: Readonly<{ rawKey: string; onDone: () => void }>) {
  return (
    <div className="flex min-w-0 flex-col gap-space-md">
      <p className="flex items-start gap-space-xs rounded-lg bg-error-container/30 p-space-sm font-body-sm text-body-sm text-on-error-container">
        <Icon name="warning" className="text-[18px]" />
        Copy this key now. It cannot be shown again.
      </p>
      <div className="flex items-center gap-space-sm rounded-lg bg-surface-container-low p-space-sm">
        <code className="min-w-0 flex-1 select-all break-all font-mono-code text-mono-code">
          {rawKey}
        </code>
        <CopyButton value={rawKey} label="API key" />
      </div>
      <DialogFooter>
        <Button onClick={onDone}>I have saved it</Button>
      </DialogFooter>
    </div>
  );
}

export function CreateKeyDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const { data: createdKey, error, isPending, mutate, reset } = useCreateApiKey();

  function handleOpenChange(open: boolean) {
    setIsOpen(open);
    if (!open) reset();
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button size="lg">
          <Icon name="add" className="text-[18px]" />
          Create key
        </Button>
      </DialogTrigger>
      <DialogContent
        // A stray click must not close the only view of the key.
        onInteractOutside={(event) => createdKey && event.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>
            {createdKey ? `Key "${createdKey.name}" created` : "Create key"}
          </DialogTitle>
          <DialogDescription>
            {createdKey
              ? "Store it in a secret manager, never in source code."
              : "Name it after the place that will use it."}
          </DialogDescription>
        </DialogHeader>
        {createdKey ? (
          <NewKey rawKey={createdKey.api_key} onDone={() => handleOpenChange(false)} />
        ) : (
          <KeyForm error={error} isPending={isPending} onSubmit={(values) => mutate(values)} />
        )}
      </DialogContent>
    </Dialog>
  );
}
