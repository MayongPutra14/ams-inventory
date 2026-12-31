import { apiClient } from "./apiClient";

const hourly = (id) =>
  id ? `/production/hourly-reports/${encodeURIComponent(id)}` : "/production/hourly-reports";
const daily = (id) =>
  id ? `/production/daily-reports/${encodeURIComponent(id)}` : "/production/daily-reports";
const target = (id) =>
  id ? `/production/targets/${encodeURIComponent(id)}` : "/production/targets";

// Hourly reports
export function listHourlyReports(params) {
  return apiClient.get(hourly(), { params });
}
export function getHourlyReport(id) {
  return apiClient.get(hourly(id));
}
export function createHourlyReport(payload) {
  return apiClient.post(hourly(), payload);
}
export function updateHourlyReport(id, payload) {
  return apiClient.put(hourly(id), payload);
}
export function deleteHourlyReport(id) {
  return apiClient.delete(hourly(id));
}

// Daily reports (POST always creates Draft; finalize posts stock/target effects)
export function listDailyReports(params) {
  return apiClient.get(daily(), { params });
}
export function getDailyReport(id) {
  return apiClient.get(daily(id));
}
export function createDailyReport(payload) {
  return apiClient.post(daily(), payload);
}
export function updateDailyReport(id, payload) {
  return apiClient.put(daily(id), payload);
}
export function deleteDailyReport(id) {
  return apiClient.delete(daily(id));
}
export function finalizeDailyReport(id, payload) {
  return apiClient.post(`${daily(id)}/finalize`, payload);
}

// Monthly targets
export function listTargets(params) {
  return apiClient.get(target(), { params });
}
export function getTarget(id) {
  return apiClient.get(target(id));
}
export function createTarget(payload) {
  return apiClient.post(target(), payload);
}
export function updateTarget(id, payload) {
  return apiClient.put(target(id), payload);
}
export function listTargetHistory(params) {
  return apiClient.get("/production/targets/history", { params });
}

export default {
  listHourlyReports,
  getHourlyReport,
  createHourlyReport,
  updateHourlyReport,
  deleteHourlyReport,
  listDailyReports,
  getDailyReport,
  createDailyReport,
  updateDailyReport,
  deleteDailyReport,
  finalizeDailyReport,
  listTargets,
  getTarget,
  createTarget,
  updateTarget,
  listTargetHistory,
};
