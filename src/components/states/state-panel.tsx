import type { ReactNode } from "react";

import { Icon } from "@/components/icon";
import { cn } from "@/lib/utils";

type StatePanelProps = Readonly<{
  icon: string;
  title: string;
  body: ReactNode;
  action?: ReactNode;
  tone?: "neutral" | "error";
}>;

const TONES = {
  neutral: { glow: "bg-primary-container/10", badge: "bg-surface-container text-outline" },
  error: { glow: "bg-error-container/20", badge: "bg-error-container/25 text-error" },
} as const;

/** Layout shared by EmptyState and ErrorState: icon, title, text and an optional action. */
export function StatePanel({ icon, title, body, action, tone = "neutral" }: StatePanelProps) {
  const { glow, badge } = TONES[tone];

  return (
    <section
      role={tone === "error" ? "alert" : undefined}
      className="relative flex w-full flex-col items-center justify-center overflow-hidden rounded-xl bg-surface-container-low px-card-padding py-space-3xl text-center shadow-lg"
    >
      <div
        className={cn(
          "pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full blur-3xl",
          glow,
        )}
      />
      <div
        className={cn("mb-space-lg flex h-16 w-16 items-center justify-center rounded-full", badge)}
      >
        <Icon name={icon} className="text-[32px]" />
      </div>
      <h2 className="mb-space-xs font-headline-md text-headline-md text-on-surface">{title}</h2>
      <div className="max-w-md font-body-base text-body-base text-on-surface-variant">{body}</div>
      {action && <div className="mt-space-xl">{action}</div>}
    </section>
  );
}
