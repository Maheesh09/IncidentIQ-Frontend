import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const TONES = {
  success: "bg-emerald-500/15 text-emerald-300",
  info: "bg-tertiary/15 text-tertiary",
  danger: "bg-error-container/40 text-error",
  neutral: "bg-surface-container-high text-on-surface-variant",
} as const;

export type StatusTone = keyof typeof TONES;

export function StatusBadge({
  tone,
  children,
}: Readonly<{ tone: StatusTone; children: ReactNode }>) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-space-xs py-0.5 font-mono-badge text-mono-badge",
        TONES[tone],
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}
