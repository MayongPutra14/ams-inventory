import { forwardRef } from "react";
import { IconCheck } from "@/components/icons";
import { cn } from "@/utils/cn";

/** Shared checkbox: native input (keyboard operable) with custom indicator. `variant="dark"` for dark surfaces. */
export const Checkbox = forwardRef(function Checkbox({ className, checked, variant = "default", ...props }, ref) {
  const dark = variant === "dark";
  return (
    <span className="relative inline-flex shrink-0">
      <input
        ref={ref}
        type="checkbox"
        checked={checked}
        className={cn(
          "peer h-4 w-4 cursor-pointer appearance-none rounded-sm border transition-colors duration-150",
          dark
            ? "border-white/30 bg-brand-black/50 checked:border-primary checked:bg-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:outline-none"
            : "border-border-strong bg-surface checked:border-primary checked:bg-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:outline-none",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      />
      <IconCheck
        className="pointer-events-none absolute inset-0 m-auto h-3 w-3 text-primary-foreground opacity-0 peer-checked:opacity-100"
        aria-hidden="true"
      />
    </span>
  );
});

export default Checkbox;
