import { apiClient } from "./apiClient";

const opname = (id) =>
  id ? `/inventory/stock-opnames/${encodeURIComponent(id)}` : "/inventory/stock-opnames";

export function listStockOpnames(params) {
  return apiClient.get("/inventory/stock-opnames", { params });
}
export function getStockOpname(id) {
  return apiClient.get(opname(id));
}
export function createStockOpname(payload) {
  return apiClient.post("/inventory/stock-opnames", payload);
}
export function updateStockOpname(id, payload) {
  return apiClient.put(opname(id), payload);
}

/** POST /inventory/stock-opnames/:id/approve — Draft -> Approved (applies adjustment). */
export function approveStockOpname(id, payload) {
  return apiClient.post(`${opname(id)}/approve`, payload);
}

export default {
  listStockOpnames,
  getStockOpname,
  createStockOpname,
  updateStockOpname,
  approveStockOpname,
};
