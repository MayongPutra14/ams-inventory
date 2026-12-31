// Display-only formatting helpers. All values come from the dashboard API;
// nothing here recalculates official totals or target achievement.

export function formatDashboardNumber(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return "-";
  return new Intl.NumberFormat("id-ID").format(Number(value));
}

/** Format a server percentage (e.g. 78.4) Indonesian-style with one decimal. */
export function formatDashboardPercent(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return "-";
  const formatted = new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  }).format(Number(value));
  return `${formatted}%`;
}

/** Clamp a percentage to 0-100 for the progress-bar width/ARIA only. */
export function clampDashboardPercent(value) {
  const number = Number(value) || 0;
  return Math.min(100, Math.max(0, number));
}

/** "2026-12" -> "Desember 2026" (falls back to asOfDate month handling). */
export function formatDashboardMonth(monthStr) {
  const match = typeof monthStr === "string" ? monthStr.match(/^(\d{4})-(\d{2})/) : null;
  if (!match) return null;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, 1));
  return new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric", timeZone: "UTC" }).format(date);
}

/** Short axis label for a YYYY-MM-DD production date, in WIB. */
export function formatDashboardChartDate(dateStr) {
  if (!dateStr) return "-";
  const parsed = typeof dateStr === "string" ? dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/) : null;
  const date = parsed
    ? new Date(Date.UTC(Number(parsed[1]), Number(parsed[2]) - 1, Number(parsed[3])))
    : new Date(dateStr);
  if (Number.isNaN(date.getTime())) return String(dateStr);
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    timeZone: "Asia/Jakarta",
  }).format(date);
}
