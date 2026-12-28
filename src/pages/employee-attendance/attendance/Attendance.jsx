
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Save,
  Users,
  UserCheck,
  ClipboardCheck,
  Clock3,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import "./Attendance.css";

const periods = [
  "Harian",
  "Periode 11–25",
  "Periode 26–10",
  "Bulanan",
  "Tahunan",
];

const statusOptions = [
  { value: "Hadir", short: "H", className: "present" },
  { value: "Izin", short: "I", className: "permission" },
  { value: "Sakit", short: "S", className: "sick" },
  { value: "Alpa", short: "A", className: "alpha" },
];

const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatLongDate = (dateString) => {
  if (!dateString) return "-";

  const date = new Date(`${dateString}T00:00:00`);

  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
};

const formatShortDate = (date) => {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
};

const getPeriodDescription = (period, dateString) => {
  const date = new Date(`${dateString}T00:00:00`);
  const month = new Intl.DateTimeFormat("id-ID", {
    month: "long",
  }).format(date);
  const year = date.getFullYear();

  if (period === "Periode 11–25") {
    return `11 ${month} ${year} – 25 ${month} ${year}`;
  }

  if (period === "Periode 26–10") {
    const previousMonth = new Date(year, date.getMonth() - 1, 1);
    const nextMonth = new Date(year, date.getMonth() + 1, 1);

    const previousMonthName = new Intl.DateTimeFormat("id-ID", {
      month: "short",
    }).format(previousMonth);

    const nextMonthName = new Intl.DateTimeFormat("id-ID", {
      month: "short",
    }).format(nextMonth);

    return `26 ${previousMonthName} ${previousMonth.getFullYear()} – 10 ${nextMonthName} ${nextMonth.getFullYear()}`;
  }

  if (period === "Bulanan") {
    return `${month} ${year}`;
  }

  if (period === "Tahunan") {
    return `Tahun ${year}`;
  }

  return formatLongDate(dateString);
};

