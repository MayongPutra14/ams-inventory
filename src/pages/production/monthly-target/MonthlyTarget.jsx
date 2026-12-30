import { useMemo, useState } from "react";
import {
  ArrowLeft, Plus, CalendarDays, Factory, Eye, Pencil, History,
  Save, Trash2, ChevronRight, TrendingUp, Target, CheckCircle2,
  AlertCircle, Clock3,
} from "lucide-react";
import "./MonthlyTarget.css";

const DIVISIONS = ["Manual", "Setting Inner"];
const MENUS = [
  "Box Packaging A1",
  "Carton Sleeve C4",
  "Partition Insert D3",
  "Inner Tray B2",
];
const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const today = new Date();
const currentYear = today.getFullYear();
const currentMonth = today.getMonth() + 1;

const monthName = (month) => MONTHS[Number(month) - 1] || "-";
const periodKey = (year, month) => `${year}-${String(month).padStart(2, "0")}`;
const formatNumber = (value) => new Intl.NumberFormat("id-ID").format(Number(value) || 0);
const formatPercent = (value) =>
  `${(Number(value) || 0).toLocaleString("id-ID", {
    maximumFractionDigits: 1,
    minimumFractionDigits: 1,
  })}%`;

const emptyDivision = () => ({ menus: [{ menu: "", target: "" }] });
const emptyTarget = (year = currentYear, month = currentMonth) => ({
  key: periodKey(year, month),
  year,
  month,
  divisions: {
    Manual: emptyDivision(),
    "Setting Inner": emptyDivision(),
  },
  outstanding: { Manual: 0, "Setting Inner": 0 },
  createdAt: new Date().toISOString(),
});

function goodForDivision(entry, division) {
  if (division === "Manual") {
    return entry?.manual?.enabled ? Number(entry.manual.good) || 0 : 0;
  }
  return entry?.inner?.enabled ? Number(entry.inner.good) || 0 : 0;
}

function getRealization(reports, year, month, division, menu) {
  const prefix = periodKey(year, month);
  const safeReports = Array.isArray(reports) ? reports : [];

  return safeReports.reduce((sum, report) => {
    if (
      report?.status !== "Final" ||
      String(report?.date || "").slice(0, 7) !== prefix
    ) return sum;

    const entries = Array.isArray(report.entries) ? report.entries : [];
    return sum + entries.reduce((entrySum, entry) => {
      if (entry?.menu !== menu) return entrySum;
      return entrySum + goodForDivision(entry, division);
    }, 0);
  }, 0);
}

function totalsFor(target, reports, division) {
  const rows = (target?.divisions?.[division]?.menus || []).filter((row) => row.menu);
  const targetTotal = rows.reduce((sum, row) => sum + (Number(row.target) || 0), 0);
  const realization = rows.reduce(
    (sum, row) => sum + getRealization(reports, target.year, target.month, division, row.menu),
    0
  );
  return { targetTotal, realization };
}

function previousOutstanding(targets, reports, year, month, division, excludeKey = null) {
  const previousDate = new Date(year, month - 2, 1);
  const previousKey = periodKey(previousDate.getFullYear(), previousDate.getMonth() + 1);
  const previous = targets.find((item) => item.key === previousKey && item.key !== excludeKey);
  if (!previous) return 0;

  const { targetTotal, realization } = totalsFor(previous, reports, division);
  const carryIn = Number(previous.outstanding?.[division]) || 0;
  return Math.max(0, targetTotal + carryIn - realization);
}

function buildMetrics(target, reports, division) {
  const rows = (target?.divisions?.[division]?.menus || [])
    .filter((row) => row.menu)
    .map((row) => {
      const targetValue = Number(row.target) || 0;
      const realization = getRealization(reports, target.year, target.month, division, row.menu);
      return {
        ...row,
        targetValue,
        realization,
        remaining: Math.max(0, targetValue - realization),
        achievement: targetValue > 0 ? (realization / targetValue) * 100 : 0,
      };
    });

  const targetTotal = rows.reduce((sum, row) => sum + row.targetValue, 0);
  const realization = rows.reduce((sum, row) => sum + row.realization, 0);
  const outstanding = Number(target?.outstanding?.[division]) || 0;
  const obligation = targetTotal + outstanding;

  return {
    rows,
    targetTotal,
    realization,
    outstanding,
    obligation,
    remaining: Math.max(0, obligation - realization),
    achievement: obligation > 0 ? (realization / obligation) * 100 : 0,
  };
}

