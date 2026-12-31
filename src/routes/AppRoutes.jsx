import { Navigate, Route, Routes } from "react-router";
import AppLayout from "@/layout/AppLayout";
import { ProtectedRoute, PublicRoute } from "./ProtectedRoute";
import { NotFoundPage, RoutePlaceholderPage } from "./RoutePlaceholderPage";
import { LoginPage } from "@/pages/login/LoginPage";
import { DashboardPage } from "@/pages/dashboard/DashboardPage";
import { EmployeeListPage } from "@/pages/employee-attendance/EmployeeListPage";
import { EmployeeDetailPage } from "@/pages/employee-attendance/EmployeeDetailPage";
import { AttendancePage } from "@/pages/employee-attendance/AttendancePage";

const placeholder = (title, pending = false) => (
  <RoutePlaceholderPage title={title} pending={pending} />
);

/** Routing-first route table (0.6): every MVP path registered up front. */
export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route
        path="/login"
        element={
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        }
      />

      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/employees" element={<EmployeeListPage />} />
        <Route path="/employees/:id" element={<EmployeeDetailPage />} />
        <Route path="/attendance" element={<AttendancePage />} />

        <Route path="/production/hourly" element={placeholder("Produksi Per Jam")} />
        <Route path="/production/hourly/new" element={placeholder("Tambah Produksi Per Jam")} />
        <Route path="/production/hourly/:id" element={placeholder("Detail Produksi Per Jam")} />
        <Route path="/production/daily" element={placeholder("Produksi Per Hari")} />
        <Route path="/production/daily/new" element={placeholder("Tambah Produksi Per Hari")} />
        <Route path="/production/daily/:id" element={placeholder("Detail Produksi Per Hari")} />
        <Route path="/production/targets" element={placeholder("Target Produksi Bulanan")} />
        <Route path="/production/targets/:id" element={placeholder("Detail Target Produksi Bulanan")} />

        {/* Inventory: mockups pending (Phase 6) */}
        <Route path="/inventory/incoming" element={placeholder("Barang Masuk", true)} />
        <Route path="/inventory/outgoing" element={placeholder("Barang Keluar", true)} />
        <Route path="/inventory/returns" element={placeholder("Retur dari HWI", true)} />
        <Route path="/inventory/items" element={placeholder("Daftar Stok", true)} />
        <Route path="/inventory/menus-lots" element={placeholder("Menu & LOT", true)} />
        <Route path="/inventory/repair" element={placeholder("Repair", true)} />
        <Route path="/inventory/stock-opname" element={placeholder("Stock Opname", true)} />

        {/* Delivery notes: mockups pending (Phase 7) */}
        <Route path="/delivery-notes/hwi" element={placeholder("Surat Jalan HWI", true)} />
        <Route path="/delivery-notes/ams" element={placeholder("Surat Jalan AMS", true)} />

        {/* Master data & reports: mockups pending (Phases 5 & 8) */}
        <Route path="/master-data" element={placeholder("Master Data", true)} />
        <Route path="/reports" element={placeholder("Laporan", true)} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default AppRoutes;
