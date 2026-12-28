import {
  Users,
  UserCheck,
  Factory,
  Package,
  Clock3,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  ArrowUpRight,
  CalendarDays,
} from "lucide-react";

import "./Dashboard.css";

const summaryCards = [
  {
    title: "Total Karyawan",
    value: "0",
    description: "Karyawan terdaftar",
    icon: Users,
    color: "purple",
  },
  {
    title: "Kehadiran Hari Ini",
    value: "0",
    description: "Hadir dari 0 karyawan",
    extra: "0,0%",
    icon: UserCheck,
    color: "green",
  },
  {
    title: "Total Produksi Hari Ini",
    value: "4.860",
    unit: "pcs",
    description: "Akumulasi produksi hari ini",
    icon: Factory,
    color: "blue",
  },
  {
    title: "Total Stok Barang",
    value: "28.450",
    description: "Saldo persediaan aktif",
    icon: Package,
    color: "orange",
  },
];

const stockItems = [
  { name: "Material", value: "12.400", unit: "kg", color: "indigo" },
  { name: "WIP", value: "3.150", unit: "pcs", color: "blue" },
  { name: "Finished Goods", value: "11.820", unit: "pcs", color: "green" },
  { name: "NG", value: "420", unit: "pcs", color: "red" },
  { name: "Repair", value: "660", unit: "pcs", color: "orange" },
];

const productionItems = [
  {
    name: "Manual Division",
    today: "2.640 pcs",
    target: "65.000 pcs",
    progress: 78.4,
    color: "blue",
  },
  {
    name: "Setting Inner Division",
    today: "2.220 pcs",
    target: "52.000 pcs",
    progress: 82.1,
    color: "green",
  },
];

const activities = [
  {
    activity: "Penerimaan barang dari PT HWI",
    reference: "GRN-2026-0412",
    time: "26 Des, 09:42",
    status: "Selesai",
  },
  {
    activity: "Laporan produksi harian dikirim",
    reference: "PRD-2026-1226",
    time: "26 Des, 09:15",
    status: "Terverifikasi",
  },
  {
    activity: "Pembaruan stok gudang Material",
    reference: "STK-8821",
    time: "26 Des, 08:50",
    status: "Diperbarui",
  },
  {
    activity: "Surat jalan dibuat untuk PT Mitra Jaya",
    reference: "SJ-2026-0891",
    time: "26 Des, 08:20",
    status: "Menunggu",
  },
  {
    activity: "Konfirmasi pengiriman barang keluar",
    reference: "SJ-2026-0889",
    time: "25 Des, 16:45",
    status: "Terkirim",
  },
  {
    activity: "Stock opname Gudang B selesai",
    reference: "SO-2026-019",
    time: "25 Des, 15:10",
    status: "Selesai",
  },
];

const stockAlerts = [
  {
    name: "Plat Baja 2.0mm",
    stock: "180 kg",
    minimum: "250 kg",
    status: "Kritis",
  },
  {
    name: "Karet Seal Inner A12",
    stock: "450 pcs",
    minimum: "500 pcs",
    status: "Menipis",
  },
  {
    name: "Baut Flange M8",
    stock: "1.200 pcs",
    minimum: "1.500 pcs",
    status: "Menipis",
  },
  {
    name: "Karton Box Tipe-C",
    stock: "95 lbr",
    minimum: "150 lbr",
    status: "Kritis",
  },
];

function SectionHeader({ title, subtitle }) {
  return (
    <div className="dashboard-section-header">
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
    </div>
  );
}

function SummaryCard({ item }) {
  const Icon = item.icon;

  return (
    <div className={`summary-card summary-${item.color}`}>
      <div className="summary-card-top">
        <span>{item.title}</span>
        <div className="summary-icon">
          <Icon size={20} />
        </div>
      </div>

      <div className="summary-value-row">
        <h3>{item.value}</h3>
        {item.unit && <span className="summary-unit">{item.unit}</span>}
        {item.extra && (
          <span className="summary-extra">{item.extra}</span>
        )}
      </div>

      <p>{item.description}</p>
    </div>
  );
}

