import { Label } from "@/components/ui/Label";
import { cn } from "@/utils/cn";

/**
 * Form wrapper: label + required marker + help text + validation message.
 * `error` accepts a string or a react-hook-form error object ({ message }).
 * Pass the same `id` to the control so label/error associations stay in sync.
 */
export function FormField({ id, label, required = false, helpText, error, className, children }) {
  const errorMessage = typeof error === "string" ? error : error?.message;
  const errorId = id && errorMessage ? `${id}-error` : undefined;
  const helpId = id && helpText && !errorMessage ? `${id}-help` : undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label ? (
        <Label htmlFor={id} required={required}>
          {label}
        </Label>
      ) : null}
      {children}
      {errorMessage ? (
        <p id={errorId} role="alert" className="text-xs text-destructive">
          {errorMessage}
        </p>
      ) : helpText ? (
        <p id={helpId} className="text-xs text-muted-foreground">
          {helpText}
        </p>
      ) : null}
    </div>
  );
}

export default FormField;
