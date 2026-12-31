import { useCallback, useEffect, useState } from "react";
import {
  getEmployee,
  getEmployeeAttendance,
  getEmployeeProductionHistory,
  listEmployees,
} from "@/services/employeeService";
import { listDivisions, listProductionProcesses } from "@/services/masterDataService";

function isCancelled(error) {
  return error?.name === "CanceledError" || error?.code === "ERR_CANCELED";
}

/**
 * Loads GET /employees for the given filter params and global status counts.
 * Counts use limit=1 meta only; they never replace the filtered list meta.
 */
export function useEmployees(params) {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [counts, setCounts] = useState({ total: null, active: null, inactive: null });
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  const refetch = useCallback(() => setReloadKey((key) => key + 1), []);

  const { page, limit, search, status, divisionId, productionProcessId } = params ?? {};

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    setIsLoading(true);
    setError(null);

    listEmployees(
      {
        page: page || undefined,
        limit: limit || undefined,
        search: search || undefined,
        status: status || undefined,
        divisionId: divisionId || undefined,
        productionProcessId: productionProcessId || undefined,
      },
      { signal: controller.signal },
    )
      .then((envelope) => {
        if (cancelled) return;
        setItems(envelope?.data?.items ?? []);
        setMeta(envelope?.data?.meta ?? null);
      })
      .catch((caught) => {
        if (cancelled || isCancelled(caught)) return;
        setItems([]);
        setMeta(null);
        setError(caught);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [page, limit, search, status, divisionId, productionProcessId, reloadKey]);

  useEffect(() => {
    let cancelled = false;
    Promise.allSettled([
      listEmployees({ limit: 1 }),
      listEmployees({ limit: 1, status: "Active" }),
      listEmployees({ limit: 1, status: "Inactive" }),
    ]).then((results) => {
      if (cancelled) return;
      const totalOf = (result) =>
        result.status === "fulfilled" ? result.value?.data?.meta?.totalItems ?? null : null;
      setCounts({
        total: totalOf(results[0]),
        active: totalOf(results[1]),
        inactive: totalOf(results[2]),
      });
    });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  return { items, meta, counts, error, isLoading, refetch };
}

/**
 * Division/process filter options from master data.
 * Processes are reloaded whenever `divisionId` changes (omitted = all processes).
 */
export function useEmployeeFilterOptions(divisionId) {
  const [divisions, setDivisions] = useState([]);
  const [processes, setProcesses] = useState([]);
  const [divisionsError, setDivisionsError] = useState(null);
  const [processesError, setProcessesError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  const refetch = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    setIsLoading(true);
    setDivisionsError(null);
    listDivisions({ signal: controller.signal })
      .then((envelope) => {
        if (cancelled) return;
        setDivisions(envelope?.data?.items ?? []);
      })
      .catch((caught) => {
        if (cancelled || isCancelled(caught)) return;
        setDivisions([]);
        setDivisionsError(caught);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [reloadKey]);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    setProcessesError(null);
    listProductionProcesses(
      divisionId ? { divisionId } : undefined,
      { signal: controller.signal },
    )
      .then((envelope) => {
        if (cancelled) return;
        setProcesses(envelope?.data?.items ?? []);
      })
      .catch((caught) => {
        if (cancelled || isCancelled(caught)) return;
        setProcesses([]);
        setProcessesError(caught);
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [divisionId, reloadKey]);

  return { divisions, processes, divisionsError, processesError, isLoading, refetch };
}

/** Loads GET /employees/:id for the detail dialog/page. */
export function useEmployeeDetail(employeeId, reloadKey = 0) {
  const [employee, setEmployee] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(Boolean(employeeId));

  useEffect(() => {
    if (!employeeId) {
      setEmployee(null);
      setIsLoading(false);
      return undefined;
    }
    const controller = new AbortController();
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    setEmployee(null);

    getEmployee(employeeId, { signal: controller.signal })
      .then((envelope) => {
        if (cancelled) return;
        setEmployee(envelope?.data ?? null);
      })
      .catch((caught) => {
        if (cancelled || isCancelled(caught)) return;
        setError(caught);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [employeeId, reloadKey]);

  return { employee, error, isLoading };
}

/**
 * Employee history loader.
 * kind: "attendance" | "production"; fetches only while `enabled` (active tab).
 */
export function useEmployeeHistory(kind, employeeId, params, enabled) {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const refetch = useCallback(() => setReloadKey((key) => key + 1), []);
  const { page, limit, period, dateFrom, dateTo } = params ?? {};

  useEffect(() => {
    if (!enabled || !employeeId) return undefined;
    const controller = new AbortController();
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    const fetcher =
      kind === "production" ? getEmployeeProductionHistory : getEmployeeAttendance;
    const query =
      kind === "production"
        ? { page, limit, dateFrom: dateFrom || undefined, dateTo: dateTo || undefined }
        : { page, limit, period: period || undefined, dateFrom: dateFrom || undefined, dateTo: dateTo || undefined };

    fetcher(employeeId, query, { signal: controller.signal })
      .then((envelope) => {
        if (cancelled) return;
        setItems(envelope?.data?.items ?? []);
        setMeta(envelope?.data?.meta ?? null);
      })
      .catch((caught) => {
        if (cancelled || isCancelled(caught)) return;
        setItems([]);
        setMeta(null);
        setError(caught);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [kind, employeeId, enabled, page, limit, period, dateFrom, dateTo, reloadKey]);

  return { items, meta, error, isLoading, refetch };
}
