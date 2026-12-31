import { DataTable } from "@/components/ui/DataTable";
import { displayOrDash } from "./employeeUtils";

/**
 * Presentational attendance table shell for the 3.1 refactor.
 * The daily sheet workflow itself is implemented in sub-phase 3.4;
 * this component only renders shared loading/empty/table states.
 */
export function AttendanceTable({ items = [], loading = false, error, onRetry }) {
  const columns = [
    { key: "fullName", label: "Nama Karyawan", render: (item) => displayOrDash(item.fullName ?? item.employeeName) },
    { key: "divisionName", label: "Divisi", render: (item) => displayOrDash(item.divisionName) },
    {
      key: "productionProcessName",
      label: "Proses Produksi",
      render: (item) => displayOrDash(item.productionProcessName),
    },
    { key: "status", label: "Status Kehadiran", render: (item) => displayOrDash(item.status) },
  ];

  return (
    <DataTable
      columns={columns}
      items={items}
      loading={loading}
      error={error}
      onRetry={onRetry}
      emptyTitle="Belum ada data absensi"
      emptyDescription="Lembar absensi harian akan tersedia pada sub-fase berikutnya."
      caption="Daftar kehadiran karyawan"
    />
  );
}

export default AttendanceTable;
