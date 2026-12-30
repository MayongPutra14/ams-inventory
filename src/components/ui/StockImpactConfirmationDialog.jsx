import { ConfirmationDialog } from "./ConfirmationDialog";

/**
 * Display-only stock-impact confirmation pattern.
 * `affectedBalances` / `affectedTargets` come from the stock-impact API
 * (Phase 6 wires the service call); entries are strings or { label, detail }.
 * This component never computes stock effects itself.
 */
export function StockImpactConfirmationDialog({
  open,
  onOpenChange,
  title = "Konfirmasi perubahan stok",
  description = "Tindakan ini akan mengubah saldo stok. Periksa dampak berikut sebelum melanjutkan.",
  confirmLabel = "Ya, lanjutkan",
  cancelLabel = "Batal",
  loading = false,
  onConfirm,
  affectedBalances = [],
  affectedTargets = [],
  children,
}) {
  const renderEntries = (entries, heading) =>
    entries.length > 0 ? (
      <div>
        <p className="mb-1 text-sm font-semibold text-foreground">{heading}</p>
        <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          {entries.map((entry, index) => (
            <li key={index}>
              {typeof entry === "string" ? entry : `${entry.label ?? ""}${entry.detail ? ` — ${entry.detail}` : ""}`}
            </li>
          ))}
        </ul>
      </div>
    ) : null;

  return (
    <ConfirmationDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      confirmLabel={confirmLabel}
      cancelLabel={cancelLabel}
      variant="destructive"
      loading={loading}
      onConfirm={onConfirm}
    >
      <div className="space-y-4">
        {renderEntries(affectedBalances, "Perubahan saldo stok")}
        {renderEntries(affectedTargets, "Dampak target produksi")}
        {children}
      </div>
    </ConfirmationDialog>
  );
}

export default StockImpactConfirmationDialog;
