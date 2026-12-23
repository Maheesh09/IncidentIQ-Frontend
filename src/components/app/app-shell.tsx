import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { Icon } from "@/components/icon";
import { Brand } from "@/components/site/brand";
import { useMe } from "@/lib/use-me";

import { SignOutButton } from "./sign-out-button";

const NAV_ITEMS = [
  { to: "/incidents", icon: "emergency_home", label: "Incidents" },
  { to: "/integrations", icon: "hub", label: "Integrations" },
  { to: "/api-keys", icon: "key", label: "API keys" },
] as const;

function Navigation() {
  return (
    <nav aria-label="Main" className="flex gap-space-xxs lg:flex-col">
      {NAV_ITEMS.map(({ to, icon, label }) => (
        <Link
          key={to}
          to={to}
          className="flex items-center gap-space-sm rounded px-space-sm py-space-xs font-body-base text-body-base transition-colors hover:bg-surface-container-low hover:text-on-surface focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring lg:px-space-md lg:py-space-sm"
          activeProps={{
            className:
              "bg-surface-container-low font-semibold text-on-surface shadow-[inset_4px_0_0_var(--color-primary-container)]",
          }}
          inactiveProps={{ className: "text-on-surface-variant" }}
        >
          <Icon name={icon} />
          <span className="max-sm:sr-only">{label}</span>
        </Link>
      ))}
    </nav>
  );
}

function Account() {
  const { data: me } = useMe();
  if (!me) return null;

  return (
    <div className="flex items-center gap-space-sm lg:flex-col lg:items-stretch">
      <div className="hidden min-w-0 flex-col rounded bg-surface-container-low p-space-sm lg:flex">
        <span className="truncate font-body-sm text-body-sm font-semibold text-on-surface">
          {me.user.email}
        </span>
        <span className="truncate font-body-sm text-body-sm text-on-surface-variant">
          {me.organisation?.name}
        </span>
      </div>
      <SignOutButton />
    </div>
  );
}

/** Frame for the signed-in screens: a sidebar on large screens, a top bar below that. */
export function AppShell({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="min-h-screen bg-background text-on-background lg:pl-60">
      <div className="sticky top-0 z-40 flex items-center justify-between gap-space-sm bg-surface-dim px-space-md py-space-xs shadow-md lg:fixed lg:inset-y-0 lg:left-0 lg:w-60 lg:flex-col lg:items-stretch lg:py-space-lg">
        <div className="flex items-center gap-space-md lg:flex-col lg:items-stretch lg:gap-space-lg">
          <Link to="/" aria-label="IncidentIQ home" className="hidden sm:block lg:px-space-xs">
            <Brand />
          </Link>
          <Navigation />
        </div>
        <Account />
      </div>
      <main className="mx-auto w-full max-w-max-content-width px-space-md py-space-xl lg:px-space-xl">
        {children}
      </main>
    </div>
  );
}
