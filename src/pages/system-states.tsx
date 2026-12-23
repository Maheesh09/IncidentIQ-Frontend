import type { ReactNode } from "react";

import { EmptyState, ErrorState, PageSkeleton } from "@/components/states";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";

const SAMPLE_ERROR = new ApiError(503, { message: "The analysis service is unavailable." });

function Example({ name, children }: Readonly<{ name: string; children: ReactNode }>) {
  return (
    <section className="flex flex-col gap-space-sm">
      <h2 className="font-mono-code text-mono-code text-primary">{name}</h2>
      {children}
    </section>
  );
}

/** Design reference for the shared state components. Development only. */
export default function SystemStatesPage() {
  return (
    <main className="min-h-screen bg-background px-space-md py-space-2xl text-on-background">
      <div className="mx-auto flex max-w-max-content-width flex-col gap-space-xl">
        <header className="flex flex-col gap-space-xs">
          <h1 className="font-headline-lg text-headline-lg">System states</h1>
          <p className="font-body-base text-body-base text-on-surface-variant">
            The loading, empty and error views used across the app. This page is not available in
            production.
          </p>
        </header>
        <Example name="<EmptyState>">
          <EmptyState
            icon="verified_user"
            title="Nothing has broken yet"
            body="Incidents appear here as soon as an alert fires."
            action={<Button size="lg">Example action</Button>}
          />
        </Example>
        <Example name="<ErrorState>">
          <ErrorState error={SAMPLE_ERROR} onRetry={() => undefined} />
        </Example>
        <Example name="<PageSkeleton>">
          <PageSkeleton rows={3} />
        </Example>
      </div>
    </main>
  );
}
