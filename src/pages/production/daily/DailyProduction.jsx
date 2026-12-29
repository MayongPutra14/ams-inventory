import { useMemo, useState } from "react";
import {
  ArrowLeft, Plus, Search, Eye, Pencil, X, Save, CheckCircle2,
  FileText, Factory, Package, AlertTriangle, CalendarDays,
  ChevronDown, Trash2, ClipboardList, RefreshCw
} from "lucide-react";
import "./DailyProduction.css";

const NG_TYPES = [
  "Sobek", "Lem Kurang", "Printing", "Kontaminasi", "Hotmelt",
  "Bottom", "Valve", "Tidak Ada Inner", "Lainnya (Other)",
];

const MENU_OPTIONS = [
  "Box Packaging A1",
  "Inner Tray B2",
  "Carton Sleeve C4",
  "Partition Insert D3",
];

const LOT_BY_MENU = {
  "Box Packaging A1": ["LOT-2612-01", "LOT-2612-04"],
  "Inner Tray B2": ["LOT-2612-02", "LOT-2612-05"],
  "Carton Sleeve C4": ["LOT-2612-03", "LOT-2612-05"],
  "Partition Insert D3": ["LOT-2612-01", "LOT-2612-03"],
};

const emptyDivision = () => ({
  enabled: true,
  openingStock: "",
  good: "",
  ng: "",
  ngType: "",
  physicalStock: "",
});

const newEntry = () => ({
  id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
  menu: "",
  lot: "",
  manual: emptyDivision(),
  inner: emptyDivision(),
  barangKeluar: 0,
});

const numberValue = (value) => Math.max(0, Number(value) || 0);
const formatNumber = (value) =>
  new Intl.NumberFormat("id-ID").format(Number(value) || 0);
const today = () => new Date().toISOString().slice(0, 10);

const initialReports = [];

function divisionTotals(entry) {
  const manualGood = entry.manual.enabled ? numberValue(entry.manual.good) : 0;
  const innerGood = entry.inner.enabled ? numberValue(entry.inner.good) : 0;
  const manualNg = entry.manual.enabled ? numberValue(entry.manual.ng) : 0;
  const innerNg = entry.inner.enabled ? numberValue(entry.inner.ng) : 0;
  return {
    good: manualGood + innerGood,
    ng: manualNg + innerNg,
    manualGood,
    innerGood,
    manualNg,
    innerNg,
  };
}

function reconciliation(entry) {
  const opening =
    (entry.manual.enabled ? numberValue(entry.manual.openingStock) : 0) +
    (entry.inner.enabled ? numberValue(entry.inner.openingStock) : 0);
  const good = divisionTotals(entry).good;
  const theoretical = opening + good - numberValue(entry.barangKeluar);
  const physicalValues = [
    entry.manual.enabled ? entry.manual.physicalStock : "",
    entry.inner.enabled ? entry.inner.physicalStock : "",
  ].filter((v) => v !== "" && v !== null && v !== undefined);
  const physical =
    physicalValues.length > 0
      ? physicalValues.reduce((sum, value) => sum + numberValue(value), 0)
      : null;
  return {
    opening,
    good,
    goodsOut: numberValue(entry.barangKeluar),
    theoretical,
    physical,
    difference: physical === null ? null : physical - theoretical,
  };
}

function reportTotals(entries = []) {
  return entries.reduce(
    (sum, entry) => {
      const t = divisionTotals(entry);
      sum.good += t.good;
      sum.ng += t.ng;
      sum.manual += t.manualGood;
      sum.inner += t.innerGood;
      return sum;
    },
    { good: 0, ng: 0, manual: 0, inner: 0 }
  );
}

