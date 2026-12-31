// WIB (Asia/Jakarta, UTC+7) date helpers. Display formatting only;
// attendance period ranges here mirror the API, which remains authoritative.

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function parseWibDate(dateStr) {
  const match = typeof dateStr === "string" ? dateStr.match(DATE_RE) : null;
  if (!match) return null;
  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
}

function toDateStr(year, month, day) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${year}-${pad(month)}-${pad(day)}`;
}

/** Today's date in WIB as YYYY-MM-DD. */
export function todayWib() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const byType = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${byType.year}-${byType.month}-${byType.day}`;
}

/** Add (or subtract) days to a YYYY-MM-DD string using UTC arithmetic. */
export function addDaysToDateStr(dateStr, days) {
  const parsed = parseWibDate(dateStr);
  if (!parsed) return null;
  const date = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day));
  date.setUTCDate(date.getUTCDate() + days);
  return toDateStr(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
}

function daysInMonth(year, month) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Format a YYYY-MM-DD date (or ISO timestamp) for Indonesian display in WIB. */
export function formatWibDate(value) {
  if (!value) return "-";
  const parsed = parseWibDate(value);
  const date = parsed
    ? new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day))
    : new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

/** Format an ISO timestamp for Indonesian display in WIB (date + time). */
export function formatWibDateTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/**
 * Attendance cut-off range for a period, anchored at referenceDate (YYYY-MM-DD,
 * defaults to today WIB). period_26_10 spans the 26th of one month to the 10th
 * of the next (Dec -> Jan rollover); the period containing the reference date wins.
 */
export function getAttendancePeriodRange(period, referenceDate = todayWib()) {
  const parsed = parseWibDate(referenceDate) ?? parseWibDate(todayWib());
  const { year, month, day } = parsed;

  switch (period) {
    case "period_11_25":
      return { period, dateFrom: toDateStr(year, month, 11), dateTo: toDateStr(year, month, 25) };
    case "period_26_10": {
      if (day <= 10) {
        const prev = new Date(Date.UTC(year, month - 2, 26));
        return {
          period,
          dateFrom: toDateStr(prev.getUTCFullYear(), prev.getUTCMonth() + 1, 26),
          dateTo: toDateStr(year, month, 10),
        };
      }
      const next = new Date(Date.UTC(year, month, 10));
      return {
        period,
        dateFrom: toDateStr(year, month, 26),
        dateTo: toDateStr(next.getUTCFullYear(), next.getUTCMonth() + 1, 10),
      };
    }
    case "monthly":
      return {
        period,
        dateFrom: toDateStr(year, month, 1),
        dateTo: toDateStr(year, month, daysInMonth(year, month)),
      };
    case "annual":
      return { period, dateFrom: toDateStr(year, 1, 1), dateTo: toDateStr(year, 12, 31) };
    case "daily":
    default:
      return { period: "daily", dateFrom: toDateStr(year, month, day), dateTo: toDateStr(year, month, day) };
  }
}
