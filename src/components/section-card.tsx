import type { ReactNode } from "react";

type SectionCardProps = Readonly<{
  title: string;
  description: string;
  status?: ReactNode;
  children: ReactNode;
}>;

export function SectionCard({ title, description, status, children }: SectionCardProps) {
  return (
    <section className="flex min-w-0 flex-col gap-space-lg rounded-xl bg-surface-container-low p-space-md shadow-lg sm:p-space-lg">
      <div className="flex flex-col gap-space-xxs">
        <div className="flex flex-wrap items-center gap-space-sm">
          <h2 className="font-headline-sm text-headline-sm text-on-surface">{title}</h2>
          {status}
        </div>
        <p className="font-body-sm text-body-sm text-on-surface-variant">{description}</p>
      </div>
      {children}
    </section>
  );
}
