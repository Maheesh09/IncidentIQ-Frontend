import type { ReactNode } from "react";

type PageHeaderProps = Readonly<{ title: string; description: string; action?: ReactNode }>;

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <header className="flex flex-col justify-between gap-space-md sm:flex-row sm:items-end">
      <div className="flex flex-col gap-space-xxs">
        <h1 className="font-headline-lg text-headline-lg text-on-surface">{title}</h1>
        <p className="max-w-2xl font-body-base text-body-base text-on-surface-variant">
          {description}
        </p>
      </div>
      {action}
    </header>
  );
}
