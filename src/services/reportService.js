import { apiClient, downloadBinary } from "./apiClient";

/** GET /reports/:reportType — 11 documented types; filters passed through as query params. */
export function getReport(reportType, params) {
  return apiClient.get(`/reports/${encodeURIComponent(reportType)}`, { params });
}

/**
 * GET /reports/:reportType/export — same filters plus { format } (xlsx default;
 * pdf only for delivery-note). Binary download via the safe helper.
 */
export function exportReport(reportType, { format = "xlsx", ...params } = {}) {
  return downloadBinary(`/reports/${encodeURIComponent(reportType)}/export`, {
    params: { ...params, format },
    fallbackFilename: `${reportType}-report.${format}`,
  });
}

export default { getReport, exportReport };
