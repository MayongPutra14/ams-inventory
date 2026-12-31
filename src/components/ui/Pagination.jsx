import { IconChevronLeft, IconChevronRight } from "@/components/icons";
import { cn } from "@/utils/cn";

/**
 * Pagination for API meta shape: { page, limit, totalItems, totalPages }.
 * Controlled via `meta` + `onPageChange(nextPage)`.
 */
export function Pagination({ meta, onPageChange, disabled = false, className }) {
  if (!meta || !meta.totalPages || meta.totalPages <= 1) return null;

  const { page, totalPages } = meta;

  const pages = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, page + 2);
  for (let current = start; current <= end; current += 1) pages.push(current);

  const buttonClass =
    "inline-flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50";

  return (
    <nav aria-label="Navigasi halaman" className={cn("flex items-center justify-end gap-1", className)}>
      <button
        type="button"
        className={buttonClass}
        disabled={disabled || page <= 1}
        onClick={() => onPageChange?.(page - 1)}
        aria-label="Halaman sebelumnya"
      >
        <IconChevronLeft className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">Sebelumnya</span>
      </button>
      {pages.map((current) => (
        <button
          key={current}
          type="button"
          className={cn(buttonClass, current === page && "bg-primary text-primary-foreground hover:bg-primary/90")}
          disabled={disabled}
          aria-label={`Halaman ${current}`}
          aria-current={current === page ? "page" : undefined}
          onClick={() => onPageChange?.(current)}
        >
          {current}
        </button>
      ))}
      <button
        type="button"
        className={buttonClass}
        disabled={disabled || page >= totalPages}
        onClick={() => onPageChange?.(page + 1)}
        aria-label="Halaman berikutnya"
      >
        <span className="hidden sm:inline">Berikutnya</span>
        <IconChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
}

export default Pagination;
