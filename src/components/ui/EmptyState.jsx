import { IconInbox } from "@/components/icons";
import { cn } from "@/utils/cn";

/** Calm empty state: icon + concise Indonesian message + optional action. */
export function EmptyState({ icon: Icon = IconInbox, title, description, action, className }) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-2 px-4 py-10 text-center", className)}>
      <Icon className="h-8 w-8 text-text-muted" aria-hidden="true" />
      {title ? <p className="text-sm font-medium text-foreground">{title}</p> : null}
      {description ? <p className="max-w-sm text-sm text-muted-foreground">{description}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

export default EmptyState;
