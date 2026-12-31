import { Card } from "@/components/ui/Card";
import { formatDashboardNumber } from "./dashboardUtils";

function InventoryTile({ label, value, unit, dotClassName, description }) {
  return (
    <div className="flex flex-col justify-between gap-3 rounded-md border border-border bg-surface-muted p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-text-secondary">{label}</span>
        <span className={`h-2 w-2 shrink-0 rounded-full ${dotClassName}`} aria-hidden="true" />
      </div>
      <div className="flex flex-col gap-0.5">
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-semibold text-text-primary tabular-nums">
            {formatDashboardNumber(value)}
          </span>
          {unit ? <span className="text-xs text-text-secondary">{unit}</span> : null}
        </div>
        {description ? <p className="text-xs text-text-secondary">{description}</p> : null}
      </div>
    </div>
  );
}

/** Mockup section C adapted to the API inventory summary (FG, Material, in/out). */
export function DashboardInventorySection({ inventorySummary }) {
  const incoming = inventorySummary?.incomingGoodsSummary;
  const outgoing = inventorySummary?.outgoingGoodsSummary;

  return (
    <section aria-labelledby="dashboard-inventory-heading" className="flex flex-col gap-3 xl:col-span-7">
      <div className="flex items-center justify-between gap-2">
        <h2 id="dashboard-inventory-heading" className="text-base font-semibold text-text-primary">
          Ringkasan Persediaan
        </h2>
        <span className="text-xs text-text-secondary">Per tanggal acuan</span>
      </div>
      <Card className="flex-1 p-5">
        <div className="grid h-full grid-cols-1 gap-4 sm:grid-cols-2">
          <InventoryTile
            label="Stok Material"
            value={inventorySummary?.totalMaterialStock}
            unit="pcs"
            dotClassName="bg-primary"
            description="Saldo kategori Material"
          />
          <InventoryTile
            label="Stok Finished Goods (FG)"
            value={inventorySummary?.totalFgStock}
            unit="pcs"
            dotClassName="bg-success"
            description="Saldo kategori FG"
          />
          <InventoryTile
            label="Barang Masuk"
            value={incoming?.totalQuantity}
            unit="pcs"
            dotClassName="bg-info"
            description={`${formatDashboardNumber(incoming?.transactionCount ?? 0)} transaksi pada tanggal acuan`}
          />
          <InventoryTile
            label="Barang Keluar"
            value={outgoing?.totalQuantity}
            unit="pcs"
            dotClassName="bg-warning"
            description={`${formatDashboardNumber(outgoing?.transactionCount ?? 0)} transaksi pada tanggal acuan`}
          />
        </div>
      </Card>
    </section>
  );
}

export default DashboardInventorySection;
