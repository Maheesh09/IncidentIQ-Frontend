import type { ReactNode } from "react";

type StepCardProps = Readonly<{ title: string; description: string; children: ReactNode }>;

export function StepCard({ title, description, children }: StepCardProps) {
  return (
    <section className="flex flex-col gap-space-lg rounded-xl border border-surface-container-high bg-surface-container-low p-space-lg shadow-xl sm:p-space-xl">
      <div className="flex flex-col gap-space-xs">
        <h1 className="font-headline-lg text-headline-lg text-on-surface">{title}</h1>
        <p className="font-body-base text-body-base text-on-surface-variant">{description}</p>
      </div>
      {children}
    </section>
  );
}
