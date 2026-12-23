import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { Icon } from "@/components/icon";
import { SiteHeader } from "@/components/site/site-header";
import { Button } from "@/components/ui/button";

type AuthLayoutProps = Readonly<{
  title: string;
  description: string;
  children: ReactNode;
}>;

function ProductPanel() {
  return (
    <aside className="relative hidden flex-col justify-center overflow-hidden p-space-2xl lg:col-span-5 lg:flex">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(110,74,255,0.22),transparent_70%)]" />
      <div className="relative flex max-w-lg flex-col gap-space-md">
        <span className="inline-flex w-fit items-center gap-space-xs rounded-full bg-primary-container/20 px-2.5 py-1 font-mono-badge text-mono-badge uppercase text-primary-fixed-dim">
          <Icon name="bolt" className="text-[16px]" />
          Automated root cause analysis
        </span>
        <p className="font-headline-lg text-headline-lg text-on-surface">
          Know why it broke before you have opened your laptop.
        </p>
        <p className="font-body-base text-body-base text-on-surface-variant">
          IncidentIQ correlates your logs and deploys the moment an alert fires.
        </p>
      </div>
    </aside>
  );
}

/** Two-column frame shared by the login, signup and forgot password pages. */
export function AuthLayout({ title, description, children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-background text-on-background">
      <SiteHeader>
        <Button asChild variant="outline">
          <Link to="/login">Sign in</Link>
        </Button>
        <Button asChild>
          <Link to="/signup">Start free</Link>
        </Button>
      </SiteHeader>
      <div className="grid min-h-screen pt-16 lg:grid-cols-12">
        <ProductPanel />
        <main className="flex flex-col items-center justify-center bg-surface px-space-md py-space-2xl lg:col-span-7">
          <div className="flex w-full max-w-105 flex-col gap-space-lg">
            <div className="flex flex-col gap-space-xs">
              <h1 className="font-headline-lg text-headline-lg text-on-surface">{title}</h1>
              <p className="font-body-base text-body-base text-on-surface-variant">{description}</p>
            </div>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
