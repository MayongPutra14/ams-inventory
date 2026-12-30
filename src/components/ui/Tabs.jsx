import { createContext, useCallback, useContext, useRef } from "react";
import { cn } from "@/utils/cn";

const TabsContext = createContext({ value: undefined, onValueChange: () => {} });

/** Controlled tabs with arrow-key navigation between triggers. */
export function Tabs({ value, onValueChange, children, className }) {
  return (
    <TabsContext.Provider value={{ value, onValueChange }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  );
}

export function TabsList({ className, children }) {
  const listRef = useRef(null);

  const onKeyDown = useCallback((event) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const items = Array.from(listRef.current?.querySelectorAll('[role="tab"]:not(:disabled)') ?? []);
    const index = items.indexOf(document.activeElement);
    if (index === -1) return;
    const next = event.key === "ArrowRight" ? (index + 1) % items.length : (index - 1 + items.length) % items.length;
    items[next]?.focus();
    items[next]?.click();
  }, []);

  return (
    <div
      ref={listRef}
      role="tablist"
      onKeyDown={onKeyDown}
      className={cn("inline-flex items-center gap-1 border-b border-border", className)}
    >
      {children}
    </div>
  );
}

export function TabsTrigger({ value, className, children, ...props }) {
  const { value: activeValue, onValueChange } = useContext(TabsContext);
  const selected = activeValue === value;

  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      tabIndex={selected ? 0 : -1}
      onClick={() => onValueChange?.(value)}
      className={cn(
        "-mb-px border-b-2 px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        "disabled:pointer-events-none disabled:opacity-50",
        selected
          ? "border-primary text-primary"
          : "border-transparent text-muted-foreground hover:text-foreground",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function TabsContent({ value, className, children, ...props }) {
  const { value: activeValue } = useContext(TabsContext);
  if (activeValue !== value) return null;
  return (
    <div role="tabpanel" className={cn("pt-4", className)} {...props}>
      {children}
    </div>
  );
}

export default Tabs;
