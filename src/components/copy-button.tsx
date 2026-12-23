import { toast } from "sonner";

import { Icon } from "@/components/icon";
import { Button, type ButtonProps } from "@/components/ui/button";

type CopyButtonProps = Omit<ButtonProps, "onClick" | "children" | "value"> &
  Readonly<{
    value: string;
    /** What is copied, for the accessible name and the toast: "API key". */
    label: string;
  }>;

export function CopyButton({ value, label, ...buttonProps }: CopyButtonProps) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied.`);
    } catch {
      toast.error("Copying failed. Select the text and copy it yourself.");
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      aria-label={`Copy ${label}`}
      {...buttonProps}
      onClick={copy}
    >
      <Icon name="content_copy" className="text-[16px]" />
      Copy
    </Button>
  );
}
