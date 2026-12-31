import { IconCircleAlert, IconInfo, IconX } from "@/components/icons";
import { cn } from "@/utils/cn";

const variantClasses = {
  success: "border-green-200 text-green-700",
  error: "border-red-200 text-red-700",
  warning: "border-amber-200 text-amber-700",
  info: "border-blue-200 text-blue-700",
};

const variantIcons = {
  success: IconInfo,
  error: IconCircleAlert,
  warning: IconCircleAlert,
  info: IconInfo,
};

/** Brief non-blocking feedback message; pair color with icon + text. */
export function Toast({ variant = "info", title, message, onClose, className }) {
  const Icon = variantIcons[variant] ?? IconInfo;
  return (
    <div
      role="status"
      className={cn(
        "flex items-start gap-3 rounded-lg border bg-surface px-4 py-3 shadow-popover",
        variantClasses[variant] ?? variantClasses.info,
        className,
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title ? <p className="text-sm font-medium text-foreground">{title}</p> : null}
        {message ? <p className="text-sm text-muted-foreground">{message}</p> : null}
      </div>
      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup notifikasi"
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <IconX className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

export default Toast;
