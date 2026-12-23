import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Without this, tailwind-merge reads our custom font sizes as text colours and
// drops them when a colour follows, e.g. cn("text-body-sm text-on-surface").
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "body-base",
            "body-lg",
            "body-sm",
            "display-hero",
            "display-hero-mobile",
            "headline-lg",
            "headline-md",
            "headline-sm",
            "mono-badge",
            "mono-base",
            "mono-code",
            "mono-metric",
          ],
        },
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
