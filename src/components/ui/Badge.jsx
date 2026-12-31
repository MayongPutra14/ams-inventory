import { cn } from "@/utils/cn";

const variantClasses = {
  primary: "border-primary/30 bg-primary/10 text-primary",
  secondary: "border-border bg-secondary text-secondary-foreground",
  success: "border-green-200 bg-green-50 text-green-700",
  warning: "border-amber-200 bg-amber-50 text-amber-700",
  destructive: "border-red-200 bg-red-50 text-red-700",
  info: "border-blue-200 bg-blue-50 text-blue-700",
  coral: "border-brand-coral/30 bg-brand-coral/10 text-brand-coral",
  outline: "border-border bg-surface text-foreground",
};

/** Compact status badge; always pair color with a text label (DESIGN.md 8.6). */
export function Badge({ variant = "secondary", className, children, ...props }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        variantClasses[variant] ?? variantClasses.secondary,
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export default Badge;
