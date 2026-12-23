import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Icon } from "@/components/icon";
import { OneTimeSecret } from "@/components/one-time-secret";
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
          <>
            <OneTimeSecret label="API key" value={createdKey.api_key} />
            <DialogFooter>
              <Button onClick={() => handleOpenChange(false)}>I have saved it</Button>
            </DialogFooter>
          </>
        ) : (
          <KeyForm error={error} isPending={isPending} onSubmit={(values) => mutate(values)} />
        )}
      </DialogContent>
    </Dialog>
  );
}
