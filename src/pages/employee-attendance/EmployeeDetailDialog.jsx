import { useState } from "react";
import { useNavigate } from "react-router";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { DataTable } from "@/components/ui/DataTable";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { FormField } from "@/components/form/FormField";
import { useEmployeeDetail, useEmployeeHistory } from "./useEmployees";
import {
  displayOrDash,
  employeeStatusLabel,
  employeeStatusVariant,
  formatEmploymentDate,
} from "./employeeUtils";
import {
  EMPLOYEE_ATTENDANCE_PERIOD_OPTIONS,
  attendanceStatusVariant,
  errorMessageOf,
  formatAttendanceDate,
} from "./attendanceUtils";

const HISTORY_LIMIT = 10;

function DetailItem({ label, value }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-foreground">{displayOrDash(value)}</span>
    </div>
  );
}

function DetailSection({ title, children }) {
  return (
    <section className="flex flex-col gap-3">
      <h4 className="text-sm font-semibold text-foreground">{title}</h4>
      {children}
    </section>
  );
}

function EmployeeAttendanceHistory({ employeeId, active }) {
  const [period, setPeriod] = useState("all");
  const [page, setPage] = useState(1);
  const { items, meta, error, isLoading, refetch } = useEmployeeHistory(
    "attendance",
    employeeId,
    { page, limit: HISTORY_LIMIT, period: period === "all" ? undefined : period },
    active,
  );

  const columns = [
    { key: "attendanceDate", label: "Tanggal", render: (item) => formatAttendanceDate(item.attendanceDate) },
    {
      key: "status",
      label: "Status",
      render: (item) => (
        <Badge variant={attendanceStatusVariant(item.status)}>{item.status ?? "-"}</Badge>
      ),
    },
    { key: "divisionName", label: "Divisi", render: (item) => displayOrDash(item.divisionName) },
    {
      key: "productionProcessName",
      label: "Proses Produksi",
      render: (item) => displayOrDash(item.productionProcessName),
    },
    { key: "notes", label: "Keterangan", render: (item) => displayOrDash(item.notes) },
  ];

  return (
    <div className="flex flex-col gap-3">
      <div className="w-full sm:w-56">
        <FormField id="employee-history-period" label="Periode">
          <Select
            id="employee-history-period"
            value={period}
            onChange={(event) => {
              setPeriod(event.target.value);
              setPage(1);
            }}
          >
            {EMPLOYEE_ATTENDANCE_PERIOD_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </FormField>
      </div>
      <DataTable
        columns={columns}
        items={items}
        loading={isLoading}
        error={error}
        onRetry={refetch}
        emptyTitle="Belum ada riwayat absensi"
        emptyDescription="Karyawan ini belum memiliki catatan absensi pada periode yang dipilih."
      />
      <Pagination meta={meta} onPageChange={setPage} disabled={isLoading} />
    </div>
  );
}

function EmployeeProductionHistory({ employeeId, active }) {
  const [page, setPage] = useState(1);
  const { items, meta, error, isLoading, refetch } = useEmployeeHistory(
    "production",
    employeeId,
    { page, limit: HISTORY_LIMIT },
    active,
  );

  const columns = [
    { key: "productionDate", label: "Tanggal", render: (item) => formatAttendanceDate(item.productionDate) },
    { key: "hourSlot", label: "Jam", render: (item) => displayOrDash(item.hourSlot) },
    { key: "menuName", label: "Menu", render: (item) => displayOrDash(item.menuName) },
    { key: "lotNumber", label: "LOT", render: (item) => displayOrDash(item.lotNumber) },
    {
      key: "productionProcessName",
      label: "Proses Produksi",
      render: (item) => displayOrDash(item.productionProcessName),
    },
    {
      key: "contributionType",
      label: "Kontribusi",
      render: (item) => (
        <Badge variant={item.contributionType === "Group" ? "warning" : "secondary"}>
          {item.contributionType === "Group" ? "Grup" : (item.contributionType ?? "-")}
        </Badge>
      ),
    },
    {
      key: "outputQuantity",
      label: "Output",
      align: "right",
      render: (item) => <span className="tabular-nums">{item.outputQuantity ?? "-"}</span>,
    },
    {
      key: "dailyContext",
      label: "Konteks Harian",
      render: (item) =>
        item.dailyContext
          ? `Laporan harian: ${item.dailyContext.status ?? "-"}`
          : "-",
    },
  ];

  return (
    <div className="flex flex-col gap-3">
      <DataTable
        columns={columns}
        items={items}
        loading={isLoading}
        error={error}
        onRetry={refetch}
        emptyTitle="Belum ada riwayat produksi"
        emptyDescription="Karyawan ini belum memiliki kontribusi produksi yang tercatat."
      />
      <Pagination meta={meta} onPageChange={setPage} disabled={isLoading} />
    </div>
  );
}

/**
 * Shared employee detail content (profile + history tabs) used by both the
 * detail dialog and the /employees/:id page.
 */
export function EmployeeDetailContent({ employeeId, reloadKey = 0, onEdit, onDeactivate }) {
  const [retryKey, setRetryKey] = useState(0);
  const { employee, error, isLoading } = useEmployeeDetail(employeeId, reloadKey + retryKey);
  const [tab, setTab] = useState("attendance");

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4" role="status" aria-label="Memuat detail karyawan">
        <Skeleton className="h-6 w-48" />
        <div className="grid gap-3 sm:grid-cols-3">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Detail karyawan gagal dimuat"
        message={errorMessageOf(error)}
        onRetry={() => setRetryKey((key) => key + 1)}
      />
    );
  }

  if (!employee) return null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h3 className="text-lg font-semibold text-foreground">{employee.fullName}</h3>
          <p className="text-sm text-muted-foreground">{displayOrDash(employee.nik)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={employeeStatusVariant(employee.status)}>
            {employeeStatusLabel(employee.status)}
          </Badge>
          {onEdit ? (
            <Button variant="outline" size="sm" onClick={() => onEdit(employee)}>
              Ubah
            </Button>
          ) : null}
          {onDeactivate && employee.status === "Active" ? (
            <Button variant="destructive" size="sm" onClick={() => onDeactivate(employee)}>
              Nonaktifkan
            </Button>
          ) : null}
        </div>
      </div>

      <DetailSection title="Informasi Pribadi">
        <div className="grid gap-3 sm:grid-cols-3">
          <DetailItem label="Nama Lengkap" value={employee.fullName} />
          <DetailItem label="NIK" value={employee.nik} />
          <DetailItem label="Tanggal Mulai Bekerja" value={formatEmploymentDate(employee.employmentStartDate)} />
        </div>
      </DetailSection>

      <DetailSection title="Informasi Kepegawaian">
        <div className="grid gap-3 sm:grid-cols-3">
          <DetailItem label="Jabatan / Bagian" value={employee.positionSection} />
          <DetailItem label="Divisi" value={employee.divisionName} />
          <DetailItem label="Proses Produksi" value={employee.productionProcessName} />
        </div>
        {employee.status === "Inactive" ? (
          <p className="text-sm text-muted-foreground">
            Dinonaktifkan pada {formatAttendanceDate(employee.deactivatedAt)}
            {employee.deactivationReason ? `: ${employee.deactivationReason}` : ""}
          </p>
        ) : null}
      </DetailSection>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList aria-label="Riwayat karyawan">
          <TabsTrigger value="attendance">Riwayat Absensi</TabsTrigger>
          <TabsTrigger value="production">Riwayat Produksi</TabsTrigger>
        </TabsList>
        <TabsContent value="attendance">
          <EmployeeAttendanceHistory employeeId={employee.id} active={tab === "attendance"} />
        </TabsContent>
        <TabsContent value="production">
          <EmployeeProductionHistory employeeId={employee.id} active={tab === "production"} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

/**
 * Detail dialog matching 03employee-detail-dialog.html (sections from the
 * mockup/legacy slice, histories backed by the employee history endpoints).
 */
export function EmployeeDetailDialog({ employee, onOpenChange }) {
  const navigate = useNavigate();
  const open = Boolean(employee);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onOpenChange?.(null);
      }}
      panelClassName="max-w-3xl"
    >
      {({ close }) => (
        <>
          <DialogHeader onClose={close}>
            <DialogTitle>Detail Karyawan</DialogTitle>
          </DialogHeader>
          <DialogContent>
            {employee ? <EmployeeDetailContent employeeId={employee.id} /> : null}
          </DialogContent>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                close();
                if (employee) navigate(`/employees/${employee.id}`);
              }}
            >
              Lihat Halaman Detail
            </Button>
            <Button variant="secondary" onClick={close}>
              Tutup
            </Button>
          </DialogFooter>
        </>
      )}
    </Dialog>
  );
}

export default EmployeeDetailDialog;
