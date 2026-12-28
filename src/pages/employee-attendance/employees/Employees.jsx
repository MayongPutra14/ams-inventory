import { useMemo, useState } from "react";
import {
  Search,
  RotateCcw,
  Plus,
  Eye,
  Pencil,
  UserX,
  X,
  CheckCircle2,
  MinusCircle,
  Users,
  UserCheck,
  UserMinus,
} from "lucide-react";
import "./Employees.css";

const divisionProcesses = {
  Manual: ["Lipat", "Lem Bottom", "Typing", "QC"],
  "Setting Inner": ["Inner", "Lem Tengah", "Lem Atas", "QC"],
};

export const initialEmployees = [
  {
    id: 1,
    nik: "AMS-2101",
    name: "Budi Santoso",
    role: "Kepala Regu",
    division: "Manual",
    process: "Lipat",
    startDate: "2021-03-15",
    status: "Aktif",
    attendanceSummary: "22 Hadir · 0 Izin · 1 Sakit · 0 Alpa",
    productionSummary: "14.200 pcs (Desember 2026)",
  },
  {
    id: 2,
    nik: "AMS-2204",
    name: "Siti Aminah",
    role: "Operator Produksi",
    division: "Manual",
    process: "Lem Bottom",
    startDate: "2022-06-01",
    status: "Aktif",
    attendanceSummary: "23 Hadir · 0 Izin · 0 Sakit · 0 Alpa",
    productionSummary: "11.850 pcs (Desember 2026)",
  },
  {
    id: 3,
    nik: "AMS-2211",
    name: "Agus Setiawan",
    role: "Operator Produksi",
    division: "Setting Inner",
    process: "Inner",
    startDate: "2022-08-12",
    status: "Aktif",
    attendanceSummary: "21 Hadir · 1 Izin · 1 Sakit · 0 Alpa",
    productionSummary: "9.640 pcs (Desember 2026)",
  },
  {
    id: 4,
    nik: "-",
    name: "Rina Marlina",
    role: "Staf QC",
    division: "Manual",
    process: "QC",
    startDate: "2023-01-10",
    status: "Aktif",
    attendanceSummary: "23 Hadir · 0 Izin · 0 Sakit · 0 Alpa",
    productionSummary: "18.400 pcs diperiksa (Desember 2026)",
  },
  {
    id: 5,
    nik: "AMS-2305",
    name: "Dedi Kurniawan",
    role: "Operator Produksi",
    division: "Setting Inner",
    process: "Lem Tengah",
    startDate: "2023-04-18",
    status: "Aktif",
    attendanceSummary: "20 Hadir · 2 Izin · 0 Sakit · 1 Alpa",
    productionSummary: "8.920 pcs (Desember 2026)",
  },
  {
    id: 6,
    nik: "AMS-2318",
    name: "Dewi Lestari",
    role: "Operator Produksi",
    division: "Manual",
    process: "Typing",
    startDate: "2023-09-05",
    status: "Aktif",
    attendanceSummary: "22 Hadir · 1 Izin · 0 Sakit · 0 Alpa",
    productionSummary: "10.300 pcs (Desember 2026)",
  },
  {
    id: 7,
    nik: "AMS-2402",
    name: "Hendra Wijaya",
    role: "Operator Produksi",
    division: "Setting Inner",
    process: "Lem Atas",
    startDate: "2024-02-01",
    status: "Aktif",
    attendanceSummary: "23 Hadir · 0 Izin · 0 Sakit · 0 Alpa",
    productionSummary: "12.100 pcs (Desember 2026)",
  },
  {
    id: 8,
    nik: "-",
    name: "Nurul Hidayah",
    role: "Staf QC",
    division: "Setting Inner",
    process: "QC",
    startDate: "2024-05-20",
    status: "Aktif",
    attendanceSummary: "22 Hadir · 0 Izin · 1 Sakit · 0 Alpa",
    productionSummary: "15.700 pcs diperiksa (Desember 2026)",
  },
  {
    id: 9,
    nik: "AMS-2009",
    name: "Rudi Hartono",
    role: "Operator Produksi",
    division: "Manual",
    process: "Lipat",
    startDate: "2020-11-04",
    status: "Nonaktif",
    attendanceSummary: "Arsip 2020–2025 tersimpan",
    productionSummary: "Arsip produksi tersimpan",
  },
  {
    id: 10,
    nik: "AMS-2115",
    name: "Yanti Susanti",
    role: "Operator Produksi",
    division: "Setting Inner",
    process: "Inner",
    startDate: "2021-07-19",
    status: "Nonaktif",
    attendanceSummary: "Arsip 2021–2025 tersimpan",
    productionSummary: "Arsip produksi tersimpan",
  },
];

