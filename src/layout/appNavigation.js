import {
  IconArrowDownToLine,
  IconArrowUpFromLine,
  IconCalendarCheck,
  IconClipboardCheck,
  IconClipboardList,
  IconFactory,
  IconFileText,
  IconLayers,
  IconLayoutDashboard,
  IconPackage,
  IconTarget,
  IconTruck,
  IconUndo2,
  IconUsers,
  IconWarehouse,
  IconWrench,
} from "../components/icons";

/** Grouped sidebar navigation with route paths (Indonesian labels). */
export const navigationGroups = [
  {
    title: "Utama",
    items: [
      { label: "Dashboard", path: "/dashboard", icon: IconLayoutDashboard },
    ],
  },
  {
    title: "Karyawan & Absensi",
    items: [
      { label: "Data Karyawan", path: "/employees", icon: IconUsers },
      { label: "Absensi Harian", path: "/attendance", icon: IconCalendarCheck },
    ],
  },
  {
    title: "Produksi",
    items: [
      {
        label: "Produksi Per Jam",
        path: "/production/hourly",
        icon: IconFactory,
      },
      {
        label: "Produksi Per Hari",
        path: "/production/daily",
        icon: IconClipboardList,
      },
      {
        label: "Target Bulanan",
        path: "/production/targets",
        icon: IconTarget,
      },
    ],
  },
  {
    title: "Inventory",
    items: [
      {
        label: "Barang Masuk",
        path: "/inventory/incoming",
        icon: IconArrowDownToLine,
      },
      {
        label: "Barang Keluar",
        path: "/inventory/outgoing",
        icon: IconArrowUpFromLine,
      },
      { label: "Retur dari HWI", path: "/inventory/returns", icon: IconUndo2 },
      { label: "Daftar Stok", path: "/inventory/items", icon: IconPackage },
      { label: "Menu & LOT", path: "/inventory/menus-lots", icon: IconLayers },
      { label: "Repair", path: "/inventory/repair", icon: IconWrench },
      {
        label: "Stock Opname",
        path: "/inventory/stock-opname",
        icon: IconClipboardCheck,
      },
    ],
  },
  {
    title: "Surat Jalan",
    items: [
      {
        label: "Surat Jalan HWI",
        path: "/delivery-notes/hwi",
        icon: IconFileText,
      },
      {
        label: "Surat Jalan AMS",
        path: "/delivery-notes/ams",
        icon: IconTruck,
      },
    ],
  },
  {
    title: "Master Data & Laporan",
    items: [
      { label: "Master Data", path: "/master-data", icon: IconWarehouse },
      { label: "Laporan", path: "/reports", icon: IconClipboardList },
    ],
  },
];

const flatItems = navigationGroups.flatMap((group) => group.items);

/** Page title for the header, derived from the longest matching nav path. */
export function getPageTitle(pathname) {
  const match = flatItems
    .filter(
      (item) => pathname === item.path || pathname.startsWith(`${item.path}/`),
    )
    .sort((a, b) => b.path.length - a.path.length)[0];
  return match?.label ?? "PT AMS";
}

export function isNavItemActive(pathname, path) {
  return pathname === path || pathname.startsWith(`${path}/`);
}
