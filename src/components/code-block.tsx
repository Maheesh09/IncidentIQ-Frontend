import { CopyButton } from "./copy-button";

type CodeBlockProps = Readonly<{
  code: string;
  /** What the code is, for the copy button: "gcloud command". */
  label: string;
}>;

export function CodeBlock({ code, label }: CodeBlockProps) {
  return (
    <div className="flex flex-col gap-space-xs rounded-lg border border-surface-container-high bg-surface-container-lowest p-space-sm">
      <CopyButton value={code} label={label} className="self-end" />
      <pre className="whitespace-pre-wrap break-words pb-space-xs font-mono-code text-mono-code text-on-surface">
        <code>{code}</code>
      </pre>
    </div>
  );
}
