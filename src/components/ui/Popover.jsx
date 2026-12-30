import { useEffect, useRef } from "react";
import { cn } from "@/utils/cn";

/** Controlled popover panel anchored to a relative wrapper; Escape/outside-click closes. */
export function Popover({ open, onOpenChange, trigger, children, className, align = "start" }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") onOpenChange?.(false);
    };
    const onPointer = (event) => {
      if (ref.current && !ref.current.contains(event.target)) onOpenChange?.(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [open, onOpenChange]);

  return (
    <div ref={ref} className="relative inline-block">
      <div onClick={() => onOpenChange?.(!open)} className="cursor-pointer">
        {trigger}
      </div>
      {open ? (
        <div
          className={cn(
            "absolute z-40 mt-2 w-64 rounded-lg border border-border bg-popover p-4 text-popover-foreground shadow-popover",
            align === "end" ? "right-0" : "left-0",
            className,
          )}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}

export default Popover;
