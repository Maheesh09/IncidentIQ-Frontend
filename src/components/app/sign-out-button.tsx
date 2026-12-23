import { useState } from "react";

import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";

export function SignOutButton() {
  const { signOut } = useAuth();
  const [isPending, setIsPending] = useState(false);

  async function handleClick() {
    setIsPending(true);
    try {
      await signOut();
    } finally {
      setIsPending(false);
    }
  }

  return (
    <Button variant="ghost" size="sm" disabled={isPending} onClick={handleClick}>
      <Icon name="logout" className="text-[18px]" />
      Sign out
    </Button>
  );
}
