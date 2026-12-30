import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  RotateCcw,
  CalendarDays,
  Package,
  ClipboardList,
  Eye,
  Pencil,
  Trash2,
  ArrowLeft,
  Save,
  CheckCircle2,
  X,
  Clock3,
  Users,
  Layers3,
} from "lucide-react";
import "./HourlyProduction.css";

const divisions = {
  Manual: ["Lipat", "Lem Bottom", "Typing", "QC"],
  "Setting Inner": ["Inner", "Lem Tengah", "Lem Atas", "QC"],
};

const menus = [
  "Box Packaging A1",
  "Inner Tray B2",
  "Carton Sleeve C4",
  "Label Box D1",
];

const workHours = [
  "07.00–08.00",
  "08.00–09.00",
  "09.00–10.00",
  "10.00–11.00",
  "11.00–12.00",
  "12.00–13.00",
  "13.00–14.00",
  "14.00–15.00",
  "15.00–16.00",
  "16.00–17.00",
  "17.00–18.00",
];

const breakIndex = 5;
const groupProcesses = ["Typing", "QC"];

export const initialProductionReports = [];

function getTodayDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const emptyForm = {
  date: getTodayDate(),
  menu: "Box Packaging A1",
  lot: "",
  division: "Manual",
  process: "Lipat",
  operatorIds: [],
  hourlyProduction: Array(workHours.length).fill(0),
};

const numberFormat = new Intl.NumberFormat("id-ID");

function formatNumber(value) {
  return numberFormat.format(Number(value) || 0);
}

