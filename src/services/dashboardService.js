import { apiClient } from "./apiClient";

/** GET /dashboard — optional params { date (YYYY-MM-DD), chartDays (1-30) }. */
export function getDashboard(params) {
  return apiClient.get("/dashboard", { params });
}

export default { getDashboard };
