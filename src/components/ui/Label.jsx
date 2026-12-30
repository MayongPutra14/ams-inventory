import { cn } from "@/utils/cn";

/** Shared form label; pair with htmlFor matching the control id. */
export function Label({ className, required = false, children, ...props }) {
  return (
    <label className={cn("text-sm leading-none font-medium text-foreground select-none", className)} {...props}>
      {children}
      {required ? (
        <span className="ml-1 text-destructive" aria-hidden="true">
          *
        </span>
      ) : null}
      {required ? <span className="sr-only">(wajib diisi)</span> : null}
    </label>
  );
}

export default Label;
