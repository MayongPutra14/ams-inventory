import { useCallback, useEffect, useState } from "react";
import { getDashboard } from "@/services/dashboardService";
import { todayWib } from "@/utils/dateWib";

/**
 * Loads GET /dashboard for the selected reference date and chart range.
 * Owns loading/error/data state; every dashboard section renders from it.
 */
export function useDashboard() {
  const [date, setDate] = useState(() => todayWib());
  const [chartDays, setChartDays] = useState(7);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  const refetch = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    setIsLoading(true);
    setError(null);

    getDashboard({ date: date || undefined, chartDays }, { signal: controller.signal })
      .then((envelope) => {
        if (cancelled) return;
        setData(envelope?.data ?? null);
      })
      .catch((caught) => {
        if (cancelled || caught?.name === "CanceledError" || caught?.code === "ERR_CANCELED") return;
        setData(null);
        setError(caught);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [date, chartDays, reloadKey]);

  return { data, error, isLoading, date, setDate, chartDays, setChartDays, refetch };
}

export default useDashboard;
