import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { PageHeading } from "@/layout/PageHeading";
import { FilterBar } from "@/layout/FilterBar";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { Toast } from "@/components/ui/Toast";
import { FormField } from "@/components/form/FormField";
import {
  IconEye,
  IconPencil,
  IconPlus,
  IconRotateCcw,
  IconSearch,
  IconUserCheck,
  IconUserMinus,
  IconUserX,
  IconUsers,
} from "@/components/icons";
import { useEmployeeFilterOptions, useEmployees } from "./useEmployees";
import { EmployeeFormDialog } from "./EmployeeFormDialog";
import { EmployeeDetailDialog } from "./EmployeeDetailDialog";
import { EmployeeDeactivateDialog } from "./EmployeeDeactivateDialog";
import {
  displayOrDash,
  employeeStatusLabel,
  employeeStatusVariant,
  formatEmploymentDate,
} from "./employeeUtils";

const PAGE_LIMIT = 8;

function SummaryCard({ icon: Icon, title, value, isLoading }) {
  return (
    <Card className="flex items-center gap-4 p-4">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="flex min-w-0 flex-col">
        <p className="text-sm text-muted-foreground">{title}</p>
        {isLoading ? (
          <Skeleton className="mt-1 h-6 w-12" />
        ) : (
          <p className="text-xl font-semibold text-foreground tabular-nums">{value ?? "-"}</p>
        )}
      </div>
    </Card>
  );
}

function IconActionButton({ label, onClick, children, destructive = false }) {
  return (
    <Button
      variant="ghost"
      size="icon"
      title={label}
      aria-label={label}
      onClick={onClick}
      className={
        destructive
          ? "h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
          : "h-8 w-8 text-muted-foreground hover:text-foreground"
      }
    >
      {children}
    </Button>
  );
}

/**
 * Employee directory matching 01employee-data.html: heading, summary cards,
 * search/filters, server-paginated table, add/detail/edit/deactivate actions.
 */
