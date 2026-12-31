import { cn } from "@/utils/cn";

/** Filter/action bar surface for search + filter controls above tables. */
export function FilterBar({ className, children, ...props }) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-end gap-3 rounded-lg border border-border bg-card p-4 shadow-card",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export default FilterBar;
