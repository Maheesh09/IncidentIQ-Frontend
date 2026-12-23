import { Link } from "@tanstack/react-router";
import { useState } from "react";

import { SignOutButton } from "@/components/app/sign-out-button";
import { GcpConnect } from "@/components/gcp-connect";
import { ConnectGithubButton } from "@/components/github/connect-github-button";
import { OrganisationStep } from "@/components/onboarding/organisation-step";
import { StepCard } from "@/components/onboarding/step-card";
import { Stepper } from "@/components/onboarding/stepper";
import { SiteHeader } from "@/components/site/site-header";
import { Button } from "@/components/ui/button";
import { useMe } from "@/lib/use-me";

const STEPS = ["Organisation", "Google Cloud", "GitHub"] as const;

function GoogleCloudStep({ onDone }: Readonly<{ onDone: () => void }>) {
  return (
    <StepCard
      title="Connect Google Cloud"
      description="Give IncidentIQ read access to your logs. You never create or share a key."
    >
      <GcpConnect onSaved={onDone} />
      <Button variant="ghost" className="w-fit" onClick={onDone}>
        Skip for now and upload logs yourself
      </Button>
    </StepCard>
  );
}

function GithubStep() {
  return (
    <StepCard
      title="Connect GitHub"
      description="IncidentIQ checks whether a recent deploy caused the incident. You choose which repositories it can read."
    >
      <div className="flex flex-wrap gap-space-xs">
        <ConnectGithubButton />
        <Button asChild variant="ghost">
          <Link to="/incidents">Skip for now</Link>
        </Button>
      </div>
    </StepCard>
  );
}

export default function OnboardingPage() {
  const { data: me } = useMe();
  const [isGoogleCloudDone, setIsGoogleCloudDone] = useState(false);

  // The first step is done once /me returns an organisation, also after a reload.
  const laterStep = isGoogleCloudDone ? 2 : 1;
  const current = me?.organisation ? laterStep : 0;

  return (
    <div className="min-h-screen bg-background text-on-background">
      <SiteHeader>
        <SignOutButton />
      </SiteHeader>
      <main className="mx-auto flex w-full max-w-180 flex-col gap-space-xl px-space-md pb-space-3xl pt-28">
        <Stepper steps={STEPS} current={current} />
        {current === 0 && <OrganisationStep />}
        {current === 1 && <GoogleCloudStep onDone={() => setIsGoogleCloudDone(true)} />}
        {current === 2 && <GithubStep />}
      </main>
    </div>
  );
}
