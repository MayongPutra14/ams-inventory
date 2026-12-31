import { apiClient } from "./apiClient";

const receipt = (id) =>
  id ? `/inventory/goods-receipts/${encodeURIComponent(id)}` : "/inventory/goods-receipts";

/** GET /inventory/stock-balances — params include itemId, menuId, lotId, stockCategory, page, limit. */
export function listStockBalances(params) {
  return apiClient.get("/inventory/stock-balances", { params });
}
export function getStockBalance(id) {
  return apiClient.get(`/inventory/stock-balances/${encodeURIComponent(id)}`);
}

/** GET /inventory/stock-movements — read-only movement history. */
export function listStockMovements(params) {
  return apiClient.get("/inventory/stock-movements", { params });
}

/** GET /inventory/material-usages — read-only usage records. */
export function listMaterialUsages(params) {
  return apiClient.get("/inventory/material-usages", { params });
}

/** GET /inventory/goods-issues — read-only; source is Confirmed AMS delivery notes. */
export function listGoodsIssues(params) {
  return apiClient.get("/inventory/goods-issues", { params });
}

// Goods receipts (`Incoming`) and returns (`Retur dari HWI`) share this endpoint.
export function listGoodsReceipts(params) {
  return apiClient.get("/inventory/goods-receipts", { params });
}
export function getGoodsReceipt(id) {
  return apiClient.get(receipt(id));
}
export function createGoodsReceipt(payload) {
  return apiClient.post("/inventory/goods-receipts", payload);
}
export function updateGoodsReceipt(id, payload) {
  return apiClient.put(receipt(id), payload);
}
export function deleteGoodsReceipt(id) {
  return apiClient.delete(receipt(id));
}

/** GET /inventory/returns — goods receipts with transactionType "Retur dari HWI". */
export function listReturns(params) {
  return apiClient.get("/inventory/returns", { params });
}

export default {
  listStockBalances,
  getStockBalance,
  listStockMovements,
  listMaterialUsages,
  listGoodsIssues,
  listGoodsReceipts,
  getGoodsReceipt,
  createGoodsReceipt,
  updateGoodsReceipt,
  deleteGoodsReceipt,
  listReturns,
};
