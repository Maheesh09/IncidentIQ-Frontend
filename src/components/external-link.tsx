import type { ReactNode } from "react";

function isHttps(url: string): boolean {
  return URL.canParse(url) && new URL(url).protocol === "https:";
}

type ExternalLinkProps = Readonly<{ href: string; className?: string; children: ReactNode }>;

/**
 * Link to an address that came from data. Anything but https is shown as text,
 * so a "javascript:" address can never run.
 */
export function ExternalLink({ href, className, children }: ExternalLinkProps) {
  if (!isHttps(href)) return <span className={className}>{children}</span>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}