function formatDate(dateString) {
  if (!dateString) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${dateString}T00:00:00`));
}

function getTotal(values = []) {
  return values.reduce((sum, value) => sum + (Number(value) || 0), 0);
}

// ID dari elemen select dapat berupa string, sedangkan ID karyawan
// pada data pegawai bisa berupa number. Samakan tipe saat pencocokan.
function getEmployeeNames(operatorIds = [], employees = []) {
  return operatorIds
    .map((id) =>
      employees.find((employee) => String(employee.id) === String(id))?.name
    )
    .filter(Boolean);
}

function getOperatorLabel(report, employees) {
  const names = getEmployeeNames(report.operatorIds, employees);

  if (names.length === 0) return "Operator belum dipilih";

  if (groupProcesses.includes(report.process)) {
    return `Kelompok: ${names.join(", ")}`;
  }

  return names[0];
}

function HourlyProduction({
  employees = [],
  attendance = {},
  reports = initialProductionReports,
  setReports,
}) {
  const [selectedDate, setSelectedDate] = useState(getTodayDate);
  const [divisionFilter, setDivisionFilter] = useState("all");
  const [processFilter, setProcessFilter] = useState("all");
  const [menuFilter, setMenuFilter] = useState("all");
  const [lotFilter, setLotFilter] = useState("all");
  const [view, setView] = useState("list");
  const [selectedReportId, setSelectedReportId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [feedback, setFeedback] = useState("");
  const [formError, setFormError] = useState("");

  const makeEmptyBulk = (division = "Manual", date = selectedDate) => ({
    date,
    menu: "Box Packaging A1",
    lot: "",
    division,
    shift: "Pagi",
    team: "",
    leader: "",
    processes: Object.fromEntries(
      (divisions[division] || []).map((process) => [
        process,
        groupProcesses.includes(process)
          ? {
              operatorIds: [],
              hourlyProduction: Array(workHours.length).fill(0),
            }
          : {
              rows: Array.from({ length: 12 }, () => ({
                operatorId: "",
                hourlyProduction: Array(workHours.length).fill(0),
              })),
            },
      ])
    ),
  });

  const [bulkForm, setBulkForm] = useState(() =>
    makeEmptyBulk("Manual", getTodayDate())
  );

  const selectedReport = reports.find((item) => item.id === selectedReportId);
  const isGroupProcess = groupProcesses.includes(form.process);

  const filteredReports = useMemo(() => {
    return reports.filter(
      (report) =>
        report.date === selectedDate &&
        (divisionFilter === "all" || report.division === divisionFilter) &&
        (processFilter === "all" || report.process === processFilter) &&
        (menuFilter === "all" || report.menu === menuFilter) &&
        (lotFilter === "all" || (report.lot || "Tanpa LOT") === lotFilter)
    );
  }, [
    reports,
    selectedDate,
    divisionFilter,
    processFilter,
    menuFilter,
    lotFilter,
  ]);

  const totals = useMemo(() => {
    const byHourByDivision = {
      Manual: Object.fromEntries(
        divisions.Manual.map((process) => [
          process,
          Array(workHours.length).fill(0),
        ])
      ),
      "Setting Inner": Object.fromEntries(
        divisions["Setting Inner"].map((process) => [
          process,
          Array(workHours.length).fill(0),
        ])
      ),
    };
    const byOperator = {};
    const byProcess = { Manual: {}, "Setting Inner": {} };

    filteredReports.forEach((report) => {
      const division = report.division;
      const process = report.process;
      if (!byHourByDivision[division]?.[process]) return;

      report.hourlyProduction.forEach((value, index) => {
        byHourByDivision[division][process][index] += Number(value) || 0;
      });

      const subtotal = getTotal(report.hourlyProduction);
      const operatorLabel = getOperatorLabel(report, employees);
      const key = `${division} · ${process} · ${operatorLabel}`;
      byOperator[key] = (byOperator[key] || 0) + subtotal;
      byProcess[division][process] =
        (byProcess[division][process] || 0) + subtotal;
    });

    const divisionGrandTotals = Object.fromEntries(
      Object.keys(divisions).map((division) => [
        division,
        Object.values(byProcess[division]).reduce(
          (sum, value) => sum + value,
          0
        ),
      ])
    );
    const qcTotals = {
      Manual: byProcess.Manual.QC || 0,
      "Setting Inner": byProcess["Setting Inner"].QC || 0,
    };

    return {
      byHourByDivision,
      byOperator,
      byProcess,
      divisionGrandTotals,
      qcTotals,
    };
  }, [filteredReports, employees]);

  const manualProcessCount = new Set(
    filteredReports
      .filter((report) => report.division === "Manual")
      .map((report) => report.process)
  ).size;

  const settingInnerProcessCount = new Set(
    filteredReports
      .filter((report) => report.division === "Setting Inner")
      .map((report) => report.process)
  ).size;

  const operatorCount = new Set(
    filteredReports.flatMap((report) =>
      (report.operatorIds || []).map((id) => String(id))
    )
  ).size;

  // Operator pada form laporan tunggal harus sesuai divisi DAN proses pegawai.
  const availableEmployees = employees.filter(
    (employee) =>
      employee.status === "Aktif" &&
      employee.division === form.division &&
      employee.process === form.process &&
      (attendance[employee.id] === "Hadir" ||
        (view === "edit" &&
          form.operatorIds.some((id) => String(id) === String(employee.id))))
  );

  const updateForm = (field, value) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setFormError("");
  };

  const openAddForm = () => {
    setSelectedReportId(null);
    const division = divisionFilter === "all" ? "Manual" : divisionFilter;
    setForm({
      ...emptyForm,
      date: selectedDate,
      division,
      process: divisions[division]?.[0] || "Lipat",
    });
    setBulkForm(makeEmptyBulk(division, selectedDate));
    setFeedback("");
    setFormError("");
    setView("add");
  };

  const openEditForm = (report) => {
    setSelectedReportId(report.id);
    setForm({
      date: report.date,
      menu: report.menu,
      lot: report.lot || "",
      division: report.division,
      process: report.process,
      operatorIds: [...(report.operatorIds || [])],
      hourlyProduction: [...report.hourlyProduction],
    });
    setFormError("");
    setView("edit");
  };

  const handleDivisionChange = (value) => {
    const nextProcess = divisions[value]?.[0] || "";
    setForm((previous) => ({
      ...previous,
      division: value,
      process: nextProcess,
      operatorIds: [],
    }));
    setFormError("");
  };

  const toggleOperator = (employeeId) => {
    setForm((previous) => {
      const exists = previous.operatorIds.some(
        (id) => String(id) === String(employeeId)
      );
      const nextIds = exists
        ? previous.operatorIds.filter(
            (id) => String(id) !== String(employeeId)
          )
        : groupProcesses.includes(previous.process)
          ? [...previous.operatorIds, employeeId]
          : [employeeId];

      return { ...previous, operatorIds: nextIds };
    });
    setFormError("");
  };

  const updateHourlyValue = (index, value) => {
    const nextValues = [...form.hourlyProduction];
    nextValues[index] =
      value === "" ? "" : Math.max(0, Number(value));
    updateForm("hourlyProduction", nextValues);
  };

  const saveReport = (event) => {
    event.preventDefault();

    if (!form.date || !form.menu || !form.division || !form.process) {
      setFormError("Lengkapi informasi umum yang wajib diisi.");
      return;
    }

    if (form.operatorIds.length === 0) {
      setFormError("Pilih operator atau anggota kelompok yang hadir.");
      return;
    }

    const normalizedValues = form.hourlyProduction.map((value, index) =>
      index === breakIndex ? 0 : Math.max(0, Number(value) || 0)
    );

    if (getTotal(normalizedValues) <= 0) {
      setFormError("Masukkan minimal satu hasil produksi per jam.");
      return;
    }

    const duplicate = reports.some(
      (report) =>
        report.id !== selectedReportId &&
        report.date === form.date &&
        report.division === form.division &&
        report.process === form.process &&
        (report.operatorIds || []).some((id) =>
          form.operatorIds.some(
            (selectedId) => String(selectedId) === String(id)
          )
        )
    );

    if (duplicate) {
      setFormError(
        "Laporan untuk operator/kelompok dan proses ini pada tanggal tersebut sudah ada."
      );
      return;
    }

    const nextReport = {
      id: selectedReportId || Date.now(),
      date: form.date,
      menu: form.menu,
      lot: form.lot.trim() || "Tanpa LOT",
      division: form.division,
      process: form.process,
      operatorIds: [...form.operatorIds],
      hourlyProduction: normalizedValues,
    };

    setReports((previous) =>
      selectedReportId
        ? previous.map((report) =>
            report.id === selectedReportId ? nextReport : report
          )
        : [...previous, nextReport]
    );

    setSelectedDate(form.date);
    setDivisionFilter("all");
    setProcessFilter("all");
    setMenuFilter("all");
    setLotFilter("all");
    setFeedback(
      selectedReportId
        ? "Laporan produksi per jam berhasil diperbarui."
        : "Laporan produksi per jam berhasil ditambahkan."
    );
    setView("list");
  };

  const deleteReport = (report) => {
    const confirmed = window.confirm(
      `Hapus laporan produksi ${report.process} tanggal ${formatDate(report.date)}?`
    );
    if (!confirmed) return;

    setReports((previous) =>
      previous.filter((item) => item.id !== report.id)
    );
    setFeedback("Laporan produksi berhasil dihapus.");
    setView("list");
  };

  const resetFilters = () => {
    setSelectedDate(getTodayDate());
    setDivisionFilter("all");
    setProcessFilter("all");
    setMenuFilter("all");
    setLotFilter("all");
  };

  const backToList = () => {
    setView("list");
    setFormError("");
  };

  if (view === "add") {
    // Setiap proses hanya menampilkan karyawan yang bagian/prosesnya cocok.
    const getEligibleEmployees = (process) =>
      employees.filter(
        (employee) =>
          employee.status === "Aktif" &&
          employee.division === bulkForm.division &&
          employee.process === process &&
          attendance[employee.id] === "Hadir"
      );

    const updateBulkGeneral = (field, value) => {
      setBulkForm((old) => ({ ...old, [field]: value }));
      setFormError("");
    };

    const updateProcess = (process, updater) => {
      setBulkForm((old) => ({
        ...old,
        processes: {
          ...old.processes,
          [process]: updater(old.processes[process]),
        },
      }));
      setFormError("");
    };

    const updateBulkHour = (process, rowIndex, hourIndex, value) =>
      updateProcess(process, (entry) => {
        const next = { ...entry };
        const values = [
          ...(rowIndex === null
            ? entry.hourlyProduction
            : entry.rows[rowIndex].hourlyProduction),
        ];
        values[hourIndex] =
          hourIndex === breakIndex
            ? 0
            : value === ""
              ? ""
              : Math.max(0, Number(value));

        if (rowIndex === null) {
          next.hourlyProduction = values;
        } else {
          next.rows = entry.rows.map((row, index) =>
            index === rowIndex
              ? { ...row, hourlyProduction: values }
              : row
          );
        }
        return next;
      });

    const saveBulkReport = (event) => {
      event.preventDefault();

      if (!bulkForm.date || !bulkForm.menu || !bulkForm.division) {
        setFormError("Lengkapi informasi umum yang wajib diisi.");
        return;
      }

      const created = [];

      for (const process of divisions[bulkForm.division]) {
        const entry = bulkForm.processes[process];
        if (!entry) continue;

        if (groupProcesses.includes(process)) {
          if (
            entry.operatorIds.length &&
            getTotal(entry.hourlyProduction) > 0
          ) {
            created.push({
              process,
              operatorIds: [...entry.operatorIds],
              hourlyProduction: [...entry.hourlyProduction],
            });
          }
        } else {
          entry.rows.forEach((row) => {
            if (
              row.operatorId !== "" &&
              row.operatorId !== null &&
              getTotal(row.hourlyProduction) > 0
            ) {
              created.push({
                process,
                operatorIds: [row.operatorId],
                hourlyProduction: [...row.hourlyProduction],
              });
            }
          });
        }
      }

      if (!created.length) {
        setFormError(
          "Pilih minimal satu operator/kelompok dan masukkan hasil produksi."
        );
        return;
      }

      const duplicate = created.some((item) =>
        reports.some(
          (report) =>
            report.date === bulkForm.date &&
            report.division === bulkForm.division &&
            report.process === item.process &&
            (report.operatorIds || []).some((id) =>
              item.operatorIds.some(
                (selectedId) => String(selectedId) === String(id)
              )
            )
        )
      );

      if (duplicate) {
        setFormError(
          "Ada operator/kelompok yang sudah memiliki laporan pada tanggal dan proses tersebut."
        );
        return;
      }

      const batch = created.map((item, index) => ({
        id: Date.now() + index,
        date: bulkForm.date,
        menu: bulkForm.menu,
        lot: bulkForm.lot.trim() || "Tanpa LOT",
        division: bulkForm.division,
        process: item.process,
        operatorIds: item.operatorIds,
        hourlyProduction: item.hourlyProduction.map((value, i) =>
          i === breakIndex ? 0 : Number(value) || 0
        ),
        shift: bulkForm.shift,
        team: bulkForm.team,
        leader: bulkForm.leader,
      }));

      setReports((previous) => [...previous, ...batch]);
      setSelectedDate(bulkForm.date);
      setDivisionFilter("all");
      setProcessFilter("all");
      setMenuFilter("all");
      setLotFilter("all");
      setFeedback(
        `Laporan divisi ${bulkForm.division} berhasil disimpan (${batch.length} catatan proses/operator).`
      );
      setView("list");
    };

    return (
      <div className="hourly-page">
        <div className="hourly-back-row">
          <button
            type="button"
            className="hourly-back-button"
            onClick={backToList}
          >
            <ArrowLeft size={16} /> Kembali ke Produksi Per Jam
          </button>
        </div>

        <div className="hourly-page-heading">
          <div>
            <h2>Tambah Laporan Produksi Per Jam</h2>
            <p>
              Isi seluruh proses dalam satu formulir untuk satu divisi dan
              tanggal produksi.
            </p>
          </div>
        </div>

        <form className="hourly-form-card" onSubmit={saveBulkReport}>
          <section className="hourly-form-section">
            <div className="hourly-form-section-title">
              <ClipboardList size={18} />
              <h3>Informasi Umum</h3>
            </div>
            <div className="hourly-form-grid">
              <label className="hourly-field">
                <span>Tanggal Produksi <b>*</b></span>
                <input
                  type="date"
                  value={bulkForm.date}
                  onChange={(event) =>
                    updateBulkGeneral("date", event.target.value)
                  }
                  required
                />
              </label>
              <label className="hourly-field">
                <span>Menu <b>*</b></span>
                <select
                  value={bulkForm.menu}
                  onChange={(event) =>
                    updateBulkGeneral("menu", event.target.value)
                  }
                >
                  {menus.map((menu) => (
                    <option key={menu} value={menu}>{menu}</option>
                  ))}
                </select>
              </label>
              <label className="hourly-field">
                <span>LOT</span>
                <input
                  value={bulkForm.lot}
                  onChange={(event) =>
                    updateBulkGeneral("lot", event.target.value)
                  }
                  placeholder="Contoh: LOT-2612-01"
                />
              </label>
              <label className="hourly-field">
                <span>Divisi <b>*</b></span>
                <select
                  value={bulkForm.division}
                  onChange={(event) => {
                    const next = makeEmptyBulk(
                      event.target.value,
                      bulkForm.date
                    );
                    next.menu = bulkForm.menu;
                    next.lot = bulkForm.lot;
                    next.shift = bulkForm.shift;
                    next.team = bulkForm.team;
                    next.leader = bulkForm.leader;
                    setBulkForm(next);
                    setFormError("");
                  }}
                >
                  {Object.keys(divisions).map((division) => (
                    <option key={division} value={division}>{division}</option>
                  ))}
                </select>
              </label>
              <label className="hourly-field">
                <span>Shift</span>
                <select
                  value={bulkForm.shift}
                  onChange={(event) =>
                    updateBulkGeneral("shift", event.target.value)
                  }
                >
                  <option>Pagi</option>
                  <option>Siang</option>
                  <option>Malam</option>
                </select>
              </label>
              <label className="hourly-field">
                <span>Tim</span>
                <input
                  value={bulkForm.team}
                  onChange={(event) =>
                    updateBulkGeneral("team", event.target.value)
                  }
                  placeholder="Nama tim"
                />
              </label>
              <label className="hourly-field">
                <span>Leader</span>
                <input
                  value={bulkForm.leader}
                  onChange={(event) =>
                    updateBulkGeneral("leader", event.target.value)
                  }
                  placeholder="Nama leader"
                />
              </label>
            </div>
          </section>

          {divisions[bulkForm.division].map((process) => {
            const entry = bulkForm.processes[process];
            const eligible = getEligibleEmployees(process);
            const isGroup = groupProcesses.includes(process);
            const total = isGroup
              ? getTotal(entry.hourlyProduction)
              : entry.rows.reduce(
                  (sum, row) => sum + getTotal(row.hourlyProduction),
                  0
                );

            return (
              <section className="hourly-form-section" key={process}>
                <div className="hourly-form-section-title hourly-production-title">
                  <Layers3 size={18} />
                  <h3>{process === "QC" ? `QC ${bulkForm.division}` : process}</h3>
                  <div className="hourly-form-total">
                    Grand Total: <strong>{formatNumber(total)} pcs</strong>
                  </div>
                </div>

                {isGroup ? (
                  <>
                    <p className="hourly-form-note">
                      Pilih anggota kelompok yang hadir. Hasil dicatat sebagai
                      satu total gabungan per jam.
                    </p>
                    <div className="hourly-operator-grid">
                      {eligible.map((employee) => {
                        const checked = entry.operatorIds.some(
                          (id) => String(id) === String(employee.id)
                        );
                        return (
                          <label
                            className={`hourly-operator-option ${checked ? "selected" : ""}`}
                            key={employee.id}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                updateProcess(process, (old) => {
                                  const exists = old.operatorIds.some(
                                    (id) =>
                                      String(id) === String(employee.id)
                                  );
                                  return {
                                    ...old,
                                    operatorIds: exists
                                      ? old.operatorIds.filter(
                                          (id) =>
                                            String(id) !== String(employee.id)
                                        )
                                      : [...old.operatorIds, employee.id],
                                  };
                                })
                              }
                            />
                            <span className="hourly-operator-check">
                              {checked && <CheckCircle2 size={16} />}
                            </span>
                            <span className="hourly-operator-info">
                              <strong>{employee.name}</strong>
                              <small>{employee.nik || employee.division}</small>
                            </span>
                            <span className="hourly-present-tag">Hadir</span>
                          </label>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <p className="hourly-form-note">
                    Isi maksimal 12 operator. Setiap operator memiliki hasil
                    produksi per jam masing-masing.
                  </p>
                )}

                <div className="hourly-table-wrap">
                  <table className="hourly-table hourly-input-table hourly-bulk-input-table">
                    <thead>
                      <tr>
                        <th>{isGroup ? "Hasil Kelompok" : "No."}</th>
                        {!isGroup && <th>Nama Operator</th>}
                        {workHours.map((hour) => (
                          <th key={hour}>{hour}</th>
                        ))}
                        <th>Sub Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(isGroup
                        ? [
                            {
                              operatorId: "Kelompok",
                              hourlyProduction: entry.hourlyProduction,
                            },
                          ]
                        : entry.rows
                      ).map((row, rowIndex) => (
                        <tr
                          key={rowIndex}
                          className={rowIndex === breakIndex ? "break-row" : ""}
                        >
                          <td>{isGroup ? "Total Kelompok" : rowIndex + 1}</td>
                          {!isGroup && (
                            <td>
                              <select
                                value={row.operatorId}
                                onChange={(event) =>
                                  updateProcess(process, (old) => ({
                                    ...old,
                                    rows: old.rows.map((item, index) =>
                                      index === rowIndex
                                        ? {
                                            ...item,
                                            operatorId: event.target.value,
                                          }
                                        : item
                                    ),
                                  }))
                                }
                              >
                                <option value="">Pilih operator</option>
                                {eligible
                                  .filter(
                                    (employee) =>
                                      !entry.rows.some(
                                        (item, index) =>
                                          index !== rowIndex &&
                                          String(item.operatorId) ===
                                            String(employee.id)
                                      )
                                  )
                                  .map((employee) => (
                                    <option
                                      key={employee.id}
                                      value={String(employee.id)}
                                    >
                                      {employee.name}
                                    </option>
                                  ))}
                              </select>
                            </td>
                          )}
                          {row.hourlyProduction.map((value, hourIndex) => (
                            <td key={hourIndex}>
                              {hourIndex === breakIndex ? (
                                <span className="hourly-break-label">
                                  Istirahat
                                </span>
                              ) : (
                                <input
                                  type="number"
                                  min="0"
                                  step="1"
                                  value={value}
                                  onChange={(event) =>
                                    updateBulkHour(
                                      process,
                                      isGroup ? null : rowIndex,
                                      hourIndex,
                                      event.target.value
                                    )
                                  }
                                  placeholder="0"
                                />
                              )}
                            </td>
                          ))}
                          <td>
                            <strong>
                              {formatNumber(getTotal(row.hourlyProduction))}
                            </strong>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })}

          {formError && <div className="hourly-form-error">{formError}</div>}

          <div className="hourly-form-footer">
            <button
              type="button"
              className="hourly-secondary-button"
              onClick={backToList}
            >
              Batal
            </button>
            <button type="submit" className="hourly-primary-button">
              <Save size={16} /> Simpan Laporan Divisi
            </button>
          </div>
        </form>
      </div>
    );
  }

  if (view === "edit") {
    const formTotal = getTotal(form.hourlyProduction);

    return (
      <div className="hourly-page">
        <div className="hourly-back-row">
          <button
            type="button"
            className="hourly-back-button"
            onClick={backToList}
          >
            <ArrowLeft size={16} />
            Kembali ke Produksi Per Jam
          </button>
        </div>

        <div className="hourly-page-heading">
          <div>
            <h2>Edit Laporan Produksi Per Jam</h2>
            <p>Perbarui data produksi per jam kerja yang sudah tercatat.</p>
          </div>
        </div>

        <form className="hourly-form-card" onSubmit={saveReport}>
          <section className="hourly-form-section">
            <div className="hourly-form-section-title">
              <ClipboardList size={18} />
              <h3>Informasi Umum</h3>
            </div>

            <div className="hourly-form-grid">
              <label className="hourly-field">
                <span>Tanggal Produksi <b>*</b></span>
                <input
                  type="date"
                  value={form.date}
                  onChange={(event) => updateForm("date", event.target.value)}
                  required
                />
              </label>

              <label className="hourly-field">
                <span>Menu <b>*</b></span>
                <select
                  value={form.menu}
                  onChange={(event) => updateForm("menu", event.target.value)}
                  required
                >
                  {menus.map((menu) => (
                    <option key={menu} value={menu}>{menu}</option>
                  ))}
                </select>
              </label>

              <label className="hourly-field">
                <span>LOT (Opsional)</span>
                <input
                  type="text"
                  value={form.lot}
                  onChange={(event) => updateForm("lot", event.target.value)}
                  placeholder="Contoh: LOT-2612-01"
                />
              </label>

              <label className="hourly-field">
                <span>Divisi <b>*</b></span>
                <select
                  value={form.division}
                  onChange={(event) => handleDivisionChange(event.target.value)}
                  required
                >
                  {Object.keys(divisions).map((division) => (
                    <option key={division} value={division}>{division}</option>
                  ))}
                </select>
              </label>

              <label className="hourly-field">
                <span>Proses Produksi <b>*</b></span>
                <select
                  value={form.process}
                  onChange={(event) => {
                    setForm((previous) => ({
                      ...previous,
                      process: event.target.value,
                      operatorIds: [],
                    }));
                    setFormError("");
                  }}
                  required
                >
                  {(divisions[form.division] || []).map((process) => (
                    <option key={process} value={process}>{process}</option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          <section className="hourly-form-section">
            <div className="hourly-form-section-title">
              <Users size={18} />
              <h3>Operator / Anggota Kelompok</h3>
            </div>

            <p className="hourly-form-note">
              Hanya menampilkan karyawan aktif yang berstatus Hadir pada data
              Absensi Harian.
            </p>

            {isGroupProcess && (
              <div className="hourly-group-notice">
                <Users size={17} />
                <span>
                  Proses {form.process} menggunakan pencatatan kelompok. Pilih
                  anggota yang hadir; hasil produksi dicatat sebagai satu total
                  gabungan per jam.
                </span>
              </div>
            )}

            {availableEmployees.length > 0 ? (
              <div className="hourly-operator-grid">
                {availableEmployees.map((employee) => {
                  const checked = form.operatorIds.some(
                    (id) => String(id) === String(employee.id)
                  );
                  return (
                    <label
                      className={`hourly-operator-option ${checked ? "selected" : ""}`}
                      key={employee.id}
                    >
                      <input
                        type={isGroupProcess ? "checkbox" : "radio"}
                        name="hourly-operator"
                        checked={checked}
                        onChange={() => toggleOperator(employee.id)}
                      />
                      <span className="hourly-operator-check">
                        {checked && <CheckCircle2 size={16} />}
                      </span>
                      <span className="hourly-operator-info">
                        <strong>{employee.name}</strong>
                        <small>
                          {employee.nik && employee.nik !== "-"
                            ? `${employee.nik} · `
                            : ""}
                          {employee.division}
                        </small>
                      </span>
                      <span className="hourly-present-tag">Hadir</span>
                    </label>
                  );
                })}
              </div>
            ) : (
              <div className="hourly-no-operator">
                <Users size={22} />
                <strong>Belum ada karyawan yang hadir</strong>
                <span>
                  Buka menu Absensi Harian, tandai karyawan pada divisi{" "}
                  {form.division} sebagai Hadir, lalu kembali ke formulir ini.
                </span>
              </div>
            )}
          </section>

          <section className="hourly-form-section">
            <div className="hourly-form-section-title hourly-production-title">
              <Clock3 size={18} />
              <h3>Hasil Produksi Per Jam</h3>
              <div className="hourly-form-total">
                Total Produksi: <strong>{formatNumber(formTotal)} pcs</strong>
              </div>
            </div>

            <div className="hourly-table-wrap">
              <table className="hourly-table hourly-input-table">
                <thead>
                  <tr>
                    <th>Jam Kerja</th>
                    <th>Hasil Produksi (pcs)</th>
                  </tr>
                </thead>
                <tbody>
                  {workHours.map((hour, index) => (
                    <tr
                      key={hour}
                      className={index === breakIndex ? "break-row" : ""}
                    >
                      <td>{hour}</td>
                      <td>
                        {index === breakIndex ? (
                          <span className="hourly-break-label">Istirahat</span>
                        ) : (
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={form.hourlyProduction[index]}
                            onChange={(event) =>
                              updateHourlyValue(index, event.target.value)
                            }
                            placeholder="0"
                          />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {formError && <div className="hourly-form-error">{formError}</div>}

          <div className="hourly-form-footer">
            <button
              type="button"
              className="hourly-secondary-button"
              onClick={backToList}
            >
              Batal
            </button>
            <button type="submit" className="hourly-primary-button">
              <Save size={16} /> Simpan Perubahan
            </button>
          </div>
        </form>
      </div>
    );
  }

  if (view === "detail" && selectedReport) {
    const relatedReports = reports.filter(
      (report) =>
        report.date === selectedReport.date &&
        report.menu === selectedReport.menu &&
        (report.lot || "Tanpa LOT") ===
          (selectedReport.lot || "Tanpa LOT") &&
        report.division === selectedReport.division
    );

    const processOrder = divisions[selectedReport.division] || [];
    const processReports = processOrder
      .map((process) => ({
        process,
        rows: relatedReports.filter((report) => report.process === process),
      }))
      .filter((section) => section.rows.length > 0);

    return (
      <div className="hourly-page">
        <div className="hourly-back-row">
          <button
            type="button"
            className="hourly-back-button"
            onClick={backToList}
          >
            <ArrowLeft size={16} />
            Kembali ke Produksi Per Jam
          </button>
        </div>

        <div className="hourly-page-heading hourly-detail-heading">
          <div>
            <h2>Detail Laporan Produksi</h2>
            <p>
              Rincian operator dan hasil produksi untuk setiap proses pada
              laporan ini.
            </p>
          </div>
          <button
            type="button"
            className="hourly-primary-button"
            onClick={() => openEditForm(selectedReport)}
          >
            <Pencil size={16} /> Edit Catatan Terpilih
          </button>
        </div>

        <section className="hourly-detail-card">
          <div className="hourly-detail-card-heading">
            <ClipboardList size={18} />
            <h3>Informasi Laporan</h3>
          </div>
          <div className="hourly-detail-grid">
            <DetailValue
              label="Tanggal Produksi"
              value={formatDate(selectedReport.date)}
            />
            <DetailValue label="Menu" value={selectedReport.menu} />
            <DetailValue
              label="LOT"
              value={selectedReport.lot || "Tanpa LOT"}
            />
            <DetailValue label="Divisi" value={selectedReport.division} />
            <DetailValue
              label="Jumlah Proses"
              value={`${processReports.length} proses`}
            />
          </div>
        </section>

        {processReports.map(({ process, rows }) => {
          const isGroup = groupProcesses.includes(process);
          const processTotal = rows.reduce(
            (sum, report) => sum + getTotal(report.hourlyProduction),
            0
          );

          return (
            <section
              className="hourly-detail-card hourly-detail-process-card"
              key={process}
            >
              <div className="hourly-detail-card-heading hourly-detail-total-heading">
                <div>
                  <Layers3 size={18} />
                  <h3>{process}</h3>
                  <span className="hourly-detail-count">
                    {isGroup ? "Kelompok" : `${rows.length} operator`}
                  </span>
                </div>
                <strong>
                  Grand Total {process}: {formatNumber(processTotal)} pcs
                </strong>
              </div>

              {rows.map((report) => {
                const rowTotal = getTotal(report.hourlyProduction);
                const names = getEmployeeNames(report.operatorIds, employees);
                const label = isGroup
                  ? names.length
                    ? names.join(", ")
                    : `Anggota kelompok ${process} tidak ditemukan`
                  : names[0] || "Operator tidak ditemukan";

                return (
                  <div
                    className="hourly-detail-operator-block"
                    key={report.id}
                  >
                    <div className="hourly-detail-operator-heading">
                      <div>
                        <span>
                          {isGroup ? "Anggota Kelompok" : "Operator"}
                        </span>
                        <strong>{label}</strong>
                      </div>
                      <div className="hourly-detail-operator-subtotal">
                        <span>
                          {isGroup ? "Hasil Gabungan" : "Sub Total"}
                        </span>
                        <strong>{formatNumber(rowTotal)} pcs</strong>
                      </div>
                    </div>

                    <div className="hourly-table-wrap">
                      <table className="hourly-table hourly-detail-hour-table">
                        <thead>
                          <tr>
                            <th>Jam Kerja</th>
                            <th>Hasil Produksi (pcs)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {workHours.map((hour, index) => (
                            <tr
                              key={hour}
                              className={
                                index === breakIndex ? "break-row" : ""
                              }
                            >
                              <td>{hour}</td>
                              <td>
                                {index === breakIndex ? (
                                  <span className="hourly-break-label">
                                    Istirahat
                                  </span>
                                ) : (
                                  `${formatNumber(
                                    report.hourlyProduction[index]
                                  )} pcs`
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr>
                            <th>
                              {isGroup
                                ? "Total Hasil Kelompok"
                                : "Sub Total Operator"}
                            </th>
                            <th>{formatNumber(rowTotal)} pcs</th>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                );
              })}
            </section>
          );
        })}
      </div>
    );
  }

  return (
    <div className="hourly-page">
      <div className="hourly-page-heading">
        <div>
          <h2>Produksi Per Jam</h2>
          <p>
            Catat dan pantau hasil produksi operasional berdasarkan jam kerja
            harian.
          </p>
        </div>
        <button
          type="button"
          className="hourly-primary-button"
          onClick={openAddForm}
        >
          <Plus size={17} /> Tambah Laporan
        </button>
      </div>

      {feedback && (
        <div className="hourly-feedback">
          <CheckCircle2 size={18} />
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback("")}
            aria-label="Tutup pesan"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <section className="hourly-summary-grid">
        <SummaryCard
          icon={<Layers3 size={21} />}
          label="Proses Manual Tercatat"
          value={`${manualProcessCount} bagian`}
          tone="indigo"
        />
        <SummaryCard
          icon={<Package size={21} />}
          label="Proses Setting Inner Tercatat"
          value={`${settingInnerProcessCount} bagian`}
          tone="blue"
        />
        <SummaryCard
          icon={<Users size={21} />}
          label="Total Operator / Anggota Kelompok"
          value={`${operatorCount} orang`}
          tone="green"
        />
      </section>

      <section className="hourly-filter-card">
        <label className="hourly-filter-field">
          <span>Tanggal Produksi</span>
          <div className="hourly-date-input">
            <CalendarDays size={16} />
            <input
              type="date"
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
            />
          </div>
        </label>

        <label className="hourly-filter-field">
          <span>Divisi</span>
          <select
            value={divisionFilter}
            onChange={(event) => {
              setDivisionFilter(event.target.value);
              setProcessFilter("all");
            }}
          >
            <option value="all">Semua Divisi</option>
            {Object.keys(divisions).map((division) => (
              <option key={division} value={division}>{division}</option>
            ))}
          </select>
        </label>

        <label className="hourly-filter-field">
          <span>Proses</span>
          <select
            value={processFilter}
            onChange={(event) => setProcessFilter(event.target.value)}
          >
            <option value="all">Semua Proses</option>
            {(divisionFilter === "all"
              ? Object.values(divisions).flat()
              : divisions[divisionFilter] || []
            ).map((process, index) => (
              <option key={`${process}-${index}`} value={process}>
                {process}
              </option>
            ))}
          </select>
        </label>

        <label className="hourly-filter-field">
          <span>Menu</span>
          <select
            value={menuFilter}
            onChange={(event) => setMenuFilter(event.target.value)}
          >
            <option value="all">Semua Menu</option>
            {menus.map((menu) => (
              <option key={menu} value={menu}>{menu}</option>
            ))}
          </select>
        </label>

        <label className="hourly-filter-field">
          <span>LOT</span>
          <select
            value={lotFilter}
            onChange={(event) => setLotFilter(event.target.value)}
          >
            <option value="all">Semua LOT</option>
            {[...new Set(reports.map((report) => report.lot || "Tanpa LOT"))].map(
              (lot) => (
                <option key={lot} value={lot}>{lot}</option>
              )
            )}
          </select>
        </label>

        <button
          type="button"
          className="hourly-reset-button"
          onClick={resetFilters}
        >
          <RotateCcw size={15} /> Reset
        </button>
      </section>

      <section className="hourly-table-card">
        <div className="hourly-section-heading">
          <div>
            <h3>Daftar Laporan Produksi</h3>
            <p>{formatDate(selectedDate)}</p>
          </div>
          <span className="hourly-record-count">
            {filteredReports.length} Laporan
          </span>
        </div>

        <div className="hourly-table-wrap">
          <table className="hourly-table hourly-list-table">
            <thead>
              <tr>
                <th>No.</th>
                <th>Jam Produksi</th>
                <th>Menu</th>
                <th>LOT</th>
                <th>Divisi</th>
                <th>Proses</th>
                <th>Operator / Kelompok</th>
                <th>Hasil Produksi</th>
                <th className="hourly-action-heading">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredReports.length > 0 ? (
                filteredReports.map((report, index) => (
                  <tr key={report.id}>
                    <td>{index + 1}</td>
                    <td>07.00–18.00</td>
                    <td>{report.menu}</td>
                    <td>{report.lot || "Tanpa LOT"}</td>
                    <td>{report.division}</td>
                    <td>{report.process}</td>
                    <td>{getOperatorLabel(report, employees)}</td>
                    <td className="hourly-production-value">
                      {formatNumber(getTotal(report.hourlyProduction))} pcs
                    </td>
                    <td>
                      <div className="hourly-row-actions">
                        <button
                          type="button"
                          title="Detail"
                          onClick={() => {
                            setSelectedReportId(report.id);
                            setView("detail");
                          }}
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          type="button"
                          title="Edit"
                          onClick={() => openEditForm(report)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          title="Hapus"
                          className="delete"
                          onClick={() => deleteReport(report)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className="hourly-empty-cell">
                    <div className="hourly-empty-state">
                      <Search size={28} />
                      <strong>
                        Tidak ada catatan produksi untuk filter yang dipilih
                      </strong>
                      <span>
                        Ubah filter tanggal, divisi, atau proses untuk
                        menampilkan data.
                      </span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="hourly-daily-summary">
        <div className="hourly-daily-heading">
          <div>
            <h3>Ringkasan Produksi Harian</h3>
            <p>
              {formatDate(selectedDate)} · Ringkasan dipisahkan berdasarkan
              divisi dan proses produksi.
            </p>
          </div>
        </div>

        <div className="hourly-division-summary-grid">
          {Object.entries(divisions).map(([division, processes]) => (
            <section className="hourly-division-summary" key={division}>
              <div className="hourly-division-summary-heading">
                <div>
                  <span>DIVISI PRODUKSI</span>
                  <h4>{division}</h4>
                </div>
                <div className="hourly-division-grand-total">
                  <span>Grand Total {division}</span>
                  <strong>
                    {formatNumber(totals.divisionGrandTotals[division])} pcs
                  </strong>
                </div>
              </div>

              <div className="hourly-division-process-grid">
                {processes.map((process) => {
                  const hourValues =
                    totals.byHourByDivision[division][process];
                  const processMax = Math.max(...hourValues, 1);
                  const processTotal = totals.byProcess[division][process] || 0;
                  const isGroup = groupProcesses.includes(process);

                  return (
                    <div
                      className="hourly-breakdown-card hourly-process-summary-card"
                      key={`${division}-${process}`}
                    >
                      <div className="hourly-process-summary-heading">
                        <h5>
                          {process === "QC" ? `QC ${division}` : process}
                        </h5>
                        <strong>{formatNumber(processTotal)} pcs</strong>
                      </div>
                      {isGroup && (
                        <span className="hourly-process-type">
                          Hasil kelompok
                        </span>
                      )}
                      <div className="hourly-bars">
                        {workHours.map((hour, index) => {
                          const value = hourValues[index] || 0;
                          return (
                            <div
                              className={`hourly-bar-row ${
                                index === breakIndex ? "is-break" : ""
                              }`}
                              key={`${division}-${process}-${hour}`}
                            >
                              <span>{hour}</span>
                              {index === breakIndex ? (
                                <em>Istirahat</em>
                              ) : (
                                <>
                                  <div className="hourly-bar-track">
                                    <div
                                      className="hourly-bar-fill"
                                      style={{
                                        width: `${(value / processMax) * 100}%`,
                                      }}
                                    />
                                  </div>
                                  <strong>{formatNumber(value)}</strong>
                                </>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="hourly-division-qc-total">
                <span>Hasil QC {division}</span>
                <strong>{formatNumber(totals.qcTotals[division])} pcs</strong>
              </div>
            </section>
          ))}
        </div>

        <div className="hourly-breakdown-card hourly-operator-summary-card">
          <h4>
            <Users size={17} /> Sub Total per Operator / Kelompok
          </h4>
          <div className="hourly-breakdown-list">
            {Object.entries(totals.byOperator).length > 0 ? (
              Object.entries(totals.byOperator).map(([label, value]) => (
                <div className="hourly-breakdown-item" key={label}>
                  <span>{label}</span>
                  <strong>{formatNumber(value)} pcs</strong>
                </div>
              ))
            ) : (
              <p className="hourly-no-summary">Belum ada data produksi.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function SummaryCard({ icon, label, value, tone }) {
  return (
    <div className="hourly-summary-card">
      <div className={`hourly-summary-icon ${tone}`}>{icon}</div>
      <div className="hourly-summary-copy">
        <p>{label}</p>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

function DetailValue({ label, value }) {
  return (
    <div className="hourly-detail-value">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export default HourlyProduction;
