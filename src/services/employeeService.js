import { apiClient } from "./apiClient";

const path = (id) => (id ? `/employees/${encodeURIComponent(id)}` : "/employees");

/** GET /employees — params { page, limit, search, status, divisionId, productionProcessId }. */
export function listEmployees(params) {
  return apiClient.get("/employees", { params });
}

export function getEmployee(id) {
  return apiClient.get(path(id));
}

export function createEmployee(payload) {
  return apiClient.post("/employees", payload);
}

export function updateEmployee(id, payload) {
  return apiClient.put(path(id), payload);
}

/** PATCH /employees/:id/deactivate — no DELETE endpoint exists. */
export function deactivateEmployee(id, payload) {
  return apiClient.patch(`${path(id)}/deactivate`, payload);
}

/** GET /employees/:id/attendance — params { dateFrom, dateTo, period, page, limit }. */
export function getEmployeeAttendance(id, params) {
  return apiClient.get(`${path(id)}/attendance`, { params });
}

/** GET /employees/:id/production-history — params { dateFrom, dateTo, page, limit }. */
export function getEmployeeProductionHistory(id, params) {
  return apiClient.get(`${path(id)}/production-history`, { params });
}

export default {
  listEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deactivateEmployee,
  getEmployeeAttendance,
  getEmployeeProductionHistory,
};
