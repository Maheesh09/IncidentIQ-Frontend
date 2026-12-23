import { Skeleton } from "@/components/ui/skeleton";

type PageSkeletonProps = Readonly<{ rows?: number; label?: string }>;

/** Placeholder for a page whose data is still loading: a heading and a list of rows. */
export function PageSkeleton({ rows = 5, label = "Loading" }: PageSkeletonProps) {
  return (
    <div role="status" aria-live="polite" className="flex w-full flex-col gap-space-lg">
      <span className="sr-only">{label}</span>
      <div className="flex flex-col gap-space-xs">
        <Skeleton className="h-8 w-56 bg-surface-container-high" />
        <Skeleton className="h-4 w-full max-w-md bg-surface-container-high" />
      </div>
      <div className="flex flex-col gap-space-sm rounded-xl bg-surface-container-low p-card-padding">
        {Array.from({ length: rows }, (_, row) => (
          <Skeleton key={row} className="h-12 w-full bg-surface-container-high" />
        ))}
      </div>
    </div>
  );
}
