import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatDashboardChartDate, formatDashboardNumber } from "./dashboardUtils";

// Concrete colors for recharts, matching the --primary and --brand-coral tokens.
const PRIMARY_COLOR = "#595BB7";
const CORAL_COLOR = "#F25664";
const BORDER_COLOR = "#E2E8F0";
const MUTED_COLOR = "#64748B";

/** Daily production (Final reports only) bar chart from `productionChart`. */
export function DashboardProductionChart({ chartData = [], chartDays }) {
  const hasData = Array.isArray(chartData) && chartData.length > 0;

  return (
    <section aria-labelledby="dashboard-chart-heading">
      <Card>
        <CardHeader>
          <CardTitle id="dashboard-chart-heading">Grafik Produksi Harian</CardTitle>
          <CardDescription>
            Total produksi dan NG per hari dari laporan produksi berstatus Final
            {chartDays ? ` (${formatDashboardNumber(chartDays)} hari terakhir)` : ""}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!hasData ? (
            <EmptyState
              title="Belum ada produksi final"
              description="Tidak ada laporan produksi harian berstatus Final pada rentang tanggal yang dipilih."
            />
          ) : (
            <figure
              role="img"
              aria-label={`Grafik batang produksi harian: ${chartData.length} hari dengan data produksi final.`}
            >
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
                    <CartesianGrid stroke={BORDER_COLOR} strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="productionDate"
                      tickFormatter={formatDashboardChartDate}
                      tick={{ fill: MUTED_COLOR, fontSize: 12 }}
                      axisLine={{ stroke: BORDER_COLOR }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: MUTED_COLOR, fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      width={48}
                      tickFormatter={(value) => formatDashboardNumber(value)}
                    />
                    <Tooltip
                      formatter={(value, name) => [formatDashboardNumber(value), name]}
                      labelFormatter={(label) => formatDashboardChartDate(label)}
                      cursor={{ fill: "rgba(89, 91, 183, 0.08)" }}
                    />
                    <Legend formatter={(value) => value} />
                    <Bar dataKey="totalProduction" name="Total Produksi" fill={PRIMARY_COLOR} radius={[4, 4, 0, 0]} />
                    <Bar dataKey="totalNg" name="Total NG" fill={CORAL_COLOR} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <figcaption className="sr-only">
                {chartData.map((point) => (
                  <span key={point.productionDate}>
                    {formatDashboardChartDate(point.productionDate)}: produksi{" "}
                    {formatDashboardNumber(point.totalProduction)}, NG {formatDashboardNumber(point.totalNg)}.{" "}
                  </span>
                ))}
              </figcaption>
            </figure>
          )}
        </CardContent>
      </Card>
    </section>
  );
}

export default DashboardProductionChart;
