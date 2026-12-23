import type { ReactNode } from "react";

import { PageSkeleton } from "@/components/states";

/** Centred frame for states that replace the whole screen. */
export function FullPage({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-space-lg bg-background p-space-md">
      <div className="w-full max-w-3xl">{children}</div>
    </main>
  );
}

export function FullPageSkeleton() {
  return (
    <FullPage>
      <PageSkeleton />
    </FullPage>
  );
}
