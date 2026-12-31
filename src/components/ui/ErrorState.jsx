import { IconCircleAlert } from "@/components/icons";
import { Button } from "./Button";
import { cn } from "@/utils/cn";

/**
 * Page/table/section error state.
 * `message` should be the Indonesian API envelope message when available.
 */
export function ErrorState({ title = "Terjadi kesalahan", message, onRetry, className }) {
  return (
    <div
      role="alert"
      className={cn("flex flex-col items-center justify-center gap-2 px-4 py-10 text-center", className)}
    >
      <IconCircleAlert className="h-8 w-8 text-destructive" aria-hidden="true" />
      <p className="text-sm font-medium text-foreground">{title}</p>
      {message ? <p className="max-w-sm text-sm text-muted-foreground">{message}</p> : null}
      {onRetry ? (
        <Button variant="outline" size="sm" className="mt-2" onClick={onRetry}>
          Coba lagi
        </Button>
      ) : null}
    </div>
  );
}

export default ErrorState;