function Attendance({
  employees = [],
  attendance = {},
  setAttendance,
}) {
  const [selectedPeriod, setSelectedPeriod] = useState("Harian");
  const [selectedDate, setSelectedDate] = useState(getToday());

  // Snapshot terakhir yang sudah disimpan.
  const [savedAttendance, setSavedAttendance] = useState({
    ...attendance,
  });

  const [showSuccess, setShowSuccess] = useState(false);

  const activeEmployees = useMemo(
    () => employees.filter((employee) => employee.status === "Aktif"),
    [employees]
  );

  const hasUnsavedChanges =
    JSON.stringify(attendance) !== JSON.stringify(savedAttendance);

  const counts = useMemo(() => {
    const result = {
      Hadir: 0,
      Izin: 0,
      Sakit: 0,
      Alpa: 0,
    };

    activeEmployees.forEach((employee) => {
      const status = attendance[employee.id];

      if (result[status] !== undefined) {
        result[status] += 1;
      }
    });

    return result;
  }, [activeEmployees, attendance]);

  const attendancePercentage =
    activeEmployees.length > 0
      ? Math.round((counts.Hadir / activeEmployees.length) * 100)
      : 0;

  const periodDescription = getPeriodDescription(
    selectedPeriod,
    selectedDate
  );

  useEffect(() => {
    const handleBeforeUnload = (event) => {
      if (!hasUnsavedChanges) return;

      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [hasUnsavedChanges]);

  const discardChanges = () => {
    if (setAttendance) {
      setAttendance({ ...savedAttendance });
    }

    setShowSuccess(false);
  };

  const confirmViewChange = () => {
    if (!hasUnsavedChanges) return true;

    const confirmed = window.confirm(
      "Anda memiliki perubahan absensi yang belum disimpan. Lanjutkan tanpa menyimpan?"
    );

    if (!confirmed) return false;

    discardChanges();
    return true;
  };

  const handlePeriodChange = (period) => {
    if (period === selectedPeriod) return;
    if (!confirmViewChange()) return;

    setSelectedPeriod(period);
  };

  const handleDateChange = (direction) => {
    if (!confirmViewChange()) return;

    const date = new Date(`${selectedDate}T00:00:00`);
    date.setDate(date.getDate() + direction);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    setSelectedDate(`${year}-${month}-${day}`);
  };

  const handleAttendance = (employeeId, status) => {
    if (!setAttendance) return;

    setAttendance((previous) => ({
      ...previous,
      [employeeId]: status,
    }));

    setShowSuccess(false);
  };

  const handleSave = () => {
    setSavedAttendance({ ...attendance });
    setShowSuccess(true);
  };

  const getEmployeeStatus = (employeeId) => {
    return attendance[employeeId] || "";
  };

  const recapRows = activeEmployees.map((employee) => {
    const status = attendance[employee.id];

    return {
      ...employee,
      hadir: status === "Hadir" ? 1 : 0,
      izin: status === "Izin" ? 1 : 0,
      sakit: status === "Sakit" ? 1 : 0,
      alpa: status === "Alpa" ? 1 : 0,
    };
  });

  return (
    <div className="attendance-page">
      <div className="attendance-page-heading">
        <div>
          <h2>Absensi Harian</h2>
          <p>Catat dan kelola kehadiran karyawan PT AMS.</p>
        </div>

        <div className="attendance-heading-actions">
          {hasUnsavedChanges && (
            <span className="attendance-unsaved-label">
              <span className="attendance-unsaved-dot"></span>
              Perubahan belum disimpan
            </span>
          )}

          <button
            type="button"
            className="attendance-save-button"
            onClick={handleSave}
            disabled={!hasUnsavedChanges}
          >
            <Save size={17} />
            Simpan Absensi
          </button>
        </div>
      </div>

      {showSuccess && (
        <div className="attendance-success-message">
          <CheckCircle2 size={18} />
          Absensi berhasil disimpan.
        </div>
      )}

      <section className="attendance-toolbar">
        <div className="attendance-period-tabs">
          {periods.map((period) => (
            <button
              type="button"
              key={period}
              className={`attendance-period-tab ${
                selectedPeriod === period ? "active" : ""
              }`}
              onClick={() => handlePeriodChange(period)}
            >
              {period}
            </button>
          ))}
        </div>

        <div className="attendance-date-control">
          <button
            type="button"
            className="attendance-date-arrow"
            onClick={() => handleDateChange(-1)}
            aria-label="Tanggal sebelumnya"
          >
            <ChevronLeft size={18} />
          </button>

          <div className="attendance-date-display">
            <CalendarDays size={17} />
            <span>{formatLongDate(selectedDate)}</span>
          </div>

          <button
            type="button"
            className="attendance-date-arrow"
            onClick={() => handleDateChange(1)}
            aria-label="Tanggal berikutnya"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </section>

      <section className="attendance-summary-grid">
        <div className="attendance-summary-card">
          <div className="attendance-summary-icon blue">
            <Users size={21} />
          </div>
          <div>
            <p>Total Karyawan</p>
            <h3>{activeEmployees.length}</h3>
            <span>Karyawan aktif</span>
          </div>
        </div>

        <div className="attendance-summary-card">
          <div className="attendance-summary-icon green">
            <UserCheck size={21} />
          </div>
          <div>
            <p>Persentase Hadir</p>
            <h3>{attendancePercentage}%</h3>
            <span>Dari karyawan aktif</span>
          </div>
        </div>

        <div className="attendance-summary-card">
          <div className="attendance-summary-icon green">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <p>Total Hadir</p>
            <h3>{counts.Hadir}</h3>
            <span>Karyawan hadir</span>
          </div>
        </div>

        <div className="attendance-summary-card">
          <div className="attendance-summary-icon orange">
            <ClipboardCheck size={21} />
          </div>
          <div>
            <p>Total Izin</p>
            <h3>{counts.Izin}</h3>
            <span>Karyawan izin</span>
          </div>
        </div>

        <div className="attendance-summary-card">
          <div className="attendance-summary-icon purple">
            <Clock3 size={21} />
          </div>
          <div>
            <p>Total Sakit</p>
            <h3>{counts.Sakit}</h3>
            <span>Karyawan sakit</span>
          </div>
        </div>

        <div className="attendance-summary-card">
          <div className="attendance-summary-icon red">
            <AlertCircle size={21} />
          </div>
          <div>
            <p>Total Alpa</p>
            <h3>{counts.Alpa}</h3>
            <span>Tanpa keterangan</span>
          </div>
        </div>
      </section>

      <section className="attendance-table-section">
        <div className="attendance-section-heading">
          <div>
            <h3>Daftar Kehadiran Karyawan</h3>
            <p>
              Pilih status kehadiran setiap karyawan untuk tanggal yang dipilih.
            </p>
          </div>
          <span className="attendance-employee-count">
            {activeEmployees.length} Karyawan
          </span>
        </div>

        <div className="attendance-table-wrapper">
          <table className="attendance-table">
            <thead>
              <tr>
                <th>No.</th>
                <th>NIK</th>
                <th>Nama Karyawan</th>
                <th>Divisi</th>
                <th>Proses</th>
                <th>Status Kehadiran</th>
              </tr>
            </thead>

            <tbody>
              {activeEmployees.length > 0 ? (
                activeEmployees.map((employee, index) => {
                  const currentStatus = getEmployeeStatus(employee.id);

                  return (
                    <tr key={employee.id}>
                      <td>{index + 1}</td>
                      <td className="attendance-nik">
                        {employee.nik || "-"}
                      </td>
                      <td className="attendance-employee-name">
                        {employee.name}
                      </td>
                      <td>{employee.division || "-"}</td>
                      <td>{employee.process || "-"}</td>
                      <td>
                        <div className="attendance-status-options">
                          {statusOptions.map((option) => (
                            <button
                              type="button"
                              key={option.value}
                              title={option.value}
                              aria-label={`${option.value} untuk ${employee.name}`}
                              className={`attendance-status-option ${option.className} ${
                                currentStatus === option.value ? "selected" : ""
                              }`}
                              onClick={() =>
                                handleAttendance(employee.id, option.value)
                              }
                            >
                              {option.short}
                            </button>
                          ))}
                          <span className="attendance-current-status">
                            {currentStatus || "Belum diisi"}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="6" className="attendance-empty">
                    Belum ada karyawan aktif.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="attendance-table-footer">
          <span>
            Menampilkan {activeEmployees.length} karyawan aktif
          </span>
          <span>
            Tanggal: {formatShortDate(new Date(`${selectedDate}T00:00:00`))}
          </span>
        </div>
      </section>

      <section className="attendance-table-section attendance-recap-section">
        <div className="attendance-section-heading">
          <div>
            <h3>Rekap Absensi {selectedPeriod}</h3>
            <p>{periodDescription}</p>
          </div>
        </div>

        <div className="attendance-table-wrapper">
          <table className="attendance-table attendance-recap-table">
            <thead>
              <tr>
                <th>No.</th>
                <th>Nama Karyawan</th>
                <th>Divisi</th>
                <th>Total Hadir</th>
                <th>Total Izin</th>
                <th>Total Sakit</th>
                <th>Total Alpa</th>
              </tr>
            </thead>

            <tbody>
              {recapRows.length > 0 ? (
                recapRows.map((employee, index) => (
                  <tr key={employee.id}>
                    <td>{index + 1}</td>
                    <td className="attendance-employee-name">
                      {employee.name}
                    </td>
                    <td>{employee.division || "-"}</td>
                    <td>{employee.hadir}</td>
                    <td>{employee.izin}</td>
                    <td>{employee.sakit}</td>
                    <td>{employee.alpa}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="attendance-empty">
                    Belum ada data rekap absensi.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className="attendance-recap-note">
          Catatan: rekap ini masih menggunakan data status pada tampilan
          absensi saat ini. Data riwayat per tanggal/periode belum disimpan
          secara terpisah.
        </p>
      </section>
    </div>
  );
}

export default Attendance;
