import { Button } from "./Button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./Dialog";

/** Reusable confirmation pattern for destructive/consequential actions. */
export function ConfirmationDialog({
  open,
  onOpenChange,
  title = "Konfirmasi",
  description,
  confirmLabel = "Ya, lanjutkan",
  cancelLabel = "Batal",
  variant = "primary",
  loading = false,
  onConfirm,
  children,
}) {
  const close = () => onOpenChange?.(false);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {({ close: closeFromDialog }) => (
        <>
          <DialogHeader onClose={closeFromDialog}>
            <DialogTitle>{title}</DialogTitle>
            {description ? <DialogDescription>{description}</DialogDescription> : null}
          </DialogHeader>
          {children ? <DialogContent>{children}</DialogContent> : null}
          <DialogFooter>
            <Button variant="outline" onClick={close} disabled={loading}>
              {cancelLabel}
            </Button>
            <Button variant={variant === "destructive" ? "destructive" : "primary"} onClick={onConfirm} loading={loading}>
              {confirmLabel}
            </Button>
          </DialogFooter>
        </>
      )}
    </Dialog>
  );
}

export default ConfirmationDialog;
