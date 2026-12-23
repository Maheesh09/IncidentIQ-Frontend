import { Button } from "@/components/ui/button";

import { useConnectGithub } from "./use-github";

export function ConnectGithubButton({ label = "Connect GitHub" }: Readonly<{ label?: string }>) {
  const { isPending, isSuccess, mutate } = useConnectGithub();

  return (
    <Button
      className="w-fit"
      // Stays disabled after success: the browser is already leaving for GitHub.
      disabled={isPending || isSuccess}
      onClick={() => mutate({})}
    >
      {isPending || isSuccess ? "Opening GitHub…" : label}
    </Button>
  );
}