export function EmployeeListPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchInput, setSearchInput] = useState(() => searchParams.get("search") ?? "");
  const [status, setStatus] = useState(() => searchParams.get("status") ?? "");
  const [divisionId, setDivisionId] = useState(() => searchParams.get("divisionId") ?? "");
  const [productionProcessId, setProductionProcessId] = useState(
    () => searchParams.get("productionProcessId") ?? "",
  );
  const [page, setPage] = useState(() => {
    const parsed = Number(searchParams.get("page"));
    return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
  });
  const [debouncedSearch, setDebouncedSearch] = useState(searchInput);

  const [formDialog, setFormDialog] = useState(null); // { mode: "add"|"edit", employee? }
  const [detailEmployee, setDetailEmployee] = useState(null);
  const [deactivateEmployee, setDeactivateEmployee] = useState(null);
  const [feedback, setFeedback] = useState(null);

  // Debounce search -> URL param (typing already resets to page 1).
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 400);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // Keep filter/page state reflected in the URL.
  useEffect(() => {
    const next = new URLSearchParams();
    if (debouncedSearch) next.set("search", debouncedSearch);
    if (status) next.set("status", status);
    if (divisionId) next.set("divisionId", divisionId);
    if (productionProcessId) next.set("productionProcessId", productionProcessId);
    if (page > 1) next.set("page", String(page));
    setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, status, divisionId, productionProcessId, page]);

  const params = useMemo(
    () => ({
      page,
      limit: PAGE_LIMIT,
      search: debouncedSearch,
      status,
      divisionId,
      productionProcessId,
    }),
    [page, debouncedSearch, status, divisionId, productionProcessId],
  );

  const { items, meta, counts, error, isLoading, refetch } = useEmployees(params);
  const {
    divisions,
    processes,
    divisionsError,
    refetch: refetchOptions,
  } = useEmployeeFilterOptions(divisionId || undefined);

  const hasActiveFilters = Boolean(
    debouncedSearch || status || divisionId || productionProcessId,
  );

  const resetFilters = useCallback(() => {
    setSearchInput("");
    setStatus("");
    setDivisionId("");
    setProductionProcessId("");
    setPage(1);
  }, []);

  const handleDivisionChange = (value) => {
    setDivisionId(value);
    setProductionProcessId("");
    setPage(1);
  };

  const handleSaved = useCallback(
    (_employee, message) => {
      refetch();
      setFeedback(message || "Perubahan data karyawan berhasil disimpan.");
    },
    [refetch],
  );

  const shownFrom = !meta || meta.totalItems === 0 ? 0 : (meta.page - 1) * meta.limit + 1;
  const shownTo = meta ? Math.min(meta.page * meta.limit, meta.totalItems) : 0;

  const columns = [
    {
      key: "index",
      label: "No.",
      render: (item) => {
        const index = items.findIndex((entry) => entry.id === item.id);
        return meta ? (meta.page - 1) * meta.limit + index + 1 : index + 1;
      },
    },
    { key: "nik", label: "NIK", render: (item) => displayOrDash(item.nik) },
    {
      key: "fullName",
      label: "Nama Karyawan",
      render: (item) => <span className="font-medium">{item.fullName}</span>,
    },
    {
      key: "positionSection",
      label: "Jabatan / Bagian",
      render: (item) => displayOrDash(item.positionSection),
    },
    { key: "divisionName", label: "Divisi", render: (item) => displayOrDash(item.divisionName) },
    {
      key: "productionProcessName",
      label: "Proses Produksi",
      render: (item) => displayOrDash(item.productionProcessName),
    },
    {
      key: "employmentStartDate",
      label: "Tanggal Masuk",
      render: (item) => formatEmploymentDate(item.employmentStartDate),
    },
    {
      key: "status",
      label: "Status",
      render: (item) => (
        <Badge variant={employeeStatusVariant(item.status)}>
          {employeeStatusLabel(item.status)}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: "Aksi",
      align: "right",
      render: (item) => (
        <div className="flex items-center justify-end gap-1">
          <IconActionButton label={`Lihat detail ${item.fullName}`} onClick={() => setDetailEmployee(item)}>
            <IconEye className="h-4 w-4" aria-hidden="true" />
          </IconActionButton>
          <IconActionButton
            label={`Ubah ${item.fullName}`}
            onClick={() => setFormDialog({ mode: "edit", employee: item })}
          >
            <IconPencil className="h-4 w-4" aria-hidden="true" />
          </IconActionButton>
          {item.status === "Active" ? (
            <IconActionButton
              label={`Nonaktifkan ${item.fullName}`}
              destructive
              onClick={() => setDeactivateEmployee(item)}
            >
              <IconUserX className="h-4 w-4" aria-hidden="true" />
            </IconActionButton>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeading
        title="Data Karyawan"
        description="Kelola informasi dan status seluruh karyawan PT AMS."
        actions={
          <Button onClick={() => setFormDialog({ mode: "add" })}>
            <IconPlus className="h-4 w-4" aria-hidden="true" />
            Tambah Karyawan
          </Button>
        }
      />

      {feedback ? (
        <Toast
          variant="success"
          title="Berhasil"
          message={feedback}
          onClose={() => setFeedback(null)}
        />
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard icon={IconUsers} title="Total Karyawan" value={counts.total} isLoading={counts.total === null} />
        <SummaryCard icon={IconUserCheck} title="Karyawan Aktif" value={counts.active} isLoading={counts.active === null} />
        <SummaryCard icon={IconUserMinus} title="Karyawan Nonaktif" value={counts.inactive} isLoading={counts.inactive === null} />
      </div>

      <FilterBar aria-label="Filter karyawan">
        <div className="w-full min-w-56 flex-1">
          <FormField id="employee-search" label="Cari Karyawan">
            <div className="relative">
              <IconSearch
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="employee-search"
                type="search"
                placeholder="Cari nama karyawan atau NIK..."
                className="pl-9"
                value={searchInput}
                onChange={(event) => {
                  setSearchInput(event.target.value);
                  setPage(1);
                }}
              />
            </div>
          </FormField>
        </div>

        <div className="w-full sm:w-48">
          <FormField id="employee-filter-division" label="Divisi">
            <Select
              id="employee-filter-division"
              value={divisionId}
              disabled={Boolean(divisionsError)}
              onChange={(event) => handleDivisionChange(event.target.value)}
            >
              <option value="">Semua Divisi</option>
              {divisions.map((division) => (
                <option key={division.id} value={division.id}>
                  {division.name}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        <div className="w-full sm:w-52">
          <FormField id="employee-filter-process" label="Proses Produksi">
            <Select
              id="employee-filter-process"
              value={productionProcessId}
              disabled={!divisionId}
              onChange={(event) => {
                setProductionProcessId(event.target.value);
                setPage(1);
              }}
            >
              <option value="">{divisionId ? "Semua Proses Produksi" : "Pilih divisi terlebih dahulu"}</option>
              {processes.map((process) => (
                <option key={process.id} value={process.id}>
                  {process.name}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        <div className="w-full sm:w-44">
          <FormField id="employee-filter-status" label="Status">
            <Select
              id="employee-filter-status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
            >
              <option value="">Semua Status</option>
              <option value="Active">Aktif</option>
              <option value="Inactive">Nonaktif</option>
            </Select>
          </FormField>
        </div>

        <Button variant="outline" onClick={resetFilters} disabled={!hasActiveFilters && !searchInput}>
          <IconRotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset
        </Button>
      </FilterBar>

      {divisionsError ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3"
        >
          <p className="text-sm text-foreground">
            Opsi filter divisi/proses gagal dimuat: {divisionsError.message}
          </p>
          <Button variant="outline" size="sm" onClick={refetchOptions}>
            Coba lagi
          </Button>
        </div>
      ) : null}

      <div className="flex flex-col gap-3">
        <DataTable
          columns={columns}
          items={items}
          loading={isLoading}
          error={error}
          onRetry={refetch}
          emptyTitle="Tidak ada data karyawan yang sesuai filter"
          emptyDescription="Ubah kata kunci pencarian atau reset filter untuk melihat seluruh data."
          emptyAction={
            hasActiveFilters ? (
              <Button variant="outline" size="sm" onClick={resetFilters}>
                Reset filter
              </Button>
            ) : (
              <Button size="sm" onClick={() => setFormDialog({ mode: "add" })}>
                Tambah Karyawan
              </Button>
            )
          }
          caption="Daftar karyawan PT AMS"
        />

        {!isLoading && !error ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground tabular-nums">
              Menampilkan {shownFrom}–{shownTo} dari {meta?.totalItems ?? items.length} karyawan
            </p>
            <Pagination meta={meta} onPageChange={setPage} disabled={isLoading} />
          </div>
        ) : null}
      </div>

      <EmployeeFormDialog
        open={Boolean(formDialog)}
        onOpenChange={(next) => {
          if (!next) setFormDialog(null);
        }}
        employee={formDialog?.mode === "edit" ? formDialog.employee : null}
        onSaved={handleSaved}
      />

      <EmployeeDetailDialog employee={detailEmployee} onOpenChange={setDetailEmployee} />

      <EmployeeDeactivateDialog
        employee={deactivateEmployee}
        onOpenChange={setDeactivateEmployee}
        onDeactivated={handleSaved}
      />
    </div>
  );
}

export default EmployeeListPage;
