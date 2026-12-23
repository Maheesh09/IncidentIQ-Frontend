import { CopyButton } from "./copy-button";

/** A read-only value with its label and a copy button. */
export function CopyField({ label, value }: Readonly<{ label: string; value: string }>) {
  return (
    <div className="flex flex-col gap-space-xxs">
      <span className="font-body-sm text-body-sm text-on-surface-variant">{label}</span>
      <div className="flex items-center gap-space-sm rounded-lg border border-surface-container-high bg-surface-container-lowest p-space-xs pl-space-sm">
        <code className="min-w-0 flex-1 select-all break-all font-mono-code text-mono-code text-on-surface">
          {value}
        </code>
        <CopyButton value={value} label={label} />
      </div>
    </div>
  );
}
