import { cn } from "@/utils/cn";

/** Base skeleton block. Primary loading state app-wide (no full-page spinners). */
export function Skeleton({ className, ...props }) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-md bg-muted", className)} {...props} />;
}

/** Table-shaped skeleton with the same row/column rhythm as DataTable. */
export function TableSkeleton({ rows = 5, columns = 4, className }) {
  return (
    <div className={cn("w-full overflow-hidden rounded-lg border border-border bg-card", className)} role="status" aria-label="Memuat data">
      <div className="flex gap-4 border-b border-border bg-muted/60 px-4 py-3">
        {Array.from({ length: columns }).map((_, index) => (
          <Skeleton key={index} className="h-4 flex-1" />
        ))}
      </div>
      <div>
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} className={cn("flex gap-4 px-4 py-3", rowIndex % 2 === 1 && "bg-surface-muted")}>
            {Array.from({ length: columns }).map((_, colIndex) => (
              <Skeleton key={colIndex} className="h-4 flex-1" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Card-shaped skeleton for summary card groups and dashboard sections. */
export function CardSkeleton({ className, lines = 3 }) {
  return (
    <div
      className={cn("rounded-lg border border-border bg-card p-6 shadow-card", className)}
      role="status"
      aria-label="Memuat konten"
    >
      <Skeleton className="mb-4 h-4 w-1/3" />
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton key={index} className="mb-2 h-4 w-full last:w-2/3 last:mb-0" />
      ))}
    </div>
  );
}

export default Skeleton;
