import { useEffect } from "react";
import { IconX } from "@/components/icons";
import { cn } from "@/utils/cn";

function useEscapeKey(active, onEscape) {
  useEffect(() => {
    if (!active) return undefined;
    const handler = (event) => {
      if (event.key === "Escape") onEscape?.();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [active, onEscape]);
}

/** Controlled dialog: renders overlay + panel only while `open` is true. */
export function Dialog({ open, onOpenChange, children, panelClassName }) {
  useEscapeKey(open, () => onOpenChange?.(false));

  if (!open) return null;

  const close = () => onOpenChange?.(false);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center" role="presentation">
      <button
        type="button"
        aria-label="Tutup dialog"
        className="absolute inset-0 cursor-default bg-slate-900/50"
        onClick={close}
      />
      <div
        role="dialog"
        aria-modal="true"
        className={cn("relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-lg border border-border bg-popover text-popover-foreground shadow-popover", panelClassName)}
      >
        {typeof children === "function" ? children({ close }) : children}
      </div>
    </div>
  );
}

export function DialogHeader({ className, children, onClose }) {
  return (
    <div className={cn("flex items-start justify-between gap-4 px-6 pt-6", className)}>
      <div className="flex flex-col gap-1.5">{children}</div>
      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <IconX className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

export function DialogTitle({ className, ...props }) {
  return <h2 className={cn("text-base font-semibold text-foreground", className)} {...props} />;
}

export function DialogDescription({ className, ...props }) {
  return <p className={cn("text-sm text-muted-foreground", className)} {...props} />;
}

export function DialogContent({ className, ...props }) {
  return <div className={cn("overflow-y-auto px-6 py-4", className)} {...props} />;
}

export function DialogFooter({ className, ...props }) {
  return (
    <div
      className={cn("flex flex-col-reverse gap-2 px-6 pt-4 pb-6 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  );
}

export default Dialog;
