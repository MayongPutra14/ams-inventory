import { apiClient } from "./apiClient";

const repair = (id) =>
  id ? `/inventory/repairs/${encodeURIComponent(id)}` : "/inventory/repairs";

/** GET /inventory/repairs — params include itemId, menuId, lotId, status, dates, page, limit. */
export function listRepairs(params) {
  return apiClient.get("/inventory/repairs", { params });
}
export function getRepair(id) {
  return apiClient.get(repair(id));
}
export function createRepair(payload) {
  return apiClient.post("/inventory/repairs", payload);
}

/** POST /inventory/repairs/:id/approve — Pending QC -> In Repair. */
export function approveRepair(id, payload) {
  return apiClient.post(`${repair(id)}/approve`, payload);
}

/** POST /inventory/repairs/:id/qc-result — body { result, targetStockCategory (only when Passed), notes? }. */
export function submitRepairQcResult(id, payload) {
  return apiClient.post(`${repair(id)}/qc-result`, payload);
}

export default { listRepairs, getRepair, createRepair, approveRepair, submitRepairQcResult };
