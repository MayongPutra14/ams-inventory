import { cn } from "@/utils/cn";
import { EmptyState } from "./EmptyState";
import { ErrorState } from "./ErrorState";
import { TableSkeleton } from "./Skeleton";

/**
 * Table wrapper: zebra rows, horizontal scroll on narrow screens.
 * Accepts API list shape via `items` (and `meta` is rendered by Pagination),
 * plus loading/error/empty props wired to the shared feedback states.
 * Column: { key, label, align?: "left"|"right"|"center", render?: (item) => node, className }
 */
export function DataTable({
  columns = [],
  items = [],
  loading = false,
  error,
  onRetry,
  emptyTitle = "Belum ada data",
  emptyDescription = "Data belum tersedia untuk filter yang dipilih.",
  emptyAction,
  getRowKey = (item, index) => item?.id ?? index,
  caption,
  className,
}) {
  if (loading) return <TableSkeleton columns={Math.max(columns.length, 1)} />;

  if (error) {
    const message = typeof error === "string" ? error : error?.message;
    return <ErrorState message={message} onRetry={onRetry} />;
  }

  return (
    <div className={cn("w-full overflow-x-auto rounded-lg border border-border bg-card shadow-card", className)}>
      <table className="w-full min-w-160 text-sm">
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead>
          <tr className="border-b border-border bg-muted/60">
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn(
                  "px-4 py-3 text-left font-semibold whitespace-nowrap text-foreground",
                  column.align === "right" && "text-right tabular-nums",
                  column.align === "center" && "text-center",
                  column.headerClassName,
                )}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {items.length === 0 ? (
            <tr>
              <td colSpan={Math.max(columns.length, 1)}>
                <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
              </td>
            </tr>
          ) : (
            items.map((item, rowIndex) => (
              <tr
                key={getRowKey(item, rowIndex)}
                className={cn("transition-colors hover:bg-muted/50", rowIndex % 2 === 1 && "bg-surface-muted")}
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cn(
                      "px-4 py-3 text-foreground",
                      column.align === "right" && "text-right tabular-nums",
                      column.align === "center" && "text-center",
                      column.className,
                    )}
                  >
                    {column.render ? column.render(item) : item?.[column.key] ?? "-"}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;
