import { forwardRef } from "react";
import { Check } from "lucide-react";
import { cn } from "@/utils/cn";

/** Shared checkbox: native input (keyboard operable) with custom indicator. */
export const Checkbox = forwardRef(function Checkbox({ className, checked, ...props }, ref) {
  return (
    <span className="relative inline-flex shrink-0">
      <input
        ref={ref}
        type="checkbox"
        checked={checked}
        className={cn(
          "peer h-4 w-4 cursor-pointer appearance-none rounded-sm border border-border-strong bg-surface transition-colors duration-150",
          "checked:border-primary checked:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      />
      <Check
        className="pointer-events-none absolute inset-0 m-auto h-3 w-3 text-primary-foreground opacity-0 peer-checked:opacity-100"
        aria-hidden="true"
      />
    </span>
  );
});

export default Checkbox;
