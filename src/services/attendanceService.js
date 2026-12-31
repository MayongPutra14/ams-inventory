import { apiClient } from "./apiClient";

/** GET /attendance/sheet — accepts a YYYY-MM-DD date string or { attendanceDate }. */
export function getAttendanceSheet(dateOrParams) {
  const params =
    typeof dateOrParams === "string" ? { attendanceDate: dateOrParams } : dateOrParams;
  return apiClient.get("/attendance/sheet", { params });
}

/** PUT /attendance/sheet — body { attendanceDate, records: [{ employeeId, status, notes }] }. */
export function saveAttendanceSheet(payload) {
  return apiClient.put("/attendance/sheet", payload);
}

/** GET /attendance — params { attendanceDate, dateFrom, dateTo, period, employeeId, status, page, limit }. */
export function listAttendance(params) {
  return apiClient.get("/attendance", { params });
}

/** GET /attendance/summary — params { periodType, date/month/year, employeeId, divisionId }. */
export function getAttendanceSummary(params) {
  return apiClient.get("/attendance/summary", { params });
}

export default { getAttendanceSheet, saveAttendanceSheet, listAttendance, getAttendanceSummary };
