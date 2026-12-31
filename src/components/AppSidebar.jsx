import { NavLink, useLocation } from "react-router";
import { IconX } from "@/components/icons";
import logo from "@/assets/images/ams-logo.webp";
import { navigationGroups, isNavItemActive } from "@/layout/appNavigation";
import { cn } from "@/utils/cn";

/**
 * App sidebar styled after the dashboard mockup: black brand surface, h-16
 * brand header, grouped white/80 links with solid indigo active state.
 * Responsive behavior preserved: drawer on mobile, icon rail on tablet,
 * full (collapsible to rail) on desktop.
 */
function AppSidebar({ mobileOpen = false, onClose, collapsed = false }) {
  const { pathname } = useLocation();
  const labelClass = collapsed ? "md:hidden" : "md:hidden lg:inline";
  const groupTitleClass = collapsed ? "md:hidden" : "md:hidden lg:block";
  const railJustify = collapsed ? "md:justify-center lg:justify-center" : "md:justify-center lg:justify-start";

  return (
    <>
      {mobileOpen ? (
        <button
          type="button"
          aria-label="Tutup menu navigasi"
          className="fixed inset-0 z-40 cursor-default bg-brand-black/40 md:hidden"
          onClick={onClose}
        />
      ) : null}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-brand-black bg-brand-black text-white transition-transform duration-200 md:w-20",
          collapsed ? "lg:w-20" : "lg:w-64",
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        )}
      >
        {/* Brand */}
        <div
          className={cn(
            "flex h-16 shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4",
            railJustify,
          )}
        >
          <div className="flex min-w-0 items-center gap-3 ">
            <img src={logo} alt="Logo PT AMS" className="h-8 w-auto shrink-0 object-contain" />
            <div className={cn("min-w-0 flex-col", labelClass === "md:hidden" ? "flex md:hidden" : "flex md:hidden lg:flex")}>
              <span className="truncate text-base leading-tight font-semibold text-white">PT. AMS</span>
              <span className="truncate text-xs text-white/70">Sistem Operasional</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu navigasi"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/20 bg-brand-black text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none md:hidden"
          >
            <IconX className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation */}
        <nav
          aria-label="Navigasi Utama"
          className="sidebar-scroll flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4"
        >
          {navigationGroups.map((group) => (
            <div key={group.title} className="flex flex-col gap-1">
              <p className={cn("px-3 text-xs font-semibold text-white/50", groupTitleClass)}>{group.title}</p>
              <ul className="flex flex-col gap-1">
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
                          "focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none",
                          railJustify,
                          active
                            ? "bg-primary font-medium text-white"
                            : "text-white/80 hover:bg-white/10 hover:text-white",
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className={cn("truncate", labelClass)}>{item.label}</span>
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}

export default AppSidebar;
