import { cn } from "@/lib/utils";

type IconProps = Readonly<{ name: string; className?: string }>;

/** A decorative Material Symbols glyph. Hidden from screen readers. */
export function Icon({ name, className }: IconProps) {
  return (
    <span aria-hidden="true" className={cn("material-symbols-outlined text-[20px]", className)}>
      {name}
    </span>
  );
}