function StockCard({ item }) {
  return (
    <div className="stock-card">
      <div className={`stock-indicator ${item.color}`} />
      <div className="stock-card-content">
        <p className="stock-name">{item.name}</p>
        <div className="stock-value">
          <strong>{item.value}</strong>
          <span>{item.unit}</span>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const statusClass = status.toLowerCase().replaceAll(" ", "-");

  return (
    <span className={`status-badge ${statusClass}`}>
      {status}
    </span>
  );
}

function Dashboard({ employees = [], attendance = {} }) {
  const totalEmployees = employees.length;

  const attendanceToday = employees.filter(
    (employee) => attendance[employee.id] === "Hadir"
  ).length;

  const attendancePercentage =
    totalEmployees > 0
      ? ((attendanceToday / totalEmployees) * 100).toFixed(1)
      : "0.0";

  const dashboardSummaryCards = summaryCards.map((item) => {
    if (item.title === "Total Karyawan") {
      return {
        ...item,
        value: totalEmployees.toLocaleString("id-ID"),
      };
    }

    if (item.title === "Kehadiran Hari Ini") {
      return {
        ...item,
        value: attendanceToday.toLocaleString("id-ID"),
        description: `Hadir dari ${totalEmployees.toLocaleString("id-ID")} karyawan`,
        extra: `${attendancePercentage.replace(".", ",")}%`,
      };
    }

    return item;
  });

  const currentDate = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="dashboard-page">
      {/* Sambutan dan tanggal */}
      <div className="dashboard-welcome">
        <div className="dashboard-welcome-text">
          <span className="dashboard-eyebrow">OVERVIEW</span>
          <h1>Selamat Datang, Super Admin</h1>
          <p>
            Berikut ringkasan aktivitas operasional PT AMS hari ini.
          </p>
        </div>

        <div className="dashboard-date">
          <CalendarDays size={17} />
          <span>{currentDate}</span>
        </div>
      </div>

      {/* Statistik utama */}
      <section className="summary-grid">
        {dashboardSummaryCards.map((item) => (
          <SummaryCard key={item.title} item={item} />
        ))}
      </section>

      {/* Ringkasan persediaan */}
      <section className="dashboard-panel">
        <SectionHeader
          title="Ringkasan Persediaan"
          subtitle="Jumlah stok berdasarkan kategori utama"
        />

        <div className="stock-grid">
          {stockItems.map((item) => (
            <StockCard key={item.name} item={item} />
          ))}
        </div>
      </section>

      {/* Ringkasan produksi */}
      <section className="dashboard-panel">
        <SectionHeader
          title="Ringkasan Produksi"
          subtitle="Pencapaian produksi berdasarkan divisi · Desember 2026"
        />

        <div className="production-list">
          {productionItems.map((item) => (
            <div className="production-item" key={item.name}>
              <div className="production-info">
                <div>
                  <h3>{item.name}</h3>
                  <p>
                    Hari ini: <strong>{item.today}</strong>
                    <span className="production-separator">·</span>
                    Target bulanan: {item.target}
                  </p>
                </div>

                <div className="production-percentage">
                  <strong>{item.progress}%</strong>
                  <span>Tercapai</span>
                </div>
              </div>

              <div className="progress-track">
                <div
                  className={`progress-fill ${item.color}`}
                  style={{ width: `${item.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Aktivitas terbaru */}
      <section className="dashboard-panel">
        <SectionHeader
          title="Aktivitas Terbaru"
          subtitle="6 transaksi operasional terakhir"
        />

        <div className="dashboard-table-wrapper">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Aktivitas</th>
                <th>Referensi</th>
                <th>Waktu</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {activities.map((item) => (
                <tr key={item.reference}>
                  <td className="activity-name">{item.activity}</td>
                  <td className="reference-text">{item.reference}</td>
                  <td>{item.time}</td>
                  <td>
                    <StatusBadge status={item.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Peringatan stok */}
      <section className="dashboard-panel">
        <div className="stock-alert-heading">
          <div>
            <SectionHeader
              title="Perhatian Stok"
              subtitle="Barang yang perlu diperhatikan"
            />
          </div>
          <div className="stock-alert-count">
            <AlertTriangle size={15} />
            <span>{stockAlerts.length} Item</span>
          </div>
        </div>

        <div className="dashboard-table-wrapper">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Nama Barang</th>
                <th>Stok Saat Ini</th>
                <th>Stok Minimum</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {stockAlerts.map((item) => (
                <tr key={item.name}>
                  <td className="activity-name">{item.name}</td>
                  <td>{item.stock}</td>
                  <td>{item.minimum}</td>
                  <td>
                    <StatusBadge status={item.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
