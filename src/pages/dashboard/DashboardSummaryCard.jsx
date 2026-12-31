import { Card } from "@/components/ui/Card";
import { cn } from "@/utils/cn";

/** Summary metric card matching mockup section B (coral top accent). */
export function DashboardSummaryCard({ title, value, description, icon: Icon, iconClassName, badge }) {
  return (
    <Card className="flex h-full flex-col justify-between gap-4 border-t-2 border-t-brand-coral p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-xs font-medium text-text-secondary">{title}</h3>
        {Icon ? (
          <span
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary",
              iconClassName,
            )}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        ) : null}
      </div>
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-baseline gap-2">
          <p className="text-3xl font-semibold text-text-primary tabular-nums">{value}</p>
          {badge}
        </div>
        {description ? <p className="text-xs text-text-secondary">{description}</p> : null}
      </div>
    </Card>
  );
}

export default DashboardSummaryCard;
