import {
  ArrowDownToLine,
  ArrowUpFromLine,
  CalendarCheck,
  ClipboardCheck,
  ClipboardList,
  Factory,
  FileText,
  Layers,
  LayoutDashboard,
  Package,
  Target,
  Truck,
  Undo2,
  Users,
  Warehouse,
  Wrench,
} from "lucide-react";

/** Grouped sidebar navigation with route paths (Indonesian labels). */
export const navigationGroups = [
  {
    title: "Utama",
    items: [{ label: "Dashboard", path: "/dashboard", icon: LayoutDashboard }],
  },
  {
    title: "Karyawan & Absensi",
    items: [
      { label: "Data Karyawan", path: "/employees", icon: Users },
      { label: "Absensi Harian", path: "/attendance", icon: CalendarCheck },
    ],
  },
  {
    title: "Produksi",
    items: [
      { label: "Produksi Per Jam", path: "/production/hourly", icon: Factory },
      { label: "Produksi Per Hari", path: "/production/daily", icon: ClipboardList },
      { label: "Target Bulanan", path: "/production/targets", icon: Target },
    ],
  },
  {
    title: "Inventory",
    items: [
      { label: "Barang Masuk", path: "/inventory/incoming", icon: ArrowDownToLine },
      { label: "Barang Keluar", path: "/inventory/outgoing", icon: ArrowUpFromLine },
      { label: "Retur dari HWI", path: "/inventory/returns", icon: Undo2 },
      { label: "Daftar Stok", path: "/inventory/items", icon: Package },
      { label: "Menu & LOT", path: "/inventory/menus-lots", icon: Layers },
      { label: "Repair", path: "/inventory/repair", icon: Wrench },
      { label: "Stock Opname", path: "/inventory/stock-opname", icon: ClipboardCheck },
    ],
  },
  {
    title: "Surat Jalan",
    items: [
      { label: "Surat Jalan HWI", path: "/delivery-notes/hwi", icon: FileText },
      { label: "Surat Jalan AMS", path: "/delivery-notes/ams", icon: Truck },
    ],
  },
  {
    title: "Master Data & Laporan",
    items: [
      { label: "Master Data", path: "/master-data", icon: Warehouse },
      { label: "Laporan", path: "/reports", icon: ClipboardList },
    ],
  },
];

const flatItems = navigationGroups.flatMap((group) => group.items);

/** Page title for the header, derived from the longest matching nav path. */
export function getPageTitle(pathname) {
  const match = flatItems
    .filter((item) => pathname === item.path || pathname.startsWith(`${item.path}/`))
    .sort((a, b) => b.path.length - a.path.length)[0];
  return match?.label ?? "PT AMS";
}

export function isNavItemActive(pathname, path) {
  return pathname === path || pathname.startsWith(`${path}/`);
}
