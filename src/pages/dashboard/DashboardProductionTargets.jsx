import { Card } from "@/components/ui/Card";
import {
  clampDashboardPercent,
  formatDashboardMonth,
  formatDashboardNumber,
  formatDashboardPercent,
} from "./dashboardUtils";

function TargetProgress({ divisionLabel, target }) {
  const percent = clampDashboardPercent(target?.achievementPercentage);
  const percentLabel = formatDashboardPercent(target?.achievementPercentage);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-text-primary">{divisionLabel}</h3>
          <p className="text-xs text-text-secondary tabular-nums">
            Aktual {formatDashboardNumber(target?.actualAchievement)} pcs • Sisa target{" "}
            {formatDashboardNumber(target?.remainingTarget)} pcs
          </p>
          <p className="text-xs text-text-secondary tabular-nums">
            Target saat ini {formatDashboardNumber(target?.currentMonthlyTarget)} pcs • Kewajiban total{" "}
            {formatDashboardNumber(target?.totalObligation)} pcs
          </p>
        </div>
        <span className="text-xl font-semibold text-primary tabular-nums">{percentLabel}</span>
      </div>
      <div
        className="h-2.5 w-full overflow-hidden rounded-full bg-secondary"
        role="progressbar"
        aria-valuenow={Math.round(percent)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Pencapaian ${divisionLabel} ${percentLabel}`}
      >
        <div className="h-full rounded-full bg-primary transition-[width] duration-200" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

/** Mockup section D: per-division monthly target achievement (server values). */
export function DashboardProductionTargets({ productionSummary }) {
  const manual = productionSummary?.manualTargetAchievement;
  const settingInner = productionSummary?.settingInnerTargetAchievement;
  const monthLabel = formatDashboardMonth(manual?.month ?? settingInner?.month);

  return (
    <section aria-labelledby="dashboard-production-heading" className="flex flex-col gap-3 xl:col-span-5">
      <div className="flex items-center justify-between gap-2">
        <h2 id="dashboard-production-heading" className="text-base font-semibold text-text-primary">
          Ringkasan Produksi
        </h2>
        {monthLabel ? <span className="text-xs text-text-secondary">{monthLabel}</span> : null}
      </div>

      <Card className="flex flex-1 flex-col justify-between gap-5 p-5">
        <TargetProgress divisionLabel="Manual" target={manual} />
        <div className="border-t border-border" aria-hidden="true" />
        <TargetProgress divisionLabel="Setting Inner" target={settingInner} />
      </Card>
    </section>
  );
}

export default DashboardProductionTargets;
