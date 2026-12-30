import {
  LayoutDashboard,
  Users,
  ClipboardCheck,
  Factory,
  Package,
  ArrowDownToLine,
  Truck,
  Wrench,
  ClipboardList,
  Boxes,
  Layers,
  GitBranch,
  AlertTriangle,
  Car,
  FileBarChart,
  X,
} from "lucide-react";

import logo from "../assets/images/ams-logo.webp";
import "./AppSidebar.css";

const menuGroups = [
  {
    title: "UTAMA",
    items: [
      { label: "Dashboard", icon: LayoutDashboard },
    ],
  },
  {
    title: "KARYAWAN & ABSENSI",
    items: [
      { label: "Data Karyawan", icon: Users },
      { label: "Absensi Harian", icon: ClipboardCheck },
    ],
  },
  {
    title: "PRODUKSI",
    items: [
      { label: "Laporan Produksi Per Jam", icon: Factory },
      { label: "Laporan Produksi Harian", icon: ClipboardList },
      { label: "Target Produksi Bulanan", icon: FileBarChart },
    ],
  },
  {
    title: "GUDANG & LOGISTIK",
    items: [
      { label: "Daftar Stok & Pergerakan Barang", icon: Package },
      { label: "Barang Masuk", icon: ArrowDownToLine },
      { label: "Surat Jalan & Barang Keluar", icon: Truck },
      { label: "Manajemen Repair", icon: Wrench },
      { label: "Stock Opname", icon: ClipboardList },
    ],
  },
  {
    title: "MASTER DATA",
    items: [
      { label: "Master Barang", icon: Boxes },
      { label: "Master Menu & LOT", icon: Layers },
      { label: "Master Divisi & Proses", icon: GitBranch },
      { label: "Master Jenis Cacat", icon: AlertTriangle },
      { label: "Master Sopir & Kendaraan", icon: Car },
    ],
  },
  {
    title: "LAPORAN",
    items: [
      { label: "Laporan", icon: FileBarChart },
    ],
  },
];

function AppSidebar({
  activePage,
  onNavigate,
  isOpen,
  onClose,
}) {
  return (
    <>
      {isOpen && (
        <div
          className="sidebar-overlay"
          onClick={onClose}
        />
      )}

      <aside className={`app-sidebar ${isOpen ? "sidebar-open" : ""}`}>

        {/* Brand */}
        <div className="sidebar-brand">
          <div className="sidebar-brand-logo">
            <img src={logo} alt="PT AMS" />
          </div>

          <div className="sidebar-brand-text">
            <h2>PT. AMS</h2>
            <p>Sistem Operasional</p>
          </div>

          <button
            className="sidebar-close"
            onClick={onClose}
            aria-label="Tutup menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="sidebar-navigation">
          {menuGroups.map((group) => (
            <div className="sidebar-group" key={group.title}>

              <p className="sidebar-group-title">
                {group.title}
              </p>

              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.label;

                return (
                  <button
                    key={item.label}
                    className={`sidebar-menu-item ${
                      active ? "active" : ""
                    }`}
                    onClick={() => {
                      onNavigate(item.label);
                      onClose();
                    }}
                  >
                    <Icon size={18} strokeWidth={1.8} />

                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="sidebar-footer">
          <div className="sidebar-footer-indicator" />
          <span>Sistem Operasional PT AMS</span>
        </div>
      </aside>
    </>
  );
}

export default AppSidebar;