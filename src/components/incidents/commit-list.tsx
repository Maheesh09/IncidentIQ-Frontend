import { ExternalLink } from "@/components/external-link";
import type { Commit } from "@/lib/api-models";
import { formatDateTime } from "@/lib/format";

const SHORT_SHA_LENGTH = 7;

export function CommitList({ commits }: Readonly<{ commits: readonly Commit[] }>) {
  return (
    <ul className="flex flex-col gap-space-xs">
      {commits.map(({ sha, message, author, timestamp, url }) => (
        <li
          key={sha}
          className="flex flex-col gap-space-xxs rounded-lg bg-surface-container-lowest p-space-sm font-body-sm text-body-sm"
        >
          <span className="flex min-w-0 gap-space-xs">
            <ExternalLink href={url} className="font-mono-code text-tertiary hover:underline">
              {sha.slice(0, SHORT_SHA_LENGTH)}
            </ExternalLink>
            <span className="line-clamp-2 wrap-anywhere text-on-surface">{message}</span>
          </span>
          <span className="text-on-surface-variant">
            {author}, {formatDateTime(timestamp)}
          </span>
        </li>
      ))}
    </ul>
  );
}
