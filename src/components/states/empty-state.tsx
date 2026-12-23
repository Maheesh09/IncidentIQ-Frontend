import type { ReactNode } from "react";

import { StatePanel } from "./state-panel";

type EmptyStateProps = Readonly<{
  icon: string;
  title: string;
  body: ReactNode;
  action?: ReactNode;
}>;

/** Shown when a request succeeded but there is nothing to list yet. */
export function EmptyState(props: EmptyStateProps) {
  return <StatePanel {...props} />;
}
