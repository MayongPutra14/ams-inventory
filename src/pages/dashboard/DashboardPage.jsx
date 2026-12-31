import { IconCalendar, IconCircleAlert, IconFactory, IconUserCheck, IconUsers } from "@/components/icons";
import { useAuth } from "@/context/AuthContext";
import { formatWibDate } from "@/utils/dateWib";
import { CardSkeleton, Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { FormField } from "@/components/form/FormField";
import { FilterBar } from "@/layout/FilterBar";
import { useDashboard } from "./useDashboard";
import { DashboardSummaryCard } from "./DashboardSummaryCard";
import { DashboardInventorySection } from "./DashboardInventorySection";
import { DashboardProductionTargets } from "./DashboardProductionTargets";
import { DashboardProductionChart } from "./DashboardProductionChart";
import { formatDashboardNumber } from "./dashboardUtils";

function DashboardLoadingState() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-label="Memuat dashboard">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <Skeleton className="h-8 w-72 max-w-full" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <Skeleton className="h-9 w-48" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <CardSkeleton className="xl:col-span-7" lines={5} />
        <CardSkeleton className="xl:col-span-5" lines={5} />
      </div>
      <CardSkeleton lines={6} />
    </div>
  );
}

function errorMessageOf(error) {
  if (!error) return undefined;
  const base = error.message ?? "Terjadi kesalahan. Silakan coba lagi.";
  const fieldMessages = Array.isArray(error.errors) ? error.errors.map((entry) => entry?.message).filter(Boolean) : [];
  return fieldMessages.length ? `${base} ${fieldMessages.join(" ")}` : base;
}

/** Dashboard page (mockup 02dashboard): service-backed summary cards + chart. */
export function DashboardPage() {
  const { user } = useAuth();
  const { data, error, isLoading, date, setDate, chartDays, setChartDays, refetch } = useDashboard();

  const employeeSummary = data?.employeeSummary;
  const productionSummary = data?.productionSummary;
  const inventorySummary = data?.inventorySummary;
  const displayName = user?.name || "Super Admin";
  const referenceDate = data?.asOfDate || date;

  return (
    <div className="flex flex-col gap-8">
      {/* A. Welcome (mockup) */}
      <section aria-labelledby="dashboard-welcome-heading" className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h2 id="dashboard-welcome-heading" className="text-3xl font-semibold text-text-primary">
            Selamat Datang, {displayName}
          </h2>
          <p className="text-sm text-text-secondary">
            Berikut adalah ringkasan aktivitas operasional PT AMS hari ini.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 self-start rounded-md border border-border bg-surface px-3 py-2 sm:self-auto">
          <IconCalendar className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="text-xs font-medium text-text-primary tabular-nums">{formatWibDate(referenceDate)}</span>
        </div>
      </section>

      {/* Reference date / chart range filters */}
      <FilterBar aria-label="Filter dashboard">
        <div className="w-full sm:w-52">
          <FormField id="dashboard-date" label="Tanggal acuan">
            <Input
              id="dashboard-date"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </FormField>
        </div>
        <div className="w-full sm:w-44">
          <FormField id="dashboard-chart-days" label="Rentang grafik">
            <Select
              id="dashboard-chart-days"
              value={chartDays}
              onChange={(event) => setChartDays(Number(event.target.value))}
            >
              <option value={7}>7 hari terakhir</option>
              <option value={14}>14 hari terakhir</option>
              <option value={30}>30 hari terakhir</option>
            </Select>
          </FormField>
        </div>
      </FilterBar>

      {isLoading ? (
        <DashboardLoadingState />
      ) : error ? (
        <ErrorState
          title="Data dashboard tidak dapat dimuat"
          message={errorMessageOf(error)}
          onRetry={refetch}
        />
      ) : (
        <>
          {/* B. Key operational summary cards */}
          <section aria-label="Ringkasan Metrik Operasional">
            <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <DashboardSummaryCard
                title="Total Karyawan Aktif"
                value={formatDashboardNumber(employeeSummary?.totalActiveEmployees)}
                description="Karyawan terdaftar"
                icon={IconUsers}
              />
              <DashboardSummaryCard
                title="Kehadiran Hari Ini"
                value={formatDashboardNumber(employeeSummary?.presentToday)}
                description={`dari ${formatDashboardNumber(employeeSummary?.totalActiveEmployees)} karyawan aktif`}
                icon={IconUserCheck}
                iconClassName="bg-green-50 text-green-700"
                badge={
                  <Badge variant="success" role="status">
                    Hadir
                  </Badge>
                }
              />
              <DashboardSummaryCard
                title="Total Produksi Hari Ini"
                value={`${formatDashboardNumber(productionSummary?.totalProductionToday)} pcs`}
                description="Akumulasi produksi pada tanggal acuan"
                icon={IconFactory}
              />
              <DashboardSummaryCard
                title="Total NG Hari Ini"
                value={`${formatDashboardNumber(productionSummary?.totalNgToday)} pcs`}
                description="Produk NG pada tanggal acuan"
                icon={IconCircleAlert}
                iconClassName="bg-red-50 text-red-600"
              />
            </div>
          </section>

          {/* C + D. Inventory overview and production targets */}
          <div className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-12">
            <DashboardInventorySection inventorySummary={inventorySummary} />
            <DashboardProductionTargets productionSummary={productionSummary} />
          </div>

          <DashboardProductionChart chartData={data?.productionChart} chartDays={chartDays} />
        </>
      )}
    </div>
  );
}

export default DashboardPage;
