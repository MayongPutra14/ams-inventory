import { useState } from "react";
import { useLocation } from "react-router";
import {
  IconChevronDown,
  IconLogOut,
  IconMenu,
  IconPanelLeftClose,
  IconPanelLeftOpen,
  IconUserRound,
} from "@/components/icons";
import { useAuth } from "@/context/AuthContext";
import { getPageTitle } from "@/layout/appNavigation";
import { Dropdown, DropdownContent, DropdownItem, DropdownTrigger } from "@/components/ui/Dropdown";
import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";
import { cn } from "@/utils/cn";

/** Minimal header: mobile menu trigger, collapse toggle, page title, account menu. */
function AppHeader({ onMenuClick, collapsed, onToggleCollapse }) {
  const { pathname } = useLocation();
  const { user, signOut } = useAuth();
  const [accountOpen, setAccountOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const displayName = user?.name || "Super Admin";
  const displayEmail = user?.email || "";

  const handleLogout = async () => {
    setLoggingOut(true);
    await signOut();
    setLoggingOut(false);
    setConfirmLogout(false);
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-border bg-surface px-4 py-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Buka menu navigasi"
          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
        >
          <IconMenu className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
          aria-expanded={!collapsed}
          className="hidden h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:inline-flex"
        >
          {collapsed ? (
            <IconPanelLeftOpen className="h-5 w-5" aria-hidden="true" />
          ) : (
            <IconPanelLeftClose className="h-5 w-5" aria-hidden="true" />
          )}
        </button>

        <h1 className="min-w-0 flex-1 truncate text-base font-semibold text-foreground">
          {getPageTitle(pathname)}
        </h1>

        <Dropdown open={accountOpen} onOpenChange={setAccountOpen}>
          <DropdownTrigger>
            <button
              type="button"
              aria-expanded={accountOpen}
              aria-label="Menu akun Super Admin"
              className="flex items-center gap-2 rounded-md px-2 py-1.5 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                <IconUserRound className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-sm leading-tight font-medium text-foreground">{displayName}</span>
                {displayEmail ? (
                  <span className="block text-xs leading-tight text-muted-foreground">{displayEmail}</span>
                ) : null}
              </span>
              <IconChevronDown
                className={cn("h-4 w-4 text-muted-foreground transition-transform duration-150", accountOpen && "rotate-180")}
                aria-hidden="true"
              />
            </button>
          </DropdownTrigger>
          <DropdownContent align="end" className="w-56">
            <div className="border-b border-border px-3 py-2">
              <p className="text-sm font-medium text-foreground">{displayName}</p>
              {displayEmail ? <p className="text-xs text-muted-foreground">{displayEmail}</p> : null}
              <p className="text-xs text-muted-foreground">Super Admin</p>
            </div>
            <DropdownItem
              onSelect={() => {
                setAccountOpen(false);
                setConfirmLogout(true);
              }}
            >
              <IconLogOut className="h-4 w-4" aria-hidden="true" />
              Logout
            </DropdownItem>
          </DropdownContent>
        </Dropdown>
      </header>

      <ConfirmationDialog
        open={confirmLogout}
        onOpenChange={setConfirmLogout}
        title="Logout dari aplikasi?"
        description="Sesi Anda akan diakhiri dan Anda diarahkan kembali ke halaman login."
        confirmLabel="Ya, logout"
        loading={loggingOut}
        onConfirm={handleLogout}
      />
    </>
  );
}

export default AppHeader;
