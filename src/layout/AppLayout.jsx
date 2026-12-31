import { useState } from "react";
import { Outlet } from "react-router";
import AppSidebar from "@/components/AppSidebar";
import AppHeader from "@/components/AppHeader";
import { PageContainer } from "./PageContainer";
import { cn } from "@/utils/cn";

/** Authenticated app shell: sidebar + header + 98%/95% content container. */
function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <AppSidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} collapsed={collapsed} />

      <div className={cn("flex min-h-screen flex-col transition-[padding] duration-200 md:pl-20", collapsed ? "lg:pl-20" : "lg:pl-64")}>
        <AppHeader
          onMenuClick={() => setMobileOpen(true)}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((prev) => !prev)}
        />
        <main className="flex-1">
          <PageContainer className="py-6">
            <Outlet />
          </PageContainer>
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