function formatDate(value) {
  if (!value) return "-";
  return new Date(`${value}T00:00:00`).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function StatCard({ icon: Icon, label, value, suffix, tone = "indigo" }) {
  return (
    <div className="dp-stat-card">
      <div className={`dp-stat-icon ${tone}`}><Icon size={19} /></div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
        {suffix && <small>{suffix}</small>}
      </div>
    </div>
  );
}

function DivisionForm({ title, value, onChange, accent }) {
  const set = (field, next) => onChange({ ...value, [field]: next });
  return (
    <section className={`dp-division-card ${accent}`}>
      <div className="dp-division-heading">
        <div>
          <h4>{title}</h4>
          <p>Catat hasil produksi dan kondisi stok divisi ini.</p>
        </div>
        <label className="dp-switch-label">
          <input
            type="checkbox"
            checked={value.enabled}
            onChange={(e) => set("enabled", e.target.checked)}
          />
          <span className="dp-switch" />
          <span>{value.enabled ? "Aktif" : "Tidak digunakan"}</span>
        </label>
      </div>
      {value.enabled && (
        <div className="dp-fields-grid">
          <label>
            <span>Stok Awal FG/WIP (pcs)</span>
            <input type="number" min="0" value={value.openingStock} onChange={(e) => set("openingStock", e.target.value)} placeholder="0" />
          </label>
          <label>
            <span>{title === "Produksi Manual" ? "Hasil Produksi (pcs)" : "Hasil Produksi Baik (pcs)"}</span>
            <input type="number" min="0" value={value.good} onChange={(e) => set("good", e.target.value)} placeholder="0" />
          </label>
          <label>
            <span>Jumlah NG (pcs)</span>
            <input type="number" min="0" value={value.ng} onChange={(e) => set("ng", e.target.value)} placeholder="0" />
          </label>
          <label>
            <span>Jenis NG Utama</span>
            <select value={value.ngType} onChange={(e) => set("ngType", e.target.value)}>
              <option value="">Pilih jenis cacat...</option>
              {NG_TYPES.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label className="dp-field-wide">
            <span>Stok Akhir Fisik FG/WIP (pcs)</span>
            <input type="number" min="0" value={value.physicalStock} onChange={(e) => set("physicalStock", e.target.value)} placeholder="Masukkan stok fisik akhir" />
          </label>
        </div>
      )}
    </section>
  );
}

function EntryForm({ entry, index, onChange, onRemove, canRemove }) {
  const update = (field, value) => onChange({ ...entry, [field]: value });
  const rec = reconciliation(entry);
  const diffClass = rec.difference === null ? "" : rec.difference === 0 ? "good" : "warning";
  return (
    <article className="dp-entry-card">
      <div className="dp-entry-top">
        <div className="dp-entry-number"><span>{index + 1}</span><div><h3>Entri Menu & LOT #{index + 1}</h3><p>Rincian produksi berdasarkan menu dan nomor LOT.</p></div></div>
        {canRemove && <button type="button" className="dp-icon-btn danger" onClick={onRemove} title="Hapus entri"><Trash2 size={17} /></button>}
      </div>
      <div className="dp-fields-grid dp-menu-fields">
        <label>
          <span>Menu <b>*</b></span>
          <select value={entry.menu} onChange={(e) => update("menu", e.target.value)}>
            <option value="">Pilih menu...</option>
            {MENU_OPTIONS.map((menu) => <option key={menu} value={menu}>{menu}</option>)}
          </select>
        </label>
        <label>
          <span>LOT (Sesuai Menu) <b>*</b></span>
          <select value={entry.lot} onChange={(e) => update("lot", e.target.value)} disabled={!entry.menu}>
            <option value="">Pilih LOT...</option>
            {(LOT_BY_MENU[entry.menu] || []).map((lot) => <option key={lot} value={lot}>{lot}</option>)}
          </select>
        </label>
      </div>
      <div className="dp-divisions-grid">
        <DivisionForm title="Produksi Manual" value={entry.manual} onChange={(v) => update("manual", v)} accent="manual" />
        <DivisionForm title="Produksi Setting Inner" value={entry.inner} onChange={(v) => update("inner", v)} accent="inner" />
      </div>
      <div className="dp-reconcile">
        <div className="dp-reconcile-title">
          <div><RefreshCw size={17} /><h4>Perhitungan & Rekonsiliasi Stok</h4></div>
          <span>Rumus: Stok Akhir Teoritis = Stok Awal + Hasil Produksi Baik - Barang Keluar</span>
        </div>
        <div className="dp-reconcile-grid">
          <div><span>Stok Awal</span><strong>{formatNumber(rec.opening)} <small>pcs</small></strong></div>
          <div><span>Produksi Baik</span><strong>{formatNumber(rec.good)} <small>pcs</small></strong></div>
          <div><span>Barang Keluar</span><strong>{formatNumber(rec.goodsOut)} <small>pcs</small></strong></div>
          <div><span>Stok Akhir Teoritis</span><strong>{formatNumber(rec.theoretical)} <small>pcs</small></strong></div>
          <div><span>Stok Akhir Fisik</span><strong>{rec.physical === null ? "Belum diisi" : `${formatNumber(rec.physical)} pcs`}</strong></div>
          <div className={diffClass}><span>Selisih Stok</span><strong>{rec.difference === null ? "-" : `${formatNumber(rec.difference)} pcs`}</strong></div>
        </div>
        {rec.difference !== null && rec.difference !== 0 && (
          <p className="dp-reconcile-warning"><AlertTriangle size={15} /> Terdapat selisih stok {formatNumber(rec.difference)} pcs. Laporan tetap dapat disimpan setelah ditinjau.</p>
        )}
      </div>
    </article>
  );
}

function ProductionForm({ initial, mode, onCancel, onSave, onFinalize }) {
  const [date, setDate] = useState(initial?.date || today());
  const [entries, setEntries] = useState(initial?.entries?.length ? initial.entries : [newEntry()]);
  const [error, setError] = useState("");
  const totals = reportTotals(entries);

  const updateEntry = (id, updated) => setEntries((old) => old.map((entry) => entry.id === id ? updated : entry));
  const validate = () => {
    if (!date) return "Tanggal produksi wajib diisi.";
    if (!entries.length) return "Tambahkan minimal satu entri Menu / LOT.";
    if (entries.some((entry) => !entry.menu || !entry.lot)) return "Menu dan LOT wajib dipilih pada setiap entri.";
    if (entries.some((entry) => !entry.manual.enabled && !entry.inner.enabled)) return "Setidaknya satu divisi harus aktif pada setiap entri.";
    return "";
  };
  const submit = (status) => {
    const message = validate();
    if (message) { setError(message); return; }
    setError("");
    onSave({
      ...(initial || {}),
      id: initial?.id || `PH-${Date.now()}`,
      date,
      entries,
      status,
      updatedAt: new Date().toISOString(),
      createdAt: initial?.createdAt || new Date().toISOString(),
    });
  };

  return (
    <div className="dp-page">
      <button className="dp-back-btn" onClick={onCancel}><ArrowLeft size={17} /> Kembali ke Daftar Laporan</button>
      <div className="dp-page-heading">
        <div><span className="dp-eyebrow">MANAJEMEN PRODUKSI</span><h1>{mode === "edit" ? "Edit Laporan Produksi Harian" : "Tambah Laporan Produksi Harian"}</h1><p>{mode === "edit" ? "Perbarui data produksi harian, jumlah NG, atau stok akhir fisik." : "Catat hasil produksi harian per menu, LOT, divisi, serta rekonsiliasi stok akhir."}</p></div>
        {mode === "edit" && <span className={`dp-status ${initial?.status === "Final" ? "final" : "draft"}`}>{initial?.status || "Draft"}</span>}
      </div>
      <section className="dp-form-section">
        <div className="dp-section-heading"><div><CalendarDays size={18} /><h2>Informasi Laporan</h2></div><p>Satu laporan harian dapat mencakup beberapa entri Menu dan LOT.</p></div>
        <label className="dp-date-field"><span>Tanggal Produksi <b>*</b></span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
      </section>
      <div className="dp-entries-heading"><div><h2>Entri Menu & LOT</h2><p>Tambahkan satu atau beberapa menu yang diproduksi pada tanggal ini.</p></div><button className="dp-secondary-btn" onClick={() => setEntries((old) => [...old, newEntry()])}><Plus size={16} /> Tambah Entri Menu / LOT</button></div>
      {entries.map((entry, index) => (
        <EntryForm key={entry.id} entry={entry} index={index} onChange={(updated) => updateEntry(entry.id, updated)} onRemove={() => setEntries((old) => old.filter((item) => item.id !== entry.id))} canRemove={entries.length > 1} />
      ))}
      <div className="dp-form-summary">
        <div><span>Total Entri</span><strong>{entries.length}</strong></div>
        <div><span>Total Produksi Baik</span><strong>{formatNumber(totals.good)} pcs</strong></div>
        <div><span>Total NG</span><strong>{formatNumber(totals.ng)} pcs</strong></div>
      </div>
      {error && <div className="dp-form-error"><AlertTriangle size={16} />{error}</div>}
      <div className="dp-form-actions"><button className="dp-plain-btn" onClick={onCancel}>Batal</button>{mode === "edit" && initial?.status === "Final" ? <button className="dp-primary-btn" onClick={() => submit("Final")}><Save size={16} /> Simpan Perubahan</button> : <><button className="dp-secondary-btn" onClick={() => submit("Draft")}><Save size={16} /> Simpan Draft</button><button className="dp-primary-btn" onClick={() => { const message = validate(); if (message) setError(message); else onFinalize({ date, entries, totals, save: () => submit("Final") }); }}><CheckCircle2 size={16} /> {mode === "edit" ? "Simpan & Finalisasi" : "Finalisasi Laporan"}</button></>}</div>
      <p className="dp-form-note">Catatan: Stok awal dan stok akhir fisik merupakan informasi rekonsiliasi dan tidak otomatis membuat pergerakan stok tambahan.</p>
    </div>
  );
}

function DetailReport({ report, onBack, onEdit, onFinalize }) {
  const totals = reportTotals(report.entries);
  const final = report.status === "Final";
  return (
    <div className="dp-page">
      <button className="dp-back-btn" onClick={onBack}><ArrowLeft size={17} /> Kembali ke Daftar Laporan</button>
      <div className="dp-page-heading"><div><span className="dp-eyebrow">MANAJEMEN PRODUKSI</span><h1>Detail Laporan Produksi Harian</h1><p>Ringkasan dan rincian hasil produksi harian per menu, LOT, dan divisi.</p></div><div className="dp-heading-actions"><button className="dp-secondary-btn" onClick={onEdit}><Pencil size={16} /> Edit</button>{!final && <button className="dp-primary-btn" onClick={onFinalize}><CheckCircle2 size={16} /> Finalisasi Laporan</button>}</div></div>
      <section className="dp-detail-info">
        <div className="dp-section-heading"><div><FileText size={18} /><h2>Informasi Laporan</h2></div><span className={`dp-status ${final ? "final" : "draft"}`}>{report.status}</span></div>
        <div className="dp-detail-meta"><div><span>Tanggal Laporan</span><strong>{formatDate(report.date)}</strong></div><div><span>Status Resmi</span><strong>{final ? "Sudah Difinalisasi" : "Belum Difinalisasi (Draft)"}</strong></div><div><span>Tanggal Dibuat</span><strong>{new Date(report.createdAt).toLocaleString("id-ID")}</strong></div><div><span>Terakhir Diperbarui</span><strong>{new Date(report.updatedAt).toLocaleString("id-ID")}</strong></div></div>
      </section>
      <section className="dp-detail-summary">
        <h2>Ringkasan Produksi</h2>
        <div className="dp-summary-grid"><StatCard icon={Package} label="Entri Menu / LOT" value={report.entries.length} tone="indigo" /><StatCard icon={Factory} label="Total Produksi Baik" value={formatNumber(totals.good)} suffix="pcs" tone="green" /><StatCard icon={AlertTriangle} label="Total NG" value={formatNumber(totals.ng)} suffix="pcs" tone="orange" /><StatCard icon={ClipboardList} label="Divisi Manual" value={formatNumber(totals.manual)} suffix="pcs" tone="blue" /><StatCard icon={ClipboardList} label="Divisi Setting Inner" value={formatNumber(totals.inner)} suffix="pcs" tone="purple" /></div>
      </section>
      {report.entries.map((entry, index) => {
        const rec = reconciliation(entry);
        return <article className="dp-detail-entry" key={entry.id}>
          <div className="dp-detail-entry-head"><span>{index + 1}</span><div><h3>{entry.menu}</h3><p>{entry.lot}</p></div><span className="dp-muted-tag">{[entry.manual.enabled && "Manual", entry.inner.enabled && "Setting Inner"].filter(Boolean).join(" & ")}</span></div>
          <div className="dp-detail-divisions">
            {entry.manual.enabled && <div className="dp-detail-division"><h4>Produksi Manual</h4><dl><div><dt>Stok Awal FG/WIP</dt><dd>{formatNumber(entry.manual.openingStock)} pcs</dd></div><div><dt>Hasil Produksi</dt><dd>{formatNumber(entry.manual.good)} pcs</dd></div><div><dt>Jumlah NG</dt><dd>{formatNumber(entry.manual.ng)} pcs</dd></div><div><dt>Jenis NG Utama</dt><dd>{entry.manual.ngType || "-"}</dd></div><div><dt>Stok Akhir Fisik FG/WIP</dt><dd>{entry.manual.physicalStock === "" ? "-" : `${formatNumber(entry.manual.physicalStock)} pcs`}</dd></div></dl></div>}
            {entry.inner.enabled && <div className="dp-detail-division"><h4>Produksi Setting Inner</h4><dl><div><dt>Stok Awal FG/WIP</dt><dd>{formatNumber(entry.inner.openingStock)} pcs</dd></div><div><dt>Hasil Produksi Baik</dt><dd>{formatNumber(entry.inner.good)} pcs</dd></div><div><dt>Jumlah NG</dt><dd>{formatNumber(entry.inner.ng)} pcs</dd></div><div><dt>Jenis NG Utama</dt><dd>{entry.inner.ngType || "-"}</dd></div><div><dt>Stok Akhir Fisik FG/WIP</dt><dd>{entry.inner.physicalStock === "" ? "-" : `${formatNumber(entry.inner.physicalStock)} pcs`}</dd></div></dl></div>}
          </div>
          <div className="dp-detail-reconcile"><h4>Rekonsiliasi Stok</h4><div><span>Stok Akhir Teoritis</span><strong>{formatNumber(rec.theoretical)} pcs</strong><span>Stok Akhir Fisik Aktual</span><strong>{rec.physical === null ? "-" : `${formatNumber(rec.physical)} pcs`}</strong><span>Selisih Stok</span><strong className={rec.difference === 0 ? "dp-ok-text" : rec.difference === null ? "" : "dp-warn-text"}>{rec.difference === null ? "-" : `${formatNumber(rec.difference)} pcs`}</strong></div></div>
        </article>;
      })}
    </div>
  );
}

export default function DailyProduction({ reports: externalReports, setReports: setExternalReports }) {
  const [localReports, setLocalReports] = useState(initialReports);
  const reports = externalReports ?? localReports;
  const setReports = setExternalReports ?? setLocalReports;
  const [view, setView] = useState("list");
  const [selected, setSelected] = useState(null);
  const [finalizeTarget, setFinalizeTarget] = useState(null);
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [divisionFilter, setDivisionFilter] = useState("Semua Divisi");
  const [menuFilter, setMenuFilter] = useState("Semua Menu");
  const [lotFilter, setLotFilter] = useState("Semua LOT");
  const [statusFilter, setStatusFilter] = useState("Semua Status");

  const totals = useMemo(() => reports.reduce((sum, report) => {
    const t = reportTotals(report.entries);
    sum.good += t.good; sum.ng += t.ng;
    if (report.status === "Draft") sum.draft += 1;
    else sum.final += 1;
    return sum;
  }, { good: 0, ng: 0, draft: 0, final: 0 }), [reports]);

  const filtered = useMemo(() => reports.filter((report) => {
    const entries = report.entries || [];
    const matchesDate = !dateFilter || report.date === dateFilter;
    const matchesStatus = statusFilter === "Semua Status" || report.status === statusFilter;
    const matchesDivision = divisionFilter === "Semua Divisi" || entries.some((e) => divisionFilter === "Manual" ? e.manual.enabled : e.inner.enabled);
    const matchesMenu = menuFilter === "Semua Menu" || entries.some((e) => e.menu === menuFilter);
    const matchesLot = lotFilter === "Semua LOT" || entries.some((e) => e.lot === lotFilter);
    const matchesSearch = !search || `${report.id} ${report.date} ${entries.map((e) => `${e.menu} ${e.lot}`).join(" ")}`.toLowerCase().includes(search.toLowerCase());
    return matchesDate && matchesStatus && matchesDivision && matchesMenu && matchesLot && matchesSearch;
  }), [reports, dateFilter, statusFilter, divisionFilter, menuFilter, lotFilter, search]);

  const saveReport = (report) => {
    setReports((old) => {
      const exists = old.some((item) => item.id === report.id);
      return exists ? old.map((item) => item.id === report.id ? report : item) : [report, ...old];
    });
    setSelected(report);
    setView("list");
  };
  const finalizeReport = (report) => {
    setReports((old) => old.map((item) => item.id === report.id ? { ...item, status: "Final", updatedAt: new Date().toISOString() } : item));
    setSelected({ ...report, status: "Final" });
    setFinalizeTarget(null);
    setView("list");
  };
  const clearFilters = () => {
    setSearch(""); setDateFilter(""); setDivisionFilter("Semua Divisi");
    setMenuFilter("Semua Menu"); setLotFilter("Semua LOT"); setStatusFilter("Semua Status");
  };

  if (view === "add" || view === "edit") {
    return <>
      <ProductionForm key={`${view}-${selected?.id || "new"}`} mode={view} initial={view === "edit" ? selected : null} onCancel={() => setView(selected ? "detail" : "list")} onSave={saveReport} onFinalize={setFinalizeTarget} />
      {finalizeTarget && <FinalizeModal target={finalizeTarget} onClose={() => setFinalizeTarget(null)} onConfirm={() => { if (finalizeTarget.save) { finalizeTarget.save(); setFinalizeTarget(null); } else { finalizeReport(finalizeTarget.report); } }} />}
    </>;
  }
  if (view === "detail" && selected) {
    const current = reports.find((item) => item.id === selected.id) || selected;
    return <>
      <DetailReport report={current} onBack={() => setView("list")} onEdit={() => { setSelected(current); setView("edit"); }} onFinalize={() => setFinalizeTarget({ report: current, fromDetail: true })} />
      {finalizeTarget && <FinalizeModal target={finalizeTarget} onClose={() => setFinalizeTarget(null)} onConfirm={() => finalizeReport(finalizeTarget.report || current)} />}
    </>;
  }

  return (
    <div className="dp-page">
      <div className="dp-page-heading"><div><span className="dp-eyebrow">MANAJEMEN PRODUKSI</span><h1>Produksi Harian</h1><p>Catat dan pantau hasil produksi harian dari seluruh divisi.</p></div><button className="dp-primary-btn" onClick={() => { setSelected(null); setView("add"); }}><Plus size={17} /> Tambah Laporan</button></div>
      <div className="dp-stats-grid">
        <StatCard icon={FileText} label="Total Laporan" value={reports.length} tone="indigo" />
        <StatCard icon={Factory} label="Total Produksi Baik" value={formatNumber(totals.good)} suffix="pcs" tone="green" />
        <StatCard icon={AlertTriangle} label="Total NG" value={formatNumber(totals.ng)} suffix="pcs" tone="orange" />
        <StatCard icon={ClipboardList} label="Draft" value={totals.draft} tone="blue" />
        <StatCard icon={CheckCircle2} label="Final" value={totals.final} tone="purple" />
      </div>
      <section className="dp-list-panel">
        <div className="dp-list-title"><div><h2>Daftar Laporan Produksi Harian</h2><p>Gunakan filter untuk menemukan laporan berdasarkan tanggal, divisi, menu, LOT, atau status.</p></div><span className="dp-count-pill">{filtered.length} laporan</span></div>
        <div className="dp-filter-grid">
          <label className="dp-search-field"><Search size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari laporan, menu, atau LOT..." /></label>
          <label><span>Tanggal Produksi</span><input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} /></label>
          <label><span>Divisi</span><select value={divisionFilter} onChange={(e) => setDivisionFilter(e.target.value)}><option>Semua Divisi</option><option>Manual</option><option>Setting Inner</option></select></label>
          <label><span>Menu</span><select value={menuFilter} onChange={(e) => setMenuFilter(e.target.value)}><option>Semua Menu</option>{MENU_OPTIONS.map((m) => <option key={m}>{m}</option>)}</select></label>
          <label><span>LOT</span><select value={lotFilter} onChange={(e) => setLotFilter(e.target.value)}><option>Semua LOT</option>{[...new Set(Object.values(LOT_BY_MENU).flat())].map((lot) => <option key={lot}>{lot}</option>)}</select></label>
          <label><span>Status Laporan</span><select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option>Semua Status</option><option>Draft</option><option>Final</option></select></label>
          <button className="dp-reset-btn" onClick={clearFilters}><RefreshCw size={15} /> Reset</button>
        </div>
        <div className="dp-table-wrap">
          <table className="dp-table">
            <thead><tr><th>No.</th><th>Tanggal Produksi</th><th>Jumlah Menu</th><th>Total Produksi Baik</th><th>Total NG</th><th>Status</th><th>Terakhir Diperbarui</th><th>Aksi</th></tr></thead>
            <tbody>
              {filtered.map((report, index) => {
                const t = reportTotals(report.entries);
                return <tr key={report.id}><td>{index + 1}</td><td><strong>{formatDate(report.date)}</strong><small className="dp-table-id">{report.id}</small></td><td>{report.entries.length} Menu / LOT</td><td>{formatNumber(t.good)} pcs</td><td>{formatNumber(t.ng)} pcs</td><td><span className={`dp-status ${report.status === "Final" ? "final" : "draft"}`}>{report.status}</span></td><td>{new Date(report.updatedAt).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}</td><td><div className="dp-row-actions"><button title="Lihat detail" onClick={() => { setSelected(report); setView("detail"); }}><Eye size={16} /></button><button title="Edit laporan" onClick={() => { setSelected(report); setView("edit"); }}><Pencil size={16} /></button></div></td></tr>;
              })}
              {!filtered.length && <tr><td colSpan="8"><div className="dp-empty-state"><div><FileText size={25} /></div><strong>{reports.length ? "Tidak ada laporan untuk filter yang dipilih" : "Belum ada laporan produksi harian"}</strong><p>{reports.length ? "Ubah filter tanggal, divisi, menu, LOT, atau status untuk menampilkan data." : "Klik Tambah Laporan untuk mulai mencatat produksi harian."}</p>{reports.length > 0 && <button className="dp-plain-btn" onClick={clearFilters}>Reset Filter</button>}</div></td></tr>}
            </tbody>
          </table>
        </div>
      </section>
      {finalizeTarget && <FinalizeModal target={finalizeTarget} onClose={() => setFinalizeTarget(null)} onConfirm={() => { if (finalizeTarget.save) { finalizeTarget.save(); setFinalizeTarget(null); } else { finalizeReport(finalizeTarget.report); } }} />}
    </div>
  );
}

function FinalizeModal({ target, onClose, onConfirm }) {
  const report = target.report || target;
  const totals = reportTotals(target.entries || report.entries || []);
  const date = target.date || report.date;
  const count = (target.entries || report.entries || []).length;
  return <div className="dp-modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="dp-modal" role="dialog" aria-modal="true" aria-labelledby="dp-finalize-title">
      <div className="dp-modal-icon"><CheckCircle2 size={25} /></div>
      <button className="dp-modal-close" onClick={onClose}><X size={19} /></button>
      <h2 id="dp-finalize-title">Finalisasi Laporan Produksi Harian?</h2>
      <p>Pastikan seluruh data produksi dan rekonsiliasi stok sudah sesuai sebelum menetapkan status resmi.</p>
      <div className="dp-modal-summary"><div><span>Tanggal Laporan</span><strong>{formatDate(date)}</strong></div><div><span>Entri Menu / LOT</span><strong>{count} Entri</strong></div><div><span>Total Produksi Baik</span><strong>{formatNumber(totals.good)} pcs</strong></div><div><span>Total NG</span><strong>{formatNumber(totals.ng)} pcs</strong></div></div>
      <div className="dp-modal-note"><AlertTriangle size={16} /><span>Setelah difinalisasi, laporan akan memengaruhi saldo stok resmi dan pencapaian target produksi.</span></div>
      <div className="dp-modal-actions"><button className="dp-plain-btn" onClick={onClose}>Kembali</button><button className="dp-primary-btn" onClick={onConfirm}><CheckCircle2 size={16} /> Ya, Finalisasi</button></div>
    </div>
  </div>;
}
