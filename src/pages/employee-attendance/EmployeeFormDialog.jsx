import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { ErrorState } from "@/components/ui/ErrorState";
import { FormField } from "@/components/form/FormField";
import { createEmployee, updateEmployee } from "@/services/employeeService";
import { useEmployeeFilterOptions } from "./useEmployees";
import { buildEmployeeDefaultValues, buildEmployeePayload, employeeSchema } from "./employeeSchema";
import { errorMessageOf } from "./attendanceUtils";

const FIELD_NAMES = ["fullName", "nik", "positionSection", "divisionId", "productionProcessId", "employmentStartDate"];

/**
 * Add/edit employee dialog matching 02employee-add-dialog.html and
 * 04employee-edit-dialog.html. Division selection drives the process list.
 */
export function EmployeeFormDialog({ open, onOpenChange, employee = null, onSaved }) {
  const isEdit = Boolean(employee);
  const [formError, setFormError] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(employeeSchema),
    defaultValues: buildEmployeeDefaultValues(employee),
    mode: "onSubmit",
  });

  const divisionId = watch("divisionId");
  const {
    divisions,
    processes,
    divisionsError,
    processesError,
    isLoading: optionsLoading,
    refetch: refetchOptions,
  } = useEmployeeFilterOptions(divisionId || undefined);

  // Prefill/reset whenever the dialog opens for add or edit.
  useEffect(() => {
    if (!open) return;
    reset(buildEmployeeDefaultValues(employee));
    setFormError(null);
  }, [open, employee, reset]);

  // A process selected for a previous division must not survive a division change.
  useEffect(() => {
    if (!open || !divisionId) return;
    if (processes.length === 0) return;
    const current = watch("productionProcessId");
    if (current && !processes.some((process) => process.id === current)) {
      setValue("productionProcessId", "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [processes]);

  const close = () => {
    if (!isSubmitting) onOpenChange?.(false);
  };

  const onSubmit = async (values) => {
    if (isSubmitting) return;
    setFormError(null);

    const payload = buildEmployeePayload(values, employee?.status ?? "Active");
    try {
      const envelope = isEdit
        ? await updateEmployee(employee.id, payload)
        : await createEmployee(payload);
      onSaved?.(envelope?.data ?? null, envelope?.message);
      onOpenChange?.(false);
    } catch (error) {
      // Duplicate NIK (409) and validation field errors map onto the NIK/form fields.
      if (error?.code === "DUPLICATE_DATA") {
        setError("nik", {
          type: "server",
          message: error.message || "NIK sudah digunakan oleh karyawan lain.",
        });
        return;
      }
      if (Array.isArray(error?.errors)) {
        let mapped = false;
        for (const fieldError of error.errors) {
          if (fieldError?.field && FIELD_NAMES.includes(fieldError.field)) {
            setError(fieldError.field, { type: "server", message: fieldError.message });
            mapped = true;
          } else if (fieldError?.field === "nik") {
            setError("nik", { type: "server", message: fieldError.message });
            mapped = true;
          }
        }
        if (mapped) return;
      }
      setFormError(errorMessageOf(error) ?? "Gagal menyimpan karyawan. Silakan coba lagi.");
    }
  };

  const optionsError = divisionsError ?? processesError;

  return (
    <Dialog open={open} onOpenChange={onOpenChange} panelClassName="max-w-xl">
      {({ close: closeFromDialog }) => (
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <DialogHeader onClose={isSubmitting ? undefined : closeFromDialog}>
            <DialogTitle>{isEdit ? "Edit Data Karyawan" : "Tambah Karyawan Baru"}</DialogTitle>
          </DialogHeader>

          <DialogContent>
            {optionsError ? (
              <div className="mb-4">
                <ErrorState
                  title="Data divisi/proses gagal dimuat"
                  message={errorMessageOf(optionsError)}
                  onRetry={refetchOptions}
                />
              </div>
            ) : null}

            {formError ? (
              <div
                role="alert"
                className="mb-4 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-foreground"
              >
                {formError}
              </div>
            ) : null}

            <div className="flex flex-col gap-4">
              <FormField id="employee-fullName" label="Nama Lengkap" required error={errors.fullName}>
                <Input
                  id="employee-fullName"
                  placeholder="Contoh: Siti Rahmawati"
                  invalid={Boolean(errors.fullName)}
                  disabled={isSubmitting}
                  {...register("fullName")}
                />
              </FormField>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField id="employee-nik" label="NIK (Opsional)" error={errors.nik}>
                  <Input
                    id="employee-nik"
                    placeholder="Contoh: AMS-2409"
                    invalid={Boolean(errors.nik)}
                    disabled={isSubmitting}
                    {...register("nik")}
                  />
                </FormField>

                <FormField id="employee-positionSection" label="Jabatan / Bagian" error={errors.positionSection}>
                  <Input
                    id="employee-positionSection"
                    placeholder="Contoh: Operator Produksi"
                    invalid={Boolean(errors.positionSection)}
                    disabled={isSubmitting}
                    {...register("positionSection")}
                  />
                </FormField>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField id="employee-divisionId" label="Divisi" required error={errors.divisionId}>
                  <Select
                    id="employee-divisionId"
                    invalid={Boolean(errors.divisionId)}
                    disabled={isSubmitting || optionsLoading || Boolean(divisionsError)}
                    {...register("divisionId")}
                  >
                    <option value="">Pilih divisi</option>
                    {divisions.map((division) => (
                      <option key={division.id} value={division.id}>
                        {division.name}
                      </option>
                    ))}
                  </Select>
                </FormField>

                <FormField
                  id="employee-productionProcessId"
                  label="Proses Produksi"
                  required
                  error={errors.productionProcessId}
                >
                  <Select
                    id="employee-productionProcessId"
                    invalid={Boolean(errors.productionProcessId)}
                    disabled={isSubmitting || !divisionId || optionsLoading || Boolean(processesError)}
                    {...register("productionProcessId")}
                  >
                    <option value="">{divisionId ? "Pilih proses produksi" : "Pilih divisi terlebih dahulu"}</option>
                    {processes.map((process) => (
                      <option key={process.id} value={process.id}>
                        {process.name}
                      </option>
                    ))}
                  </Select>
                </FormField>
              </div>

              <FormField
                id="employee-employmentStartDate"
                label="Tanggal Mulai Bekerja"
                required
                error={errors.employmentStartDate}
              >
                <Input
                  id="employee-employmentStartDate"
                  type="date"
                  invalid={Boolean(errors.employmentStartDate)}
                  disabled={isSubmitting}
                  {...register("employmentStartDate")}
                />
              </FormField>
            </div>
          </DialogContent>

          <DialogFooter>
            <Button variant="outline" onClick={close} disabled={isSubmitting}>
              Batal
            </Button>
            <Button type="submit" loading={isSubmitting} disabled={isSubmitting || optionsLoading}>
              {isEdit ? "Simpan Perubahan" : "Simpan Karyawan"}
            </Button>
          </DialogFooter>
        </form>
      )}
    </Dialog>
  );
}

export default EmployeeFormDialog;
