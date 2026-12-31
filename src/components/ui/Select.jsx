import { forwardRef } from "react";
import { IconChevronDown } from "@/components/icons";
import { cn } from "@/utils/cn";

/** Shared native select, visually aligned with Input (touch-friendly height). */
export const Select = forwardRef(function Select({ className, invalid, children, ...props }, ref) {
  return (
    <div className="relative w-full">
      <select
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cn(
          "h-9 w-full appearance-none rounded-md border border-input bg-surface px-3 pr-9 text-sm text-foreground shadow-sm transition-colors duration-150",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
          "disabled:cursor-not-allowed disabled:opacity-50",
          invalid ? "border-destructive focus-visible:ring-destructive" : null,
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <IconChevronDown
        className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
    </div>
  );
});

export default Select;
