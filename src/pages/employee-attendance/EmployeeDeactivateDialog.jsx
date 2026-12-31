import { useState } from "react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { FormField } from "@/components/form/FormField";
import { IconUserX } from "@/components/icons";
import { deactivateEmployee } from "@/services/employeeService";
import { errorMessageOf } from "./attendanceUtils";

const MAX_REASON_LENGTH = 255;

/**
 * Deactivate confirmation matching 05employee-modal-non-active.html.
 * Soft deactivation only (PATCH /employees/:id/deactivate); never a hard delete.
 */
export function EmployeeDeactivateDialog({ employee, onOpenChange, onDeactivated }) {
  const [reason, setReason] = useState("");
  const [formError, setFormError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const open = Boolean(employee);

  const close = () => {
    if (isSubmitting) return;
    setReason("");
    setFormError(null);
    onOpenChange?.(null);
  };

  const handleConfirm = async () => {
    if (!employee || isSubmitting) return;
    const trimmed = reason.trim();
    if (trimmed.length > MAX_REASON_LENGTH) {
      setFormError(`Alasan penonaktifan maksimal ${MAX_REASON_LENGTH} karakter.`);
      return;
    }
    setIsSubmitting(true);
    setFormError(null);
    try {
      const envelope = await deactivateEmployee(employee.id, trimmed ? { reason: trimmed } : {});
      onDeactivated?.(envelope?.data ?? null, envelope?.message);
      setReason("");
      onOpenChange?.(null);
    } catch (error) {
      // 409 CONFLICT (already inactive) and other failures stay visible in the dialog.
      setFormError(errorMessageOf(error) ?? "Karyawan gagal dinonaktifkan. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) close();
      }}
    >
      {({ close: closeFromDialog }) => (
        <>
          <DialogHeader onClose={isSubmitting ? undefined : closeFromDialog}>
            <DialogTitle>Nonaktifkan Karyawan?</DialogTitle>
          </DialogHeader>
          <DialogContent>
            <div className="flex flex-col items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <IconUserX className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="text-sm text-foreground">
                Apakah Anda yakin ingin menonaktifkan karyawan{" "}
                <strong>{employee?.fullName}</strong>?
              </p>
              <p className="text-sm text-muted-foreground">
                Karyawan yang dinonaktifkan tidak akan muncul pada input absensi mendatang secara
                default. Riwayat absensi dan produksi tetap tersimpan.
              </p>

              {formError ? (
                <div
                  role="alert"
                  className="w-full rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-foreground"
                >
                  {formError}
                </div>
              ) : null}

              <FormField
                id="employee-deactivation-reason"
                label="Alasan penonaktifan (Opsional)"
                helpText={`${reason.length}/${MAX_REASON_LENGTH} karakter`}
                className="w-full"
              >
                <Textarea
                  id="employee-deactivation-reason"
                  value={reason}
                  maxLength={MAX_REASON_LENGTH}
                  disabled={isSubmitting}
                  placeholder="Contoh: Mengundurkan diri"
                  onChange={(event) => setReason(event.target.value)}
                />
              </FormField>
            </div>
          </DialogContent>
          <DialogFooter>
            <Button variant="outline" onClick={close} disabled={isSubmitting}>
              Batal
            </Button>
            <Button variant="destructive" onClick={handleConfirm} loading={isSubmitting} disabled={isSubmitting}>
              Ya, Nonaktifkan
            </Button>
          </DialogFooter>
        </>
      )}
    </Dialog>
  );
}

export default EmployeeDeactivateDialog;
