/** Display helpers for employee records (API fields stay authoritative). */

export function employeeStatusLabel(status) {
  if (status === "Active") return "Aktif";
  if (status === "Inactive") return "Nonaktif";
  return status ?? "-";
}

export function employeeStatusVariant(status) {
  return status === "Active" ? "success" : "secondary";
}

/** Short Indonesian employment date, e.g. "15 Mar 2021". */
export function formatEmploymentDate(value) {
  if (!value) return "-";
  const parsed = /^(\d{4})-(\d{2})-(\d{2})$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value);
  if (Number.isNaN(parsed.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export function displayOrDash(value) {
  return value === null || value === undefined || value === "" ? "-" : value;
}
