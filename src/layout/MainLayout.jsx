
import { useState } from "react";

import AppSidebar from "../components/AppSidebar";
import AppHeader from "../components/AppHeader";

import Dashboard from "../pages/dashboard/Dashboard";

import Employees, {
  initialEmployees,
} from "../pages/employee-attendance/employees/Employees";

import Attendance from "../pages/employee-attendance/attendance/Attendance";

import HourlyProduction, {
  initialProductionReports,
} from "../pages/production/hourly/HourlyProduction";

import DailyProduction from "../pages/production/daily/DailyProduction";

import MonthlyTarget from "../pages/production/monthly-target/MonthlyTarget";

import "./MainLayout.css";

function MainLayout() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [employees, setEmployees] = useState(initialEmployees);
  const [attendance, setAttendance] = useState({});

  const [productionReports, setProductionReports] = useState(
    initialProductionReports
  );

  const [dailyProductionReports, setDailyProductionReports] = useState([]);

  const handleNavigate = (page) => {
    setActivePage(page);
    setSidebarOpen(false);
  };

  return (
    <div className="app-layout">
      <AppSidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="app-main">
        <AppHeader
          title={activePage}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="app-content">
          {activePage === "Dashboard" && (
            <>
              <div className="page-heading">
                <div>
                  <h2>Dashboard</h2>
                  <p>Ringkasan Operasional PT AMS</p>
                </div>
              </div>

              <Dashboard
                employees={employees}
                attendance={attendance}
              />
            </>
          )}

          {activePage === "Data Karyawan" && (
            <Employees
              employees={employees}
              setEmployees={setEmployees}
            />
          )}

          {activePage === "Absensi Harian" && (
            <Attendance
              employees={employees}
              attendance={attendance}
              setAttendance={setAttendance}
            />
          )}

          {activePage === "Laporan Produksi Per Jam" && (
            <HourlyProduction
              employees={employees}
              attendance={attendance}
              reports={productionReports}
              setReports={setProductionReports}
            />
          )}

          {activePage === "Laporan Produksi Harian" && (
            <DailyProduction
              reports={dailyProductionReports}
              setReports={setDailyProductionReports}
            />
          )}

          {activePage === "Target Produksi Bulanan" && (
            <MonthlyTarget
              reports={dailyProductionReports}
            />
          )}

          {activePage !== "Dashboard" &&
            activePage !== "Data Karyawan" &&
            activePage !== "Absensi Harian" &&
            activePage !== "Laporan Produksi Per Jam" &&
            activePage !== "Laporan Produksi Harian" &&
            activePage !== "Target Produksi Bulanan" && (
              <section className="page-placeholder">
                <h2>{activePage}</h2>
                <p>
                  Halaman {activePage} akan dibuat pada tahap berikutnya.
                </p>
              </section>
            )}
        </main>
      </div>
    </div>
  );
}

export default MainLayout;