const emptyForm = {
  name: "",
  nik: "",
  role: "",
  division: "Manual",
  process: "Lipat",
  startDate: "",
};

function formatIndoDate(date) {
  if (!date) return "-";

  const months = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
  ];

  const [year, month, day] = date.split("-");
  return `${Number(day)} ${months[Number(month) - 1]} ${year}`;
}

function Employees({ employees, setEmployees }) {
  const [search, setSearch] = useState("");
  const [division, setDivision] = useState("all");
  const [status, setStatus] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [modal, setModal] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [feedback, setFeedback] = useState("");

  const pageSize = 8;

  const filteredEmployees = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return employees.filter((employee) => {
      const matchSearch =
        !keyword ||
        employee.name.toLowerCase().includes(keyword) ||
        employee.nik.toLowerCase().includes(keyword);

      const matchDivision =
        division === "all" || employee.division === division;

      const matchStatus =
        status === "all" || employee.status === status;

      return matchSearch && matchDivision && matchStatus;
    });
  }, [employees, search, division, status]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredEmployees.length / pageSize)
  );

  const pageEmployees = filteredEmployees.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const activeCount = employees.filter(
    (employee) => employee.status === "Aktif"
  ).length;

  const inactiveCount = employees.length - activeCount;

  function resetFilters() {
    setSearch("");
    setDivision("all");
    setStatus("all");
    setCurrentPage(1);
  }

  function openAddModal() {
    setForm(emptyForm);
    setSelectedEmployee(null);
    setModal("add");
  }

  function openEditModal(employee) {
    setSelectedEmployee(employee);
    setForm({
      name: employee.name,
      nik: employee.nik === "-" ? "" : employee.nik,
      role: employee.role,
      division: employee.division,
      process: employee.process,
      startDate: employee.startDate,
    });
    setModal("edit");
  }

  function openDetailModal(employee) {
    setSelectedEmployee(employee);
    setModal("detail");
  }

  function openStatusModal(employee) {
    setSelectedEmployee(employee);
    setModal("status");
  }

  function closeModal() {
    setModal(null);
    setSelectedEmployee(null);
  }

  function handleDivisionChange(value) {
    const availableProcesses = divisionProcesses[value];

    setForm((previous) => ({
      ...previous,
      division: value,
      process: availableProcesses[0],
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (
      !form.name.trim() ||
      !form.role.trim() ||
      !form.division ||
      !form.process ||
      !form.startDate
    ) {
      return;
    }

    if (modal === "edit" && selectedEmployee) {
      setEmployees((previous) =>
        previous.map((employee) =>
          employee.id === selectedEmployee.id
            ? {
                ...employee,
                ...form,
                nik: form.nik.trim() || "-",
              }
            : employee
        )
      );

      setFeedback(
        `Data karyawan "${form.name}" berhasil diperbarui.`
      );
    } else {
      const newEmployee = {
        id: Date.now(),
        ...form,
        nik: form.nik.trim() || "-",
        status: "Aktif",
        attendanceSummary: "Belum ada riwayat absensi",
        productionSummary: "Belum ada riwayat produksi",
      };

      setEmployees((previous) => [newEmployee, ...previous]);
      setCurrentPage(1);
      setFeedback(
        `Karyawan baru "${form.name}" berhasil ditambahkan.`
      );
    }

    closeModal();
  }

  function handleToggleStatus() {
    if (!selectedEmployee) return;

    const newStatus =
      selectedEmployee.status === "Aktif" ? "Nonaktif" : "Aktif";

    setEmployees((previous) =>
      previous.map((employee) =>
        employee.id === selectedEmployee.id
          ? { ...employee, status: newStatus }
          : employee
      )
    );

    setFeedback(
      `Status karyawan "${selectedEmployee.name}" berhasil diubah menjadi ${newStatus}.`
    );

    closeModal();
  }

  return (
    <div className="employees-page">
      <div className="employees-heading">
        <div>
          <h2>Data Karyawan</h2>
          <p>
            Kelola informasi dan status seluruh karyawan PT AMS.
          </p>
        </div>

        <button className="employee-primary-button" onClick={openAddModal}>
          <Plus size={17} />
          Tambah Karyawan
        </button>
      </div>

      {feedback && (
        <div className="employee-feedback">
          <CheckCircle2 size={18} />
          <span>{feedback}</span>
          <button
            type="button"
            aria-label="Tutup pemberitahuan"
            onClick={() => setFeedback("")}
          >
            <X size={17} />
          </button>
        </div>
      )}

      <div className="employee-summary-grid">
        <SummaryCard
          icon={<Users size={21} />}
          title="Total Karyawan"
          value={employees.length}
        />
        <SummaryCard
          icon={<UserCheck size={21} />}
          title="Karyawan Aktif"
          value={activeCount}
        />
        <SummaryCard
          icon={<UserMinus size={21} />}
          title="Karyawan Nonaktif"
          value={inactiveCount}
        />
      </div>

      <section className="employee-filter-card">
        <div className="employee-filter-field employee-search-field">
          <label htmlFor="employee-search">Cari Karyawan</label>
          <div className="employee-search-input">
            <Search size={17} />
            <input
              id="employee-search"
              type="text"
              placeholder="Cari nama karyawan atau NIK..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>

        <div className="employee-filter-field">
          <label htmlFor="employee-division">Divisi</label>
          <select
            id="employee-division"
            value={division}
            onChange={(event) => {
              setDivision(event.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="all">Semua Divisi</option>
            <option value="Manual">Manual</option>
            <option value="Setting Inner">Setting Inner</option>
          </select>
        </div>

        <div className="employee-filter-field">
          <label htmlFor="employee-status">Status</label>
          <select
            id="employee-status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="all">Semua Status</option>
            <option value="Aktif">Aktif</option>
            <option value="Nonaktif">Nonaktif</option>
          </select>
        </div>

        <button
          type="button"
          className="employee-reset-button"
          onClick={resetFilters}
        >
          <RotateCcw size={15} />
          Reset
        </button>
      </section>

      <section className="employee-table-card">
        <div className="employee-table-wrapper">
          <table className="employee-table">
            <thead>
              <tr>
                <th>No.</th>
                <th>NIK</th>
                <th>Nama Karyawan</th>
                <th>Jabatan / Bagian</th>
                <th>Divisi</th>
                <th>Proses Produksi</th>
                <th>Tanggal Masuk</th>
                <th>Status</th>
                <th className="employee-action-heading">Aksi</th>
              </tr>
            </thead>

            <tbody>
              {pageEmployees.map((employee, index) => (
                <tr key={employee.id}>
                  <td>{(currentPage - 1) * pageSize + index + 1}</td>
                  <td>{employee.nik}</td>
                  <td className="employee-name-cell">
                    {employee.name}
                  </td>
                  <td>{employee.role}</td>
                  <td>{employee.division}</td>
                  <td>{employee.process}</td>
                  <td>{formatIndoDate(employee.startDate)}</td>
                  <td>
                    <StatusBadge status={employee.status} />
                  </td>
                  <td>
                    <div className="employee-actions">
                      <button
                        type="button"
                        title="Lihat Detail"
                        aria-label={`Lihat detail ${employee.name}`}
                        onClick={() => openDetailModal(employee)}
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        type="button"
                        title="Edit Karyawan"
                        aria-label={`Edit ${employee.name}`}
                        onClick={() => openEditModal(employee)}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        className={
                          employee.status === "Aktif"
                            ? "employee-deactivate-action"
                            : "employee-activate-action"
                        }
                        title={
                          employee.status === "Aktif"
                            ? "Nonaktifkan"
                            : "Aktifkan"
                        }
                        aria-label={
                          employee.status === "Aktif"
                            ? `Nonaktifkan ${employee.name}`
                            : `Aktifkan ${employee.name}`
                        }
                        onClick={() => openStatusModal(employee)}
                      >
                        {employee.status === "Aktif" ? (
                          <UserX size={16} />
                        ) : (
                          <UserCheck size={16} />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {pageEmployees.length === 0 && (
            <div className="employee-empty-state">
              <Users size={30} />
              <h3>Tidak ada data karyawan yang sesuai filter</h3>
              <p>
                Ubah kata kunci pencarian atau reset filter untuk
                melihat seluruh data.
              </p>
            </div>
          )}
        </div>

        <div className="employee-pagination">
          <span>
            Menampilkan{" "}
            {filteredEmployees.length === 0
              ? 0
              : (currentPage - 1) * pageSize + 1}
            –{Math.min(currentPage * pageSize, filteredEmployees.length)}{" "}
            dari {filteredEmployees.length} karyawan
          </span>

          <div className="employee-pagination-controls">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((page) => page - 1)}
            >
              Sebelumnya
            </button>

            <span>
              Halaman {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((page) => page + 1)}
            >
              Berikutnya
            </button>
          </div>
        </div>
      </section>

      {modal === "add" || modal === "edit" ? (
        <Modal
          title={
            modal === "add"
              ? "Tambah Karyawan Baru"
              : "Edit Data Karyawan"
          }
          onClose={closeModal}
        >
          <form className="employee-form" onSubmit={handleSubmit}>
            <FormField label="Nama Lengkap" required>
              <input
                type="text"
                placeholder="Contoh: Siti Rahmawati"
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                required
              />
            </FormField>

            <div className="employee-form-grid">
              <FormField label="NIK (Opsional)">
                <input
                  type="text"
                  placeholder="Contoh: AMS-2409"
                  value={form.nik}
                  onChange={(event) =>
                    setForm({ ...form, nik: event.target.value })
                  }
                />
              </FormField>

              <FormField label="Jabatan / Bagian" required>
                <input
                  type="text"
                  placeholder="Contoh: Operator Produksi"
                  value={form.role}
                  onChange={(event) =>
                    setForm({ ...form, role: event.target.value })
                  }
                  required
                />
              </FormField>
            </div>

            <div className="employee-form-grid">
              <FormField label="Divisi" required>
                <select
                  value={form.division}
                  onChange={(event) =>
                    handleDivisionChange(event.target.value)
                  }
                >
                  <option value="Manual">Manual</option>
                  <option value="Setting Inner">Setting Inner</option>
                </select>
              </FormField>

              <FormField label="Proses Produksi" required>
                <select
                  value={form.process}
                  onChange={(event) =>
                    setForm({ ...form, process: event.target.value })
                  }
                >
                  {divisionProcesses[form.division].map((process) => (
                    <option key={process} value={process}>
                      {process}
                    </option>
                  ))}
                </select>
              </FormField>
            </div>

            <FormField label="Tanggal Mulai Bekerja" required>
              <input
                type="date"
                value={form.startDate}
                onChange={(event) =>
                  setForm({ ...form, startDate: event.target.value })
                }
                required
              />
            </FormField>

            <div className="employee-modal-footer">
              <button
                type="button"
                className="employee-secondary-button"
                onClick={closeModal}
              >
                Batal
              </button>
              <button type="submit" className="employee-primary-button">
                {modal === "add" ? "Simpan Karyawan" : "Simpan Perubahan"}
              </button>
            </div>
          </form>
        </Modal>
      ) : null}

      {modal === "detail" && selectedEmployee && (
        <Modal title="Detail Karyawan" onClose={closeModal}>
          <div className="employee-detail-content">
            <DetailSection title="Informasi Pribadi">
              <DetailItem
                label="Nama Lengkap"
                value={selectedEmployee.name}
              />
              <DetailItem label="NIK" value={selectedEmployee.nik} />
              <DetailItem
                label="Tanggal Mulai Bekerja"
                value={formatIndoDate(selectedEmployee.startDate)}
              />
            </DetailSection>

            <DetailSection title="Informasi Kepegawaian">
              <DetailItem
                label="Jabatan / Bagian"
                value={selectedEmployee.role}
              />
              <DetailItem
                label="Divisi"
                value={selectedEmployee.division}
              />
              <DetailItem
                label="Proses Produksi"
                value={selectedEmployee.process}
              />
              <div className="employee-detail-item">
                <span>Status Karyawan</span>
                <StatusBadge status={selectedEmployee.status} />
              </div>
            </DetailSection>

            <DetailSection title="Riwayat Karyawan">
              <DetailItem
                label="Riwayat Absensi"
                value={selectedEmployee.attendanceSummary}
              />
              <DetailItem
                label="Riwayat Produksi"
                value={selectedEmployee.productionSummary}
              />
            </DetailSection>
          </div>

          <div className="employee-modal-footer">
            <button
              type="button"
              className="employee-secondary-button"
              onClick={closeModal}
            >
              Tutup
            </button>
          </div>
        </Modal>
      )}

      {modal === "status" && selectedEmployee && (
        <Modal
          title={
            selectedEmployee.status === "Aktif"
              ? "Nonaktifkan Karyawan?"
              : "Aktifkan Karyawan?"
          }
          onClose={closeModal}
        >
          <div className="employee-confirm-content">
            <div className="employee-confirm-icon">
              {selectedEmployee.status === "Aktif" ? (
                <UserX size={25} />
              ) : (
                <UserCheck size={25} />
              )}
            </div>

            <p>
              Apakah Anda yakin ingin{" "}
              {selectedEmployee.status === "Aktif"
                ? "menonaktifkan"
                : "mengaktifkan kembali"}{" "}
              karyawan <strong>{selectedEmployee.name}</strong>?
            </p>

            <span>
              {selectedEmployee.status === "Aktif"
                ? "Karyawan yang dinonaktifkan tidak akan muncul pada input absensi mendatang secara default. Riwayat absensi dan produksi tetap tersimpan."
                : "Karyawan yang diaktifkan kembali dapat dimasukkan ke dalam proses absensi dan produksi mendatang."}
            </span>
          </div>

          <div className="employee-modal-footer">
            <button
              type="button"
              className="employee-secondary-button"
              onClick={closeModal}
            >
              Batal
            </button>

            <button
              type="button"
              className={
                selectedEmployee.status === "Aktif"
                  ? "employee-danger-button"
                  : "employee-primary-button"
              }
              onClick={handleToggleStatus}
            >
              {selectedEmployee.status === "Aktif"
                ? "Ya, Nonaktifkan"
                : "Ya, Aktifkan"}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function SummaryCard({ icon, title, value }) {
  return (
    <div className="employee-summary-card">
      <div className="employee-summary-icon">{icon}</div>
      <div>
        <p>{title}</p>
        <h3>{value}</h3>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const isActive = status === "Aktif";

  return (
    <span
      className={`employee-status-badge ${
        isActive ? "is-active" : "is-inactive"
      }`}
    >
      {isActive ? (
        <CheckCircle2 size={14} />
      ) : (
        <MinusCircle size={14} />
      )}
      {status}
    </span>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="employee-modal-backdrop" onMouseDown={onClose}>
      <section
        className="employee-modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="employee-modal-header">
          <h3>{title}</h3>
          <button
            type="button"
            aria-label="Tutup dialog"
            onClick={onClose}
          >
            <X size={19} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

function FormField({ label, required, children }) {
  return (
    <label className="employee-form-field">
      <span>
        {label} {required && <b>*</b>}
      </span>
      {children}
    </label>
  );
}

function DetailSection({ title, children }) {
  return (
    <section className="employee-detail-section">
      <h4>{title}</h4>
      <div className="employee-detail-grid">{children}</div>
    </section>
  );
}

function DetailItem({ label, value }) {
  return (
    <div className="employee-detail-item">
      <span>{label}</span>
      <strong>{value || "-"}</strong>
    </div>
  );
}

export default Employees;
