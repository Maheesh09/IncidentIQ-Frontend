import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { Brand } from "./brand";

/** Top bar for pages outside the app shell. `children` sits on the right. */
export function SiteHeader({ children }: Readonly<{ children?: ReactNode }>) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-surface-container-high bg-surface-container-lowest/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-max-content-width items-center justify-between gap-space-md px-space-md lg:px-space-xl">
        <Link to="/" aria-label="IncidentIQ home">
          <Brand />
        </Link>
        <div className="flex items-center gap-space-sm">{children}</div>
      </div>
    </header>
  );
}
