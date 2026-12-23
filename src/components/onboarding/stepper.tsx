import { Icon } from "@/components/icon";
import { cn } from "@/lib/utils";

type StepperProps = Readonly<{
  steps: readonly string[];
  /** Zero-based index of the current step. */
  current: number;
}>;

export function Stepper({ steps, current }: StepperProps) {
  return (
    <ol className="flex w-full items-start">
      {steps.map((label, index) => {
        const isDone = index < current;
        const isCurrent = index === current;

        return (
          <li
            key={label}
            aria-current={isCurrent ? "step" : undefined}
            className="relative flex flex-1 flex-col items-center gap-space-xs text-center"
          >
            {index > 0 && (
              <span
                className={cn(
                  "absolute right-1/2 top-4 h-0.5 w-full",
                  index <= current ? "bg-primary-container" : "bg-surface-container-high",
                )}
              />
            )}
            <span
              className={cn(
                "relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 bg-surface-container-low font-mono-badge text-mono-badge",
                isDone || isCurrent
                  ? "border-primary-container text-on-surface"
                  : "border-surface-container-high text-outline",
                isDone && "bg-primary-container",
              )}
            >
              {isDone ? <Icon name="check" className="text-[18px]" /> : index + 1}
            </span>
            <span
              className={cn(
                "font-body-sm text-body-sm",
                isCurrent ? "font-semibold text-on-surface" : "text-on-surface-variant",
              )}
            >
              {label}
              {isDone && <span className="sr-only"> (done)</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
