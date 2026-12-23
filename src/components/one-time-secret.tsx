import { CopyButton } from "./copy-button";
import { Icon } from "./icon";

/** A secret the backend returns once and never stores, with the warning that says so. */
export function OneTimeSecret({ label, value }: Readonly<{ label: string; value: string }>) {
  return (
    <div className="flex min-w-0 flex-col gap-space-md">
      <p className="flex items-start gap-space-xs rounded-lg bg-error-container/30 p-space-sm font-body-sm text-body-sm text-on-error-container">
        <Icon name="warning" className="text-[18px]" />
        Copy this {label} now. It cannot be shown again.
      </p>
      <div className="flex items-center gap-space-sm rounded-lg bg-surface-container-low p-space-sm">
        <code className="min-w-0 flex-1 select-all break-all font-mono-code text-mono-code">
          {value}
        </code>
        <CopyButton value={value} label={label} />
      </div>
    </div>
  );
}
