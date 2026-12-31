import { z } from "zod";

const dateRe = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Employee create/update contract per POST/PUT /employees.
 * `nik` and `positionSection` are optional/nullable in the API contract.
 */
export const employeeSchema = z.object({
  fullName: z.string().trim().min(1, "Nama lengkap wajib diisi."),
  nik: z.string().trim().optional(),
  positionSection: z.string().trim().optional(),
  divisionId: z.string().trim().min(1, "Divisi wajib dipilih."),
  productionProcessId: z.string().trim().min(1, "Proses produksi wajib dipilih."),
  employmentStartDate: z
    .string()
    .trim()
    .min(1, "Tanggal mulai bekerja wajib diisi.")
    .refine((value) => dateRe.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00`)), {
      message: "Format tanggal mulai bekerja tidak valid.",
    }),
});

export function buildEmployeeDefaultValues(employee) {
  return {
    fullName: employee?.fullName ?? "",
    nik: employee?.nik ?? "",
    positionSection: employee?.positionSection ?? "",
    divisionId: employee?.divisionId ?? "",
    productionProcessId: employee?.productionProcessId ?? "",
    employmentStartDate: employee?.employmentStartDate ?? "",
  };
}

/** Normalize form values into the API payload (empty optional fields become null). */
export function buildEmployeePayload(values, status = "Active") {
  return {
    fullName: values.fullName.trim(),
    nik: values.nik?.trim() ? values.nik.trim() : null,
    positionSection: values.positionSection?.trim() ? values.positionSection.trim() : null,
    divisionId: values.divisionId,
    productionProcessId: values.productionProcessId,
    employmentStartDate: values.employmentStartDate,
    status,
  };
}
