import { NavLink, useLocation } from "react-router";
import { X } from "lucide-react";
import logo from "@/assets/images/ams-logo.webp";
import { navigationGroups, isNavItemActive } from "@/layout/appNavigation";
import { cn } from "@/utils/cn";

/**
 * App sidebar: drawer on mobile, icon rail on tablet, full (collapsible to
 * rail) on desktop. Layout-only: grouped NavLinks with indigo active state.
 */
function AppSidebar({ mobileOpen = false, onClose, collapsed = false }) {
  const { pathname } = useLocation();
  const labelClass = collapsed ? "md:hidden" : "md:hidden lg:inline";
  const groupTitleClass = collapsed ? "md:hidden" : "md:hidden lg:block";

  return (
    <>
      {mobileOpen ? (
        <button
          type="button"
          aria-label="Tutup menu navigasi"
          className="fixed inset-0 z-40 cursor-default bg-slate-900/50 md:hidden"
          onClick={onClose}
        />
      ) : null}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-surface transition-transform duration-200 md:w-20",
          collapsed ? "lg:w-20" : "lg:w-64",
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        )}
      >
        {/* Brand */}
        <div className="flex items-center gap-3 border-b border-border px-4 py-4">
          <img src={logo} alt="Logo PT AMS" className="h-10 w-10 shrink-0 rounded-md object-contain" />
          <div className={cn("min-w-0 flex-1", labelClass)}>
            <p className="truncate text-sm font-semibold text-foreground">PT AMS</p>
            <p className="truncate text-xs text-muted-foreground">Sistem Operasional</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation */}
        <nav aria-label="Navigasi utama" className="flex-1 space-y-4 overflow-y-auto px-2 py-4">
          {navigationGroups.map((group) => (
            <div key={group.title}>
              <p className={cn("px-3 pb-1 text-xs font-semibold tracking-wide text-text-muted uppercase", groupTitleClass)}>
                {group.title}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isNavItemActive(pathname, item.path);
                  return (
                    <li key={item.path}>
                      <NavLink
                        to={item.path}
                        title={item.label}
                        aria-current={active ? "page" : undefined}
                        onClick={onClose}
                        className={cn(
                          "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors duration-150",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          active
                            ? "bg-primary/10 font-medium text-primary"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground",
                        )}
                      >
                        <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                        <span className={cn("truncate", labelClass)}>{item.label}</span>
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="border-t border-border px-4 py-3">
          <p className={cn("truncate text-xs text-text-muted", labelClass)}>Sistem Operasional PT AMS</p>
        </div>
      </aside>
    </>
  );
}

export default AppSidebar;
