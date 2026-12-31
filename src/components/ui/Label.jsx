import { cn } from "@/utils/cn";

/** Shared form label; pair with htmlFor matching the control id. `variant="dark"` for dark surfaces. */
export function Label({ className, required = false, variant = "default", children, ...props }) {
  const dark = variant === "dark";
  return (
    <label
      className={cn("text-sm leading-none font-medium select-none", dark ? "text-white" : "text-foreground", className)}
      {...props}
    >
      {children}
      {required ? (
        <span className={cn("ml-1", dark ? "text-brand-coral" : "text-destructive")} aria-hidden="true">
          *
        </span>
      ) : null}
      {required ? <span className="sr-only">(wajib diisi)</span> : null}
    </label>
  );
}

export default Label;
