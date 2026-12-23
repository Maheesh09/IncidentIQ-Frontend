import { useNavigate } from "@tanstack/react-router";

import { SignOutButton } from "@/components/app/sign-out-button";
import { GcpConnect } from "@/components/gcp-connect";
import { OrganisationStep } from "@/components/onboarding/organisation-step";
import { StepCard } from "@/components/onboarding/step-card";
import { Stepper } from "@/components/onboarding/stepper";
import { SiteHeader } from "@/components/site/site-header";
import { Button } from "@/components/ui/button";
import { useMe } from "@/lib/use-me";

const STEPS = ["Organisation", "Google Cloud"] as const;

function GoogleCloudStep() {
  const navigate = useNavigate();
  const finish = () => navigate({ to: "/incidents" });

  return (
    <StepCard
      title="Connect Google Cloud"
      description="Give IncidentIQ read access to your logs. You never create or share a key."
    >
      <GcpConnect onSaved={finish} />
      <Button variant="ghost" className="w-fit" onClick={finish}>
        Skip for now and upload logs yourself
      </Button>
    </StepCard>
  );
}

export default function OnboardingPage() {
  const { data: me } = useMe();
  const hasOrganisation = Boolean(me?.organisation);

  return (
    <div className="min-h-screen bg-background text-on-background">
      <SiteHeader>
        <SignOutButton />
      </SiteHeader>
      <main className="mx-auto flex w-full max-w-180 flex-col gap-space-xl px-space-md pb-space-3xl pt-28">
        <Stepper steps={STEPS} current={hasOrganisation ? 1 : 0} />
        {hasOrganisation ? <GoogleCloudStep /> : <OrganisationStep />}
      </main>
    </div>
  );
}