export default function MonthlyTarget({ reports = [] }) {
  const safeReports = Array.isArray(reports) ? reports : [];
  const [targets, setTargets] = useState([]);
  const [view, setView] = useState("list");
  const [selectedKey, setSelectedKey] = useState(null);
  const [selectedDivision, setSelectedDivision] = useState("Manual");
  const [filterMonth, setFilterMonth] = useState(String(currentMonth));
  const [filterYear, setFilterYear] = useState(String(currentYear));
  const [historyYear, setHistoryYear] = useState(String(currentYear));
  const [historyDivision, setHistoryDivision] = useState("Semua Divisi");
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");

  const selectedTarget = targets.find((item) => item.key === selectedKey) || null;
  const sortedTargets = useMemo(
    () => [...targets].sort((a, b) => b.key.localeCompare(a.key)),
    [targets]
  );

  const activeKey = periodKey(Number(filterYear), Number(filterMonth));
  const activeTarget = targets.find((item) => item.key === activeKey) || null;

  const overview = DIVISIONS.map((division) => ({
    division,
    metrics: activeTarget
      ? buildMetrics(activeTarget, safeReports, division)
      : {
          rows: [], targetTotal: 0, realization: 0, outstanding: 0,
          obligation: 0, remaining: 0, achievement: 0,
        },
  }));

  const totalTarget = overview.reduce((sum, item) => sum + item.metrics.targetTotal, 0);
  const totalOutstanding = overview.reduce((sum, item) => sum + item.metrics.outstanding, 0);
  const totalObligation = totalTarget + totalOutstanding;
  const totalRealization = overview.reduce((sum, item) => sum + item.metrics.realization, 0);
  const totalRemaining = Math.max(0, totalObligation - totalRealization);

  const allMenuRows = overview.flatMap(({ division, metrics }) =>
    metrics.rows.map((row) => ({ ...row, division }))
  );

  const historyItems = sortedTargets.filter((target) => String(target.year) === historyYear);
  const historyRows = historyItems.flatMap((target) => {
    const divisions = historyDivision === "Semua Divisi" ? DIVISIONS : [historyDivision];
    return divisions
      .filter((division) => (target.divisions?.[division]?.menus || []).some((row) => row.menu))
      .map((division) => ({
        target,
        division,
        metrics: buildMetrics(target, safeReports, division),
      }));
  });

  const startAdd = () => {
    setSelectedKey(null);
    setForm(emptyTarget(Number(filterYear), Number(filterMonth)));
    setError("");
    setView("form");
  };

  const startEdit = (target) => {
    setSelectedKey(target.key);
    setForm({
      ...target,
      divisions: {
        Manual: {
          menus: (target.divisions?.Manual?.menus || []).map((row) => ({ ...row })),
        },
        "Setting Inner": {
          menus: (target.divisions?.["Setting Inner"]?.menus || []).map((row) => ({ ...row })),
        },
      },
    });
    setError("");
    setView("form");
  };

  const updateRows = (division, updater) => {
    setForm((old) => {
      if (!old) return old;
      const current = old.divisions?.[division]?.menus || [];
      return {
        ...old,
        divisions: {
          ...old.divisions,
          [division]: {
            ...old.divisions[division],
            menus: updater(current),
          },
        },
      };
    });
  };

  const saveTarget = () => {
    if (!form) return;

    for (const division of DIVISIONS) {
      const rows = form.divisions[division].menus;
      const filledRows = rows.filter((row) => row.menu || String(row.target).trim());

      if (filledRows.some((row) => !row.menu || !String(row.target).trim())) {
        setError(`Lengkapi menu dan jumlah target pada divisi ${division}, atau hapus baris yang kosong.`);
        return;
      }
      if (filledRows.length === 0) {
        setError(`Isi minimal satu menu untuk divisi ${division}.`);
        return;
      }
      if (filledRows.some((row) => !Number.isFinite(Number(row.target)) || Number(row.target) < 0)) {
        setError(`Target divisi ${division} harus berupa angka nol atau lebih.`);
        return;
      }
      const names = filledRows.map((row) => row.menu);
      if (new Set(names).size !== names.length) {
        setError(`Menu pada divisi ${division} tidak boleh duplikat.`);
        return;
      }
    }

    const existingPeriod = targets.some(
      (item) => item.key === form.key && item.key !== selectedKey
    );
    if (existingPeriod) {
      setError("Target untuk periode tersebut sudah tersedia. Buka target tersebut untuk mengeditnya.");
      return;
    }

    const outstanding = {
      Manual: previousOutstanding(targets, safeReports, form.year, form.month, "Manual", selectedKey),
      "Setting Inner": previousOutstanding(targets, safeReports, form.year, form.month, "Setting Inner", selectedKey),
    };

    const saved = {
      ...form,
      divisions: {
        Manual: {
          menus: form.divisions.Manual.menus.filter((row) => row.menu),
        },
        "Setting Inner": {
          menus: form.divisions["Setting Inner"].menus.filter((row) => row.menu),
        },
      },
      outstanding,
    };

    setTargets((old) => {
      const withoutOld = selectedKey ? old.filter((item) => item.key !== selectedKey) : old;
      return [...withoutOld, saved].sort((a, b) => b.key.localeCompare(a.key));
    });

    setSelectedKey(saved.key);
    setSelectedDivision("Manual");
    setFilterMonth(String(saved.month));
    setFilterYear(String(saved.year));
    setView("detail");
    setError("");
  };

  const openDetail = (target, division = "Manual") => {
    setSelectedKey(target.key);
    setSelectedDivision(division);
    setView("detail");
  };

  const backFromForm = () => setView(selectedKey ? "detail" : "list");

  // FORM
  if (view === "form" && form) {
    return (
      <div className="mt-page">
        <button className="mt-back" onClick={backFromForm}>
          <ArrowLeft size={17} /> Kembali ke Target Produksi Bulanan
        </button>

        <header className="mt-heading">
          <div>
            <span className="mt-eyebrow">MANAJEMEN PRODUKSI PT AMS</span>
            <h1>{selectedKey ? "Edit Target Produksi Bulanan" : "Tambah Target Produksi Bulanan"}</h1>
            <p>Tetapkan target produksi bulanan per divisi dan rincian menu.</p>
          </div>
        </header>

        <section className="mt-panel">
          <div className="mt-panel-title">
            <CalendarDays size={19} />
            <div><h2>Periode Target</h2><p>Tentukan bulan dan tahun target produksi.</p></div>
          </div>
          <div className="mt-period-fields">
            <label>
              <span>Bulan <b>*</b></span>
              <select
                value={form.month}
                onChange={(e) => setForm((old) => ({
                  ...old, month: Number(e.target.value),
                  key: periodKey(old.year, Number(e.target.value)),
                }))}
              >
                {MONTHS.map((month, index) => <option key={month} value={index + 1}>{month}</option>)}
              </select>
            </label>
            <label>
              <span>Tahun <b>*</b></span>
              <select
                value={form.year}
                onChange={(e) => setForm((old) => ({
                  ...old, year: Number(e.target.value),
                  key: periodKey(Number(e.target.value), old.month),
                }))}
              >
                {[...new Set([currentYear - 1, currentYear, currentYear + 1, ...targets.map((item) => item.year)])]
                  .sort((a, b) => a - b)
                  .map((year) => <option key={year} value={year}>{year}</option>)}
              </select>
            </label>
          </div>
        </section>

        {DIVISIONS.map((division) => {
          const rows = form.divisions[division].menus;
          const monthTarget = rows.reduce((sum, row) => sum + (Number(row.target) || 0), 0);
          const outstanding = previousOutstanding(targets, safeReports, form.year, form.month, division, selectedKey);
          return (
            <section className="mt-panel mt-division-panel" key={division}>
              <div className="mt-division-title">
                <div>
                  <span className="mt-division-icon"><Factory size={18} /></span>
                  <div><h2>Divisi {division}</h2><p>Atur target untuk setiap menu produksi.</p></div>
                </div>
                <button className="mt-outline-btn" onClick={() => updateRows(division, (old) => [...old, { menu: "", target: "" }])}>
                  <Plus size={16} /> Tambah Menu
                </button>
              </div>

              <div className="mt-menu-list">
                {rows.map((row, index) => (
                  <div className="mt-menu-row" key={`${division}-${index}`}>
                    <label>
                      <span>Menu</span>
                      <select
                        value={row.menu}
                        onChange={(e) => updateRows(division, (old) => old.map((item, i) => i === index ? { ...item, menu: e.target.value } : item))}
                      >
                        <option value="">Pilih menu</option>
                        {MENUS.map((menu) => (
                          <option key={menu} value={menu} disabled={rows.some((item, i) => i !== index && item.menu === menu)}>
                            {menu}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      <span>Jumlah Target (pcs)</span>
                      <input
                        type="number" min="0" step="1"
                        value={row.target}
                        placeholder="Masukkan target"
                        onChange={(e) => updateRows(division, (old) => old.map((item, i) => i === index ? { ...item, target: e.target.value } : item))}
                      />
                    </label>
                    <button
                      className="mt-icon-btn mt-remove"
                      title="Hapus menu"
                      disabled={rows.length === 1}
                      onClick={() => updateRows(division, (old) => old.filter((_, i) => i !== index))}
                    ><Trash2 size={17} /></button>
                  </div>
                ))}
              </div>

              <div className="mt-form-totals">
                <div><span>Target Bulan Ini</span><strong>{formatNumber(monthTarget)} pcs</strong></div>
                <div><span>Outstanding Lalu <small>(Read-only)</small></span><strong>{formatNumber(outstanding)} pcs</strong></div>
                <div className="mt-total-obligation"><span>Total Kewajiban Target</span><strong>{formatNumber(monthTarget + outstanding)} pcs</strong></div>
              </div>
              <p className="mt-form-note">Total Kewajiban Target = Target Bulan Ini + Outstanding dari Periode Sebelumnya.</p>
            </section>
          );
        })}

        {error && <div className="mt-error"><AlertCircle size={17} />{error}</div>}
        <div className="mt-form-actions">
          <button className="mt-plain-btn" onClick={backFromForm}>Batal</button>
          <button className="mt-primary-btn" onClick={saveTarget}><Save size={17} /> Simpan Target</button>
        </div>
      </div>
    );
  }

  // DETAIL
  if (view === "detail" && selectedTarget) {
    const metrics = buildMetrics(selectedTarget, safeReports, selectedDivision);
    const compositionTarget = metrics.obligation > 0 ? (metrics.targetTotal / metrics.obligation) * 100 : 0;
    const compositionOutstanding = metrics.obligation > 0 ? (metrics.outstanding / metrics.obligation) * 100 : 0;

    return (
      <div className="mt-page">
        <button className="mt-back" onClick={() => setView("list")}><ArrowLeft size={17} /> Kembali</button>
        <div className="mt-detail-top">
          <div>
            <div className="mt-breadcrumb">Target Produksi Bulanan <ChevronRight size={14} /> Detail</div>
            <span className="mt-eyebrow">RINGKASAN PRODUKSI</span>
            <h1>Detail Target Produksi — {monthName(selectedTarget.month)} {selectedTarget.year}</h1>
            <p>Rincian kewajiban target, realisasi produksi terfinalisasi, dan rincian per menu.</p>
          </div>
          <div className="mt-detail-actions">
            <button className="mt-outline-btn" onClick={() => setView("history")}><History size={16} /> Riwayat</button>
            <button className="mt-primary-btn" onClick={() => startEdit(selectedTarget)}><Pencil size={16} /> Edit Target</button>
          </div>
        </div>

        <section className="mt-panel mt-division-switch">
          <label><span>Pilih Divisi Produksi:</span>
            <select value={selectedDivision} onChange={(e) => setSelectedDivision(e.target.value)}>
              {DIVISIONS.map((division) => <option key={division}>{division}</option>)}
            </select>
          </label>
          <strong>Divisi {selectedDivision}</strong>
        </section>

        <div className="mt-stat-grid">
          <article className="mt-stat-card"><span>Persentase Pencapaian</span><strong className="mt-stat-main">{formatPercent(metrics.achievement)}</strong><small>Terhadap total kewajiban target</small></article>
          <article className="mt-stat-card"><span>Target Bulan Berjalan</span><strong>{formatNumber(metrics.targetTotal)} pcs</strong><small>Target asli bulan ini</small></article>
          <article className="mt-stat-card"><span>Outstanding Sebelumnya</span><strong>{formatNumber(metrics.outstanding)} pcs</strong><small>Bawaan periode sebelumnya</small></article>
          <article className="mt-stat-card"><span>Total Kewajiban Target</span><strong>{formatNumber(metrics.obligation)} pcs</strong><small>Target bulanan + outstanding</small></article>
          <article className="mt-stat-card"><span>Realisasi Produksi</span><strong>{formatNumber(metrics.realization)} pcs</strong><small>Laporan Harian berstatus Final</small></article>
          <article className="mt-stat-card"><span>Sisa Target</span><strong>{formatNumber(metrics.remaining)} pcs</strong><small>Total kewajiban − realisasi</small></article>
        </div>

        <section className="mt-panel mt-progress-panel">
          <div className="mt-panel-title"><TrendingUp size={19} /><div><h2>Progres Pencapaian terhadap Total Kewajiban Target</h2><p>{formatNumber(metrics.realization)} / {formatNumber(metrics.obligation)} pcs ({formatPercent(metrics.achievement)})</p></div></div>
          <div className="mt-progress-track"><span style={{ width: `${Math.min(100, metrics.achievement)}%` }} /></div>
          <div className="mt-progress-foot"><span>0 pcs</span><strong>Total Kewajiban: {formatNumber(metrics.obligation)} pcs</strong></div>
          <div className="mt-composition">
            <h3>Komposisi Kewajiban</h3>
            <div><span>Target Bulan Berjalan</span><strong>{formatPercent(compositionTarget)} · {formatNumber(metrics.targetTotal)} pcs</strong></div>
            <div className="mt-composition-track"><span style={{ width: `${compositionTarget}%` }} /></div>
            <div><span>Outstanding Periode Lalu</span><strong>{formatPercent(compositionOutstanding)} · {formatNumber(metrics.outstanding)} pcs</strong></div>
            <div className="mt-composition-track muted"><span style={{ width: `${compositionOutstanding}%` }} /></div>
          </div>
        </section>

        <div className="mt-info-note"><CheckCircle2 size={18} /><div><strong>Ketentuan Perhitungan</strong><p>Realisasi hanya dihitung dari Laporan Produksi Harian berstatus <b>Final</b>. Laporan Draft tidak memengaruhi pencapaian resmi.</p></div></div>

        <section className="mt-panel">
          <div className="mt-table-heading"><div><h2>Rincian Target per Menu — Divisi {selectedDivision}</h2><p>Akumulasi target seluruh menu membentuk target bulan berjalan.</p></div><span>{metrics.rows.length} Menu Terdaftar</span></div>
          <div className="mt-table-wrap">
            <table className="mt-table">
              <thead><tr><th>No.</th><th>Menu</th><th>Target Kuantitas</th><th>Realisasi</th><th>Sisa Kuantitas</th><th>Pencapaian</th></tr></thead>
              <tbody>
                {metrics.rows.map((row, index) => (
                  <tr key={`${row.menu}-${index}`}><td>{index + 1}</td><td className="mt-menu-name">{row.menu}</td><td>{formatNumber(row.targetValue)} pcs</td><td>{formatNumber(row.realization)} pcs</td><td>{formatNumber(row.remaining)} pcs</td><td><span className={`mt-percent ${row.achievement >= 100 ? "complete" : ""}`}>{formatPercent(row.achievement)}</span></td></tr>
                ))}
                {metrics.rows.length === 0 && <tr><td colSpan="6" className="mt-table-empty">Belum ada menu target untuk divisi ini.</td></tr>}
              </tbody>
              <tfoot><tr><td colSpan="2">Total Target Menu Bulan Berjalan</td><td>{formatNumber(metrics.targetTotal)} pcs</td><td>{formatNumber(metrics.realization)} pcs</td><td>{formatNumber(Math.max(0, metrics.targetTotal - metrics.realization))} pcs</td><td>{formatPercent(metrics.targetTotal ? (metrics.realization / metrics.targetTotal) * 100 : 0)}</td></tr></tfoot>
            </table>
          </div>
        </section>
      </div>
    );
  }

  // HISTORY
  if (view === "history") {
    const availableYears = [...new Set([
      currentYear, currentYear - 1, ...sortedTargets.map((item) => item.year),
    ])].sort((a, b) => b - a);

    return (
      <div className="mt-page">
        <button className="mt-back" onClick={() => setView(selectedKey ? "detail" : "list")}><ArrowLeft size={17} /> Kembali</button>
        <div className="mt-detail-top">
          <div>
            <div className="mt-breadcrumb">Target Produksi Bulanan <ChevronRight size={14} /> Riwayat</div>
            <span className="mt-eyebrow">ARSIP PRODUKSI</span>
            <h1>Riwayat Target Produksi Bulanan</h1>
            <p>Tinjau arsip target bulanan, outstanding bawaan, dan pencapaian produksi periode sebelumnya.</p>
          </div>
        </div>
        <div className="mt-info-note"><History size={18} /><div><strong>Arsip Target Produksi</strong><p>Riwayat ditampilkan sebagai arsip. Outstanding periode sebelumnya tetap dipisahkan dari target bulanan asli.</p></div></div>
        <section className="mt-panel">
          <div className="mt-history-filters">
            <label><span>Tahun</span><select value={historyYear} onChange={(e) => setHistoryYear(e.target.value)}>{availableYears.map((year) => <option key={year}>{year}</option>)}</select></label>
            <label><span>Divisi</span><select value={historyDivision} onChange={(e) => setHistoryDivision(e.target.value)}><option>Semua Divisi</option>{DIVISIONS.map((division) => <option key={division}>{division}</option>)}</select></label>
          </div>
          <p className="mt-muted">Menampilkan {historyRows.length} catatan riwayat (Read-only)</p>
          <div className="mt-table-wrap">
            <table className="mt-table mt-history-table">
              <thead><tr><th>Periode</th><th>Divisi</th><th>Target Bulanan Asli</th><th>Outstanding Periode Lalu</th><th>Realisasi Produksi</th><th>Sisa Target</th><th>Pencapaian</th><th>Aksi</th></tr></thead>
              <tbody>
                {historyRows.map(({ target, division, metrics }) => (
                  <tr key={`${target.key}-${division}`}>
                    <td>{monthName(target.month)} {target.year}</td><td>{division}</td><td>{formatNumber(metrics.targetTotal)} pcs</td><td>{formatNumber(metrics.outstanding)} pcs</td><td>{formatNumber(metrics.realization)} pcs</td><td>{formatNumber(metrics.remaining)} pcs</td><td>{formatPercent(metrics.achievement)}</td>
                    <td><button className="mt-table-action" onClick={() => openDetail(target, division)}>Detail</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {historyRows.length === 0 && <div className="mt-empty">Belum ada arsip target pada tahun ini.</div>}
          </div>
        </section>
      </div>
    );
  }

  // MAIN PAGE
  const years = [...new Set([
    currentYear - 1, currentYear, currentYear + 1, ...targets.map((item) => item.year),
  ])].sort((a, b) => a - b);

  return (
    <div className="mt-page">
      <div className="mt-list-heading">
        <div>
          <span className="mt-eyebrow">MANAJEMEN PRODUKSI PT AMS</span>
          <h1>Target Produksi Bulanan</h1>
          <p>Pantau target dan pencapaian produksi setiap divisi.</p>
        </div>
        <div className="mt-main-actions">
          <button className="mt-outline-btn" onClick={() => setView("history")}><History size={16} /> Riwayat</button>
          <button className="mt-primary-btn" onClick={startAdd}><Plus size={17} /> Tambah Target</button>
        </div>
      </div>

      <section className="mt-panel mt-main-filter-panel">
        <div className="mt-period-filter">
          <label><span>Bulan</span><select value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)}>{MONTHS.map((month, index) => <option key={month} value={index + 1}>{month}</option>)}</select></label>
          <label><span>Tahun</span><select value={filterYear} onChange={(e) => setFilterYear(e.target.value)}>{years.map((year) => <option key={year}>{year}</option>)}</select></label>
          <p><Clock3 size={14} /> Realisasi dihitung dari Laporan Produksi Harian berstatus Final.</p>
        </div>
      </section>

      <div className="mt-overview-grid">
        <article className="mt-overview-card"><span>Total Target Bulanan</span><strong>{formatNumber(totalTarget)} pcs</strong><small>Target asli bulan terpilih</small></article>
        <article className="mt-overview-card"><span>Total Outstanding</span><strong>{formatNumber(totalOutstanding)} pcs</strong><small>Sisa dari periode sebelumnya</small></article>
        <article className="mt-overview-card"><span>Total Realisasi</span><strong>{formatNumber(totalRealization)} pcs</strong><small>Laporan produksi Final</small></article>
        <article className="mt-overview-card"><span>Total Sisa Target</span><strong>{formatNumber(totalRemaining)} pcs</strong><small>Total kewajiban dikurangi realisasi</small></article>
      </div>

      <div className="mt-overview-division-list">
        {overview.map(({ division, metrics }) => (
          <section className="mt-panel mt-overview-division" key={division}>
            <div className="mt-overview-division-heading">
              <div><span className="mt-division-icon"><Factory size={18} /></span><div><h2>Divisi {division}</h2><p>Ringkasan target dan pencapaian periode {monthName(filterMonth)} {filterYear}.</p></div></div>
              <div className="mt-overview-actions">
                <button className="mt-outline-btn" onClick={() => activeTarget ? startEdit(activeTarget) : startAdd()}><Pencil size={15} /> {activeTarget ? "Edit Target" : "Atur Target"}</button>
                {activeTarget && <button className="mt-primary-btn" onClick={() => openDetail(activeTarget, division)}><Eye size={15} /> Detail</button>}
              </div>
            </div>
            <div className="mt-overview-stats">
              <div><span>Target Bulan Ini</span><strong>{formatNumber(metrics.targetTotal)} pcs</strong></div>
              <div><span>Outstanding Lalu</span><strong>{formatNumber(metrics.outstanding)} pcs</strong></div>
              <div><span>Total Kewajiban</span><strong>{formatNumber(metrics.obligation)} pcs</strong></div>
              <div><span>Realisasi</span><strong>{formatNumber(metrics.realization)} pcs</strong></div>
              <div><span>Sisa Target</span><strong>{formatNumber(metrics.remaining)} pcs</strong></div>
              <div><span>Pencapaian</span><strong>{formatPercent(metrics.achievement)}</strong></div>
            </div>
            <div className="mt-overview-progress">
              <div><strong>Progres Pencapaian</strong><span>{formatPercent(metrics.achievement)}</span></div>
              <div className="mt-progress-track"><span style={{ width: `${Math.min(100, metrics.achievement)}%` }} /></div>
            </div>
          </section>
        ))}
      </div>

      <section className="mt-panel mt-overview-table-panel">
        <div className="mt-table-heading"><div><h2>Detail Target per Menu</h2><p>Rincian target dan realisasi seluruh menu dari kedua divisi.</p></div><span>{allMenuRows.length} Menu Terdaftar</span></div>
        <div className="mt-table-wrap">
          <table className="mt-table">
            <thead><tr><th>No.</th><th>Menu</th><th>Divisi</th><th>Target Produksi</th><th>Realisasi</th><th>Sisa Target</th><th>Pencapaian</th></tr></thead>
            <tbody>
              {allMenuRows.map((row, index) => (
                <tr key={`${row.division}-${row.menu}-${index}`}><td>{index + 1}</td><td className="mt-menu-name">{row.menu}</td><td>{row.division}</td><td>{formatNumber(row.targetValue)} pcs</td><td>{formatNumber(row.realization)} pcs</td><td>{formatNumber(row.remaining)} pcs</td><td><span className={`mt-percent ${row.achievement >= 100 ? "complete" : ""}`}>{formatPercent(row.achievement)}</span></td></tr>
              ))}
              {allMenuRows.length === 0 && <tr><td colSpan="7" className="mt-table-empty">Belum ada target produksi untuk {monthName(filterMonth)} {filterYear}. Tambahkan target untuk mulai memantau pencapaian.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-panel mt-overview-composition">
        <div className="mt-table-heading"><div><h2>Komposisi Kewajiban Target</h2><p>Perbandingan target bulan berjalan dan outstanding periode sebelumnya.</p></div></div>
        <div className="mt-composition-summary">
          <div><span>Outstanding Sebelumnya</span><strong>{formatNumber(totalOutstanding)} pcs</strong></div>
          <div><span>Target Bulan Ini</span><strong>{formatNumber(totalTarget)} pcs</strong></div>
          <div><span>Total Kewajiban</span><strong>{formatNumber(totalObligation)} pcs</strong></div>
          <div><span>Pencapaian Saat Ini</span><strong>{formatNumber(totalRealization)} pcs</strong></div>
          <div><span>Sisa Target</span><strong>{formatNumber(totalRemaining)} pcs</strong></div>
        </div>
        <div className="mt-overview-composition-progress">
          <div><strong>Realisasi terhadap total kewajiban</strong><span>{formatPercent(totalObligation > 0 ? (totalRealization / totalObligation) * 100 : 0)}</span></div>
          <div className="mt-progress-track"><span style={{ width: `${totalObligation > 0 ? Math.min(100, (totalRealization / totalObligation) * 100) : 0}%` }} /></div>
        </div>
        <button className="mt-outline-btn" onClick={() => setView("history")}><History size={15} /> Lihat Riwayat Target</button>
      </section>
    </div>
  );
}
