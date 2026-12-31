import { formatWibDate, todayWib } from "@/utils/dateWib";

/**
 * Display-only helpers for attendance labels and formatting.
 * Period ranges stay API-driven; nothing here computes official ranges.
 */
export const ATTENDANCE_STATUSES = ["Hadir", "Izin", "Sakit", "Alpa"];

export const ATTENDANCE_PERIOD_OPTIONS = [
  { value: "daily", label: "Harian" },
  { value: "period_11_25", label: "Periode 11–25" },
  { value: "period_26_10", label: "Periode 26–10" },
  { value: "monthly", label: "Bulanan" },
  { value: "annual", label: "Tahunan" },
];

/** Period filter options documented for employee attendance history. */
export const EMPLOYEE_ATTENDANCE_PERIOD_OPTIONS = [
  { value: "all", label: "Semua Periode" },
  { value: "period_11_25", label: "Periode 11–25" },
  { value: "period_26_10", label: "Periode 26–10" },
];

export function periodLabel(period) {
  const option =
    ATTENDANCE_PERIOD_OPTIONS.find((item) => item.value === period) ??
    EMPLOYEE_ATTENDANCE_PERIOD_OPTIONS.find((item) => item.value === period);
  return option?.label ?? period ?? "-";
}

export function formatAttendanceDate(value) {
  return formatWibDate(value);
}

export function getTodayAttendanceDate() {
  return todayWib();
}

export function attendanceStatusVariant(status) {
  switch (status) {
    case "Hadir":
      return "success";
    case "Izin":
      return "warning";
    case "Sakit":
      return "info";
    case "Alpa":
      return "destructive";
    default:
      return "secondary";
  }
}

export function errorMessageOf(error) {
  if (!error) return undefined;
  const fieldMessages = Array.isArray(error.errors)
    ? error.errors.map((entry) => entry?.message).filter(Boolean)
    : [];
  const base = error.message ?? "Terjadi kesalahan. Silakan coba lagi.";
  return fieldMessages.length && !fieldMessages.includes(base)
    ? `${base} ${fieldMessages.join(" ")}`
    : base;
}
