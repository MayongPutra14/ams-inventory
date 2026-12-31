import { apiClient } from "./apiClient";

/**
 * GET /stock-impact — required params { entityType, entityId, action }.
 * entityType: goods_receipt | daily_report | delivery_note_ams | stock_opname | repair
 * action: edit | delete
 * Returns affectedBalances / affectedTargets for confirmation previews.
 */
export function getStockImpact(params) {
  return apiClient.get("/stock-impact", { params });
}

export default { getStockImpact };
