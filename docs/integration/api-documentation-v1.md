# Dokumentasi API v1 — PT AMS Operational Management System

Dokumentasi ini ditujukan untuk kebutuhan integrasi frontend. Seluruh perilaku, field, dan status code mengacu pada `docs/implementations-log.md`.

## Overview & Konvensi Global

| Aspek        | Ketentuan                                                                                                  |
| ------------ | ---------------------------------------------------------------------------------------------------------- |
| Base URL     | `/api/v1`                                                                                                  |
| Content-Type | `application/json` untuk request/response JSON; export laporan mengembalikan binary (dibahas pada Tahap 2) |
| Autentikasi  | `Authorization: Bearer <token>` untuk seluruh endpoint kecuali `GET /health` dan `POST /auth/login`        |
| Role         | Single role `super_admin` (tidak ada register/refresh token)                                               |
| Format ID    | UUID string `CHAR(36)` untuk seluruh ID dan foreign key                                                    |
| Zona waktu   | WIB (`+07:00`); timestamp berformat `YYYY-MM-DDTHH:mm:ss+07:00`, tanggal `YYYY-MM-DD`, bulan `YYYY-MM`     |
| Format JSON  | Key `camelCase`; angka `DECIMAL` dikirim sebagai angka JSON                                                |
| Pesan        | Seluruh `message` sukses/error berbahasa Indonesia                                                         |
| Versi API    | Semua route aktif dimount di bawah `/api/v1`; route legacy `/api/*` mengembalikan `404 NOT_FOUND`          |

## Standard Response Envelope & Error Handling

### Success Envelope

```json
{
  "status": "success",
  "message": "Data berhasil diambil",
  "data": {}
}
```

### Error Envelope

```json
{
  "status": "error",
  "message": "Pesan error berbahasa Indonesia",
  "data": {
    "code": "VALIDATION_ERROR",
    "errors": [
      { "field": "fieldName", "message": "Pesan validasi berbahasa Indonesia" }
    ]
  }
}
```

`data.errors` hanya disertakan bila error berkaitan dengan validasi/field tertentu. Body JSON tidak valid menghasilkan `400 VALIDATION_ERROR` dengan pesan Indonesia.

### Contoh Error Global

`401 UNAUTHORIZED` (token hilang, format salah, invalid, expired, user tidak aktif, atau role bukan `super_admin`):

```json
{
  "status": "error",
  "message": "Autentikasi diperlukan",
  "data": { "code": "UNAUTHORIZED" }
}
```

`500 INTERNAL_SERVER_ERROR` (detail internal dimasking):

```json
{
  "status": "error",
  "message": "Terjadi kesalahan pada server",
  "data": { "code": "INTERNAL_SERVER_ERROR" }
}
```

Catatan: teks `message` pada contoh `401` bersifat ilustratif; yang mengikat adalah envelope dan `data.code`.

### Pemetaan HTTP Status & `data.code`

| HTTP  | `data.code` umum                                                                         | Keterangan                                             |
| ----- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `200` | —                                                                                        | Sukses                                                 |
| `201` | —                                                                                        | Berhasil membuat resource                              |
| `400` | `VALIDATION_ERROR`, `BUSINESS_RULE_VIOLATION`                                            | Payload/query tidak valid atau melanggar aturan bisnis |
| `401` | `UNAUTHORIZED`                                                                           | Autentikasi gagal/tidak valid                          |
| `404` | `NOT_FOUND`                                                                              | Resource/route tidak ditemukan                         |
| `409` | `CONFLICT`, `DUPLICATE_DATA`, `INSUFFICIENT_STOCK`, `ALREADY_FINAL`, `ALREADY_CONFIRMED` | Konflik state/data atau stok tidak mencukupi           |
| `500` | `INTERNAL_SERVER_ERROR`                                                                  | Kesalahan server (pesan dimasking)                     |

### Daftar Lengkap `data.code`

| Kode                      | Makna                                                               |
| ------------------------- | ------------------------------------------------------------------- |
| `VALIDATION_ERROR`        | Validasi input/parameter gagal                                      |
| `BUSINESS_RULE_VIOLATION` | Pelanggaran aturan bisnis (mis. recording mode proses tidak sesuai) |
| `UNAUTHORIZED`            | Token/autentikasi tidak valid                                       |
| `NOT_FOUND`               | Data atau endpoint tidak ditemukan                                  |
| `CONFLICT`                | Konflik state bisnis                                                |
| `DUPLICATE_DATA`          | Data duplikat (unik)                                                |
| `INSUFFICIENT_STOCK`      | Saldo stok tidak mencukupi                                          |
| `ALREADY_FINAL`           | Dokumen sudah berstatus final                                       |
| `ALREADY_CONFIRMED`       | Dokumen sudah dikonfirmasi                                          |
| `INTERNAL_SERVER_ERROR`   | Error internal server                                               |

### Pagination

- Query: `page` (default `1`, bilangan bulat ≥ 1), `limit` (default `20`, bilangan bulat 1–100; di atas 100 → `400`).
- Response daftar ber-pagination: `data: { items: [...], meta: { page, limit, totalItems, totalPages } }`.
- `totalPages = ceil(totalItems / limit)`.
- Tidak semua endpoint daftar memakai pagination: `GET /master-data/divisions` dan `GET /master-data/production-processes` mengembalikan `data.items` tanpa `meta`.

## Daftar Enum & Konstanta

| Konstanta                | Nilai / Aturan                                                                                                                                       |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ROLES`                  | `super_admin`                                                                                                                                        |
| `EMPLOYEE_STATUSES`      | `Active`, `Inactive`                                                                                                                                 |
| `ATTENDANCE_STATUSES`    | `Hadir`, `Izin`, `Sakit`, `Alpa`                                                                                                                     |
| `DIVISIONS`              | `Manual`, `Setting Inner`                                                                                                                            |
| `PRODUCTION_PROCESSES`   | `Lipat`, `Lem Bottom`, `Typing`, `QC`, `Inner`, `Lem Tengah`, `Lem Atas`                                                                             |
| `STOCK_CATEGORIES`       | `Material`, `WIP`, `FG`, `NG`, `Repair`                                                                                                              |
| `REPORT_STATUSES`        | `Draft`, `Final`                                                                                                                                     |
| `RECORDING_MODES`        | `Individual`, `Group`                                                                                                                                |
| `GOODS_RECEIPT_TYPES`    | `Incoming`, `Retur dari HWI`                                                                                                                         |
| `DELIVERY_NOTE_STATUSES` | `Draft`, `Confirmed`                                                                                                                                 |
| `REPAIR_STATUSES`        | `Pending QC`, `In Repair`, `Passed`, `Failed`                                                                                                        |
| `STOCK_OPNAME_STATUSES`  | `Draft`, `Approved`                                                                                                                                  |
| `UNIT_TYPES`             | `bag`, `inner`, `cover_inner`, `cover_outer`, `valve`, `glue`                                                                                        |
| `HOUR_SLOTS`             | `07:00-08:00`, `08:00-09:00`, `09:00-10:00`, `10:00-11:00`, `11:00-12:00`, `13:00-14:00`, `14:00-15:00`, `15:00-16:00`, `16:00-17:00`, `17:00-18:00` |
| `MOVEMENT_TYPES`         | `Goods Receipt`, `Return from HWI`, `Delivery Note Shipment`, `Daily Production`, `Material Usage`, `Repair`, `Stock Opname`                         |
| `REFERENCE_TYPES`        | `goods_receipt`, `delivery_note_ams`, `daily_report`, `repair`, `stock_opname`                                                                       |

### Unit & Konversi

| `unitType`    | `allowedUnits`     | `baseUnit` | `pcsPerBal` | `requiresLot` | Catatan              |
| ------------- | ------------------ | ---------- | ----------- | ------------- | -------------------- |
| `bag`         | `["pallet","pcs"]` | `pcs`      | `null`      | `true`        | Kemasan variabel     |
| `inner`       | `["bal","pcs"]`    | `pcs`      | `25`        | `false`       | Inner 1 bal = 25 pcs |
| `cover_inner` | `["bal"]`          | `pcs`      | `null`      | `false`       | Kemasan variabel     |
| `cover_outer` | `["bal"]`          | `pcs`      | `null`      | `false`       | Kemasan variabel     |
| `valve`       | `["pcs"]`          | `pcs`      | —           | `false`       | Satuan dasar pcs     |
| `glue`        | `["KG"]`           | `KG`       | —           | `false`       | Satuan dasar KG      |

Konversi tetap: Inner `1 bal = 25 pcs` (via `pcsPerBal`). Untuk kemasan variabel, `quantityInBaseUnit` wajib diisi pada transaksi material usage. Unit `allowedUnits` dicocokkan case-insensitive dan dinormalisasi.

## Ringkasan Aturan Bisnis untuk Frontend

| Aturan            | Ringkasan                                                                                                                               |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Operator produksi | Operator/anggota grup harus karyawan `Active` dan memiliki absensi `Hadir` pada tanggal produksi                                        |
| Recording mode    | Proses `Typing` dan `QC` wajib `Group`; proses lain wajib `Individual`                                                                  |
| Hour slot         | Hanya 10 slot di `HOUR_SLOTS`; slot `12:00–13:00` tidak tersedia                                                                        |
| Draft vs Final    | Draft dapat diubah bebas tanpa efek stok/target; Final memposting efek stok dan dihitung dalam capaian target/dashboard                 |
| Edit/Delete Final | Edit/delete laporan Final melakukan reversal lalu re-apply/idempotent tanpa duplikasi stock posting                                     |
| LOT               | Item yang `requiresLot` (Bag) wajib memiliki LOT; LOT harus cocok dengan menu                                                           |
| Outbound          | Pengurangan stok outbound hanya terjadi saat AMS delivery note dikonfirmasi (`confirm-shipment`)                                        |
| Preview dampak    | Gunakan `GET /stock-impact` sebelum edit/delete transaksi atau confirm shipment (dibahas pada Tahap 2)                                  |
| Soft delete       | Employee memakai deaktivasi; laporan harian memakai soft-delete dengan `audit_logs`; transaksi terhapus dikecualikan dari laporan aktif |
| Periode absensi   | `period_11_25` = tanggal 11–25; `period_26_10` = tanggal 26 s.d. tanggal 10 bulan berikutnya (rollover Desember→Januari)                |
| Auth              | Hanya `super_admin`; tidak ada endpoint `register` atau `refresh`                                                                       |

## Referensi Endpoint — Batch 1

Seluruh endpoint pada Batch 1 memerlukan Bearer token kecuali `GET /health` dan `POST /auth/login`. Error `401` dan `500` mengikuti contoh global di atas dan tidak diulang pada tiap endpoint.

### Health & Auth

#### `GET /api/v1/health` (Public)

- Request: tanpa parameter/body.
- Response `200`: `{ status: "success", message: "Server berjalan dengan baik", data: { healthy: true, timestamp: "2026-12-28T10:00:00+07:00" } }`.

#### `POST /api/v1/auth/login` (Public)

- Request body:
  - `email` — required, string
  - `password` — required, string
- Response `200`:
  ```json
  {
    "status": "success",
    "message": "Login berhasil",
    "data": {
      "token": "<JWT>",
      "tokenType": "Bearer",
      "user": {
        "id": "00000000-0000-4000-8000-000000000001",
        "name": "Super Admin",
        "email": "admin@ptams.local",
        "role": "super_admin"
      }
    }
  }
  ```
- Status codes: `200`, `400 VALIDATION_ERROR` (email/password kosong), `401 UNAUTHORIZED` (kredensial salah, akun nonaktif, atau role bukan `super_admin`).
- Catatan: token JWT memuat `role: "super_admin"`; tidak ada cookie refresh token.

#### `GET /api/v1/auth/me` (Bearer)

- Response `200`: `{ status: "success", message: "Data profil berhasil diambil", data: { user: { id, name, email, role } } }`.
- Status codes: `200`, `401`.
- Catatan: field `password` tidak pernah dikembalikan.

#### `POST /api/v1/auth/logout` (Bearer)

- Response `200`: `{ status: "success", message: "Logout berhasil", data: { loggedOut: true } }`.
- Status codes: `200`, `401`.
- Catatan: JWT bersifat stateless; logout tidak menghapus token di server.

#### Endpoint Auth yang Tidak Tersedia

- `POST /api/v1/auth/register` dan `POST /api/v1/auth/refresh` sudah dihapus dan mengembalikan `404 NOT_FOUND` dengan envelope `{ status: "error", message: "Endpoint tidak ditemukan", data: { code: "NOT_FOUND" } }`.

---

### Master Data

Base path: `/api/v1/master-data`. Seluruh endpoint memerlukan Bearer token. List ber-pagination menggunakan `items` + `meta`.

#### Divisions

`GET /api/v1/master-data/divisions`

- Request: tanpa parameter.
- Response `200`: `{ status: "success", message: "Data divisi berhasil diambil", data: { items: [<Division>] } }` (tanpa `meta`).
- Status codes: `200`, `401`.

**`<Division>`**

| Field                    | Tipe                               | Keterangan                                  |
| ------------------------ | ---------------------------------- | ------------------------------------------- |
| `id`                     | UUID                               | required (response)                         |
| `name`                   | string                             | required                                    |
| `code`                   | string                             | required                                    |
| `isActive`               | boolean                            | required                                    |
| `createdAt`, `updatedAt` | timestamp WIB                      | required                                    |
| `processes`              | array `<ProductionProcessSummary>` | `[{ id, name, divisionId, recordingMode }]` |

Catatan: data seed `Manual` dan `Setting Inner` masing-masing memiliki `QC` dengan `recordingMode: "Group"`.

#### Production Processes

`GET /api/v1/master-data/production-processes`

- Query: `divisionId` (UUID, optional; invalid → `400 VALIDATION_ERROR`).
- Response `200`: `{ status: "success", message: "Data proses produksi berhasil diambil", data: { items: [<ProductionProcess>] } }` (tanpa `meta`).
- Status codes: `200`, `400`, `401`.

**`<ProductionProcess>`**

| Field                    | Tipe                   | Keterangan |
| ------------------------ | ---------------------- | ---------- |
| `id`                     | UUID                   | required   |
| `name`                   | string                 | required   |
| `divisionId`             | UUID                   | required   |
| `recordingMode`          | enum `RECORDING_MODES` | required   |
| `isActive`               | boolean                | required   |
| `createdAt`, `updatedAt` | timestamp WIB          | required   |

#### Items

**`<Item>`** (shape objek detail/create/update)

| Field                    | Tipe              | Keterangan                                        |
| ------------------------ | ----------------- | ------------------------------------------------- |
| `id`                     | UUID              | required (response)                               |
| `itemCode`               | string \| null    | optional/nullable                                 |
| `name`                   | string            | required                                          |
| `unitType`               | enum `UNIT_TYPES` | required                                          |
| `allowedUnits`           | string[]          | required; sesuai aturan tipe unit                 |
| `baseUnit`               | string            | required                                          |
| `pcsPerBal`              | number \| null    | nullable (`25` untuk Inner, `null` untuk lainnya) |
| `requiresLot`            | boolean           | required                                          |
| `isActive`               | boolean           | required                                          |
| `createdAt`, `updatedAt` | timestamp WIB     | required                                          |

Endpoint:

| Method & Path       | Request                                                                                                                                                  | Response                                                                   | Status Codes                                                                           |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `GET /items`        | Query optional: `page`, `limit`, `search` (nama/kode), `isActive` (`true`/`false`/`1`/`0`)                                                               | `message: "Data item berhasil diambil"`, `data: { items: [<Item>], meta }` | `200`, `400`, `401`                                                                    |
| `POST /items`       | Body `<Item>` tanpa `id`/timestamp: `itemCode` optional/nullable; `name`, `unitType`, `allowedUnits`, `baseUnit`, `pcsPerBal`, `requiresLot`, `isActive` | `201`, envelope sukses, `data: <Item>`                                     | `201`, `400`, `401`, `409 DUPLICATE_DATA` (kode item duplikat)                         |
| `GET /items/:id`    | Path UUID                                                                                                                                                | `data: <Item>`                                                             | `200`, `401`, `404 NOT_FOUND`                                                          |
| `PUT /items/:id`    | Body sama dengan create                                                                                                                                  | `data: <Item>`                                                             | `200`, `400`, `401`, `404`, `409`                                                      |
| `DELETE /items/:id` | Path UUID                                                                                                                                                | `data: { id }`                                                             | `200`, `401`, `404`, `409 CONFLICT` (masih direferensikan; sarankan `isActive: false`) |

Catatan: pesan sukses create/update/delete item tidak dirinci di log; gunakan envelope standar dengan pesan Indonesia.

#### Menus

**`<Menu>`**

| Field                    | Tipe          | Keterangan                                  |
| ------------------------ | ------------- | ------------------------------------------- |
| `id`                     | UUID          | required (response)                         |
| `name`                   | string        | required                                    |
| `code`                   | string        | required                                    |
| `isActive`               | boolean       | required                                    |
| `createdAt`, `updatedAt` | timestamp WIB | required                                    |
| `lots`                   | array `<Lot>` | hanya pada response detail `GET /menus/:id` |

**`<Lot>`**

| Field                    | Tipe          | Keterangan            |
| ------------------------ | ------------- | --------------------- |
| `id`                     | UUID          | required              |
| `menuId`                 | UUID          | required              |
| `menuName`               | string        | required              |
| `lotNumber`              | string        | required; unik global |
| `createdAt`, `updatedAt` | timestamp WIB | required              |

Endpoint:

| Method & Path       | Request                                                           | Response                          | Status Codes                                                                                        |
| ------------------- | ----------------------------------------------------------------- | --------------------------------- | --------------------------------------------------------------------------------------------------- |
| `GET /menus`        | Query optional: `page`, `limit`, `search` (nama/kode), `isActive` | `data: { items: [<Menu>], meta }` | `200`, `400`, `401`                                                                                 |
| `POST /menus`       | Body: `name`, `code`, `isActive` (required)                       | `201`, `data: <Menu>`             | `201`, `400`, `401`, `409 DUPLICATE_DATA` (nama/kode duplikat)                                      |
| `GET /menus/:id`    | Path UUID                                                         | `data: <Menu>` dengan `lots[]`    | `200`, `401`, `404`                                                                                 |
| `PUT /menus/:id`    | Body sama dengan create                                           | `data: <Menu>`                    | `200`, `400`, `401`, `404`, `409`                                                                   |
| `DELETE /menus/:id` | Path UUID                                                         | `data: { id }`                    | `200`, `401`, `404`, `409 CONFLICT` (masih direferensikan termasuk LOT; sarankan `isActive: false`) |

#### Lots

- Endpoint:
  - `GET /api/v1/master-data/lots` — query optional `menuId` (UUID), `search` (nomor LOT), `page`, `limit`; response `data: { items: [<Lot>], meta }`; status `200`, `400`, `401`.
  - `POST /api/v1/master-data/lots` — body required `menuId` (UUID), `lotNumber` (string); response `201` dengan `data: <Lot>`; status `201`, `400`, `401`, `409 DUPLICATE_DATA` (duplikat global atau LOT sudah terkait menu lain/reassignment).
  - `GET /api/v1/master-data/lots/:id` — response `200` `data: <Lot>`; status `200`, `401`, `404`.
- Catatan: LOT tidak memiliki endpoint `PUT`/`DELETE` sesuai kontrak.

#### Defect Types, Transporters, & Drivers

Object shape bersama:

**`<NamedMaster>`**: `{ id, name, isActive, createdAt, updatedAt }`.

- `id` UUID, `name` string, `isActive` boolean, timestamp WIB.
- Berlaku untuk resource:
  - `/api/v1/master-data/defect-types`
  - `/api/v1/master-data/transporters`
  - `/api/v1/master-data/drivers`

Endpoint per resource:

| Method & Path         | Request                                                                               | Response                                 | Status Codes                                              |
| --------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------- | --------------------------------------------------------- |
| `GET /<resource>`     | Query optional: `page`, `limit`, `search` (nama), `isActive` (`true`/`false`/`1`/`0`) | `data: { items: [<NamedMaster>], meta }` | `200`, `400`, `401`                                       |
| `POST /<resource>`    | Body: `name` required; `isActive` optional, default `true`                            | `201`, `data: <NamedMaster>`             | `201`, `400`, `401`, `409 DUPLICATE_DATA` (nama duplikat) |
| `PUT /<resource>/:id` | Body sama dengan create                                                               | `data: <NamedMaster>`                    | `200`, `400`, `401`, `404`, `409 DUPLICATE_DATA`          |

- Catatan: tidak ada endpoint `DELETE` untuk defect types, transporters, dan drivers. Pesan sukses create/update memakai pesan Indonesia sesuai tipe resource (tipe cacat/transporter/pengemudi).

#### Vehicles

**`<Vehicle>`**

| Field                    | Tipe          | Keterangan                                   |
| ------------------------ | ------------- | -------------------------------------------- |
| `id`                     | UUID          | required (response)                          |
| `registrationNumber`     | string        | required; unik                               |
| `vehicleType`            | string        | required                                     |
| `transporterId`          | UUID          | required; harus merujuk transporter yang ada |
| `transporterName`        | string        | response                                     |
| `isActive`               | boolean       | required                                     |
| `createdAt`, `updatedAt` | timestamp WIB | required                                     |

Endpoint:

| Method & Path       | Request                                                                                                   | Response                             | Status Codes                                                                                                                                                                                       |
| ------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /vehicles`     | Query optional: `page`, `limit`, `search` (nomor registrasi/jenis kendaraan/nama transporter), `isActive` | `data: { items: [<Vehicle>], meta }` | `200`, `400`, `401`                                                                                                                                                                                |
| `POST /vehicles`    | Body: `registrationNumber`, `vehicleType`, `transporterId`, `isActive`                                    | `201`, `data: <Vehicle>`             | `201`, `400 VALIDATION_ERROR` (termasuk `transporterId` tidak valid/tidak ditemukan dengan `errors[{ field: "transporterId", message }]`), `401`, `409 DUPLICATE_DATA` (nomor registrasi duplikat) |
| `PUT /vehicles/:id` | Body sama dengan create                                                                                   | `data: <Vehicle>`                    | `200`, `400`, `401`, `404`, `409 DUPLICATE_DATA`                                                                                                                                                   |

- Catatan: tidak ada endpoint `DELETE` untuk vehicles.

---

### Employees

Base path: `/api/v1/employees`. Seluruh endpoint memerlukan Bearer token.

**`<Employee>`**

| Field                    | Tipe                     | Keterangan                                                     |
| ------------------------ | ------------------------ | -------------------------------------------------------------- |
| `id`                     | UUID                     | required (response)                                            |
| `fullName`               | string                   | required                                                       |
| `nik`                    | string \| null           | optional/nullable; unik bila diisi (NIK `null` boleh berulang) |
| `positionSection`        | string \| null           | optional/nullable                                              |
| `divisionId`             | UUID                     | required                                                       |
| `divisionName`           | string                   | response                                                       |
| `productionProcessId`    | UUID                     | required; harus sesuai divisi terpilih                         |
| `productionProcessName`  | string                   | response                                                       |
| `employmentStartDate`    | date `YYYY-MM-DD`        | required                                                       |
| `status`                 | enum `EMPLOYEE_STATUSES` | required                                                       |
| `deactivatedAt`          | timestamp WIB \| null    | nullable                                                       |
| `deactivationReason`     | string \| null           | nullable; maks. 255 karakter                                   |
| `createdAt`, `updatedAt` | timestamp WIB            | required                                                       |

Endpoint:

| Method & Path                            | Request                                                                                                                                                                                                                | Response                                                                                                                                                 | Status Codes                                                              |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `GET /api/v1/employees`                  | Query optional: `page`, `limit`, `search` (nama/NIK/bagian), `status` (`Active\|Inactive`), `divisionId`, `productionProcessId`                                                                                        | `{ status: "success", message: "Data karyawan berhasil diambil", data: { items: [<Employee>], meta } }`; urut `created_at DESC, id DESC`                 | `200`, `400`, `401`                                                       |
| `POST /api/v1/employees`                 | Body: `fullName` required; `nik` optional/nullable; `positionSection` optional/nullable; `divisionId` required; `productionProcessId` required; `employmentStartDate` required; `status` required (`Active\|Inactive`) | `201`, `{ status: "success", message: "Karyawan berhasil dibuat", data: <Employee> }`                                                                    | `201`, `400 VALIDATION_ERROR`, `401`, `409 DUPLICATE_DATA` (NIK duplikat) |
| `GET /api/v1/employees/:id`              | Path UUID                                                                                                                                                                                                              | `data: <Employee>`                                                                                                                                       | `200`, `401`, `404`                                                       |
| `PUT /api/v1/employees/:id`              | Body sama dengan create (replace penuh)                                                                                                                                                                                | `{ status: "success", message: "Karyawan berhasil diperbarui", data: <Employee> }`                                                                       | `200`, `400`, `401`, `404`, `409`                                         |
| `PATCH /api/v1/employees/:id/deactivate` | Body optional: `{ reason }` (string, maks. 255; tipe salah → `400`)                                                                                                                                                    | `{ status: "success", message: "Karyawan berhasil dinonaktifkan", data: <Employee> }` dengan `status: "Inactive"`, `deactivatedAt`, `deactivationReason` | `200`, `400`, `401`, `404`, `409 CONFLICT` (sudah `Inactive`)             |

Catatan transisi:

- Create menyimpan `employee_assignments` awal (`old_*` null, `new_*` terpilih, `effective_date = employmentStartDate`).
- Update yang mengubah `divisionId` atau `productionProcessId` menambah satu baris `employee_assignments` baru dengan `effective_date` tanggal hari ini WIB; update tanpa perubahan assignment tidak menambah baris.
- Deaktivasi bersifat soft deactivation; record dan riwayat dipertahankan.
- Tidak ada route `DELETE /api/v1/employees/:id`; upaya DELETE mengembalikan `404 NOT_FOUND`.

#### Riwayat Karyawan

**`GET /api/v1/employees/:id/attendance`** (Bearer)

- Query optional: `dateFrom`, `dateTo` (`YYYY-MM-DD`, rentang terbalik → `400`), `period` (`all|period_11_25|period_26_10`), `page`, `limit`.
- Response `200`: `{ status: "success", message: "Riwayat absensi karyawan berhasil diambil", data: { items: [<EmployeeAttendanceHistoryItem>], meta } }`; urutan `attendance_date DESC`.
- Status codes: `200`, `400 VALIDATION_ERROR`, `401`, `404 NOT_FOUND` (karyawan tidak ditemukan).
- Catatan: karyawan `Inactive` tetap dapat dibaca riwayatnya. `period_11_25` = `DAYOFMONTH` 11–25; `period_26_10` = `DAYOFMONTH` ≥ 26 atau ≤ 10; `all`/kosong tanpa filter periode.

**`<EmployeeAttendanceHistoryItem>`**

`{ id, attendanceDate, employeeId, employeeName, divisionId, divisionName, productionProcessName, status, notes, createdAt, updatedAt }`

**`GET /api/v1/employees/:id/production-history`** (Bearer)

- Query optional: `dateFrom`, `dateTo`, `page`, `limit`.
- Response `200`: `{ status: "success", message: "Riwayat produksi karyawan berhasil diambil", data: { items: [<EmployeeProductionHistoryItem>], meta } }`; urutan `production_date DESC, created_at DESC, hour_slot ASC`.
- Status codes: `200`, `400`, `401`, `404`.
- Catatan: mencakup kontribusi individual (`employee_id = karyawan`) dan grup (`employee_id` NULL pada detail grup yang anggota di `hourly_report_members`). Output grup dikembalikan satu kali per detail (tidak dibagi/diduplikasi per anggota). `dailyContext` berisi konteks laporan harian aktif yang cocok dengan tanggal, divisi, menu, dan LOT, atau `null`.

**`<EmployeeProductionHistoryItem>`**

`{ id, hourlyReportId, productionDate, hourSlot, contributionType ("Individual"|"Group"), employeeId, employeeName, menuId, menuName, lotId, lotNumber, divisionId, divisionName, productionProcessId, productionProcessName, recordingMode, outputQuantity, dailyContext }`

`dailyContext`: `{ dailyReportId, productionDate, status, goodProductionOutput, ngQuantity, outgoingGoods, physicalEndingStock } | null`.

---

### Attendance

Base path: `/api/v1/attendance`. Seluruh endpoint memerlukan Bearer token.

**`<AttendanceSheetItem>`**

`{ employeeId, fullName, divisionId, divisionName, productionProcessId, productionProcessName, attendanceId, status, notes }`

- Karyawan tanpa record: `attendanceId: null`, `status: null`, `notes: ""`.

**`<AttendanceRecord>`**

`{ id, attendanceDate, employeeId, employeeName, divisionId, divisionName, productionProcessName, status, notes, createdAt, updatedAt }`

#### `GET /api/v1/attendance/sheet`

- Query wajib: `attendanceDate` (`YYYY-MM-DD`; hilang/format salah/tanggal tidak valid → `400 VALIDATION_ERROR`).
- Response `200`: `{ status: "success", message: "Lembar absensi berhasil diambil", data: { attendanceDate, items: [<AttendanceSheetItem>], summary: { totalActiveEmployees, hadir, izin, sakit, alpa } } }`.
- Status codes: `200`, `400`, `401`.
- Catatan: item memuat karyawan `Active` dengan `employment_start_date <= attendanceDate` ditambah record tersimpan pada tanggal tersebut (termasuk karyawan `Inactive` yang punya riwayat). `totalActiveEmployees` menghitung karyawan aktif eligible; `hadir/izin/sakit/alpa` menghitung status record yang ada.

#### `PUT /api/v1/attendance/sheet`

- Request body:
  - `attendanceDate` — required, `YYYY-MM-DD`
  - `records[]` — required, minimal 1 item:
    - `employeeId` — required, UUID
    - `status` — required, enum `ATTENDANCE_STATUSES`
    - `notes` — optional, string maks. 255
- Response `200`: `{ status: "success", message: "Absensi berhasil disimpan", data: <sheet terbaru> }` (shape sama dengan `GET /sheet`, summary dihitung ulang).
- Status codes: `200`, `400 VALIDATION_ERROR` (record kosong/bukan array, status/UUID invalid, duplikat `employeeId`, `employeeId` tidak ditemukan, notes invalid), `401`, `409 CONFLICT` (karyawan `Inactive` atau `employment_start_date > attendanceDate`).
- Catatan: upsert idempotent per `(attendanceDate, employeeId)` dalam satu transaksi; bila satu record ditolak, seluruh perubahan di-rollback; `attendanceId` tetap saat update.

#### `GET /api/v1/attendance`

- Query optional: `attendanceDate`, `dateFrom`, `dateTo` (`YYYY-MM-DD`; `dateFrom > dateTo` → `400`), `period` (`all|period_11_25|period_26_10`), `employeeId` (UUID), `status` (`Hadir|Izin|Sakit|Alpa`), `page`, `limit`.
- Response `200`: `{ status: "success", message: "Data absensi berhasil diambil", data: { items: [<AttendanceRecord>], meta } }`; urutan `attendance_date DESC, created_at DESC, id DESC`.
- Status codes: `200`, `400`, `401`.
- Catatan: riwayat karyawan `Inactive` tetap disertakan; `period_11_25` = `DAYOFMONTH` 11–25; `period_26_10` = `DAYOFMONTH` ≥ 26 atau ≤ 10; `all` tanpa filter periode.

#### `GET /api/v1/attendance/summary`

- Query:
  - `periodType` — required, enum `daily|period_11_25|period_26_10|monthly|annual`
  - `date` — required untuk `daily`/`period_11_25`/`period_26_10` (`YYYY-MM-DD`)
  - `month` — required untuk `monthly` (`YYYY-MM`)
  - `year` — required untuk `annual` (4 digit)
  - `employeeId` — optional, UUID
  - `divisionId` — optional, UUID
- Response `200`: `{ status: "success", message: "Ringkasan absensi berhasil diambil", data: { periodType, dateFrom, dateTo, summary: { totalRecords, totalEmployees, hadir, izin, sakit, alpa }, items: [<AttendanceRecord>] } }`.
- Status codes: `200`, `400 VALIDATION_ERROR`, `401`.
- Catatan: semua range dihitung dalam kalender WIB; `summary` dihitung dari item sesuai filter `employeeId`/`divisionId` (filter divisi memakai divisi karyawan saat ini); items diurutkan `attendance_date DESC, employee_name ASC`.

#### Aturan Cut-off Periode Absensi

| Periode        | Rentang                                                                                                                                                                                                                                                                                      |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `period_11_25` | Tanggal 11–25 pada bulan referensi                                                                                                                                                                                                                                                           |
| `period_26_10` | Tanggal 26 bulan referensi s.d. tanggal 10 bulan berikutnya; tanggal 1–10 mengacu ke periode 26–10 bulan sebelumnya (mis. `2100-01-05` → `2099-12-26` s.d. `2100-01-10`, termasuk rollover Desember→Januari); tanggal 11–25 dipetakan ke periode 26–10 yang akan datang pada bulan referensi |
| `daily`        | Satu tanggal                                                                                                                                                                                                                                                                                 |
| `monthly`      | Tanggal 1 s.d. akhir bulan kalender (`YYYY-MM`)                                                                                                                                                                                                                                              |
| `annual`       | `YYYY-01-01` s.d. `YYYY-12-31`                                                                                                                                                                                                                                                               |

---

### Production Management

Base path: `/api/v1/production`. Seluruh endpoint memerlukan Bearer token.

#### Hourly Production Reports

**`<HourlyReport>`**

```json
{
  "id": "11111111-1111-4111-8111-111111111111",
  "productionDate": "2026-12-28",
  "menuId": "22222222-2222-4222-8222-222222222222",
  "menuName": "Menu A",
  "lotId": "33333333-3333-4333-8333-333333333333",
  "lotNumber": "LOT-001",
  "divisionId": "00000000-0000-4000-8000-000000000101",
  "divisionName": "Manual",
  "productionProcessId": "44444444-4444-4444-8444-444444444444",
  "productionProcessName": "Lipat",
  "recordingMode": "Individual",
  "groupMembers": [],
  "entries": [
    {
      "hourSlot": "07:00-08:00",
      "employeeId": "55555555-5555-4555-8555-555555555555",
      "employeeName": "Budi",
      "outputQuantity": 120
    }
  ],
  "totals": {
    "perHour": {},
    "perOperator": {},
    "perProcess": {},
    "perDivision": {},
    "dailyGrandTotal": 120
  },
  "createdAt": "2026-12-28T10:00:00+07:00",
  "updatedAt": "2026-12-28T10:00:00+07:00"
}
```

Catatan bentuk `totals`: `perHour` menjumlah output per slot; `perOperator` hanya menjumlah entri Individual (Group tidak menambah/membagi output operator); `perProcess`/`perDivision` berisi total laporan; `dailyGrandTotal` menjumlah seluruh output sekali. Semua kuantitas dibulatkan 2 desimal. `groupMembers` berisi `[{ employeeId, fullName }]`.

Endpoint:

| Method & Path                | Request                                                                                                                                                                                                                                                                                                                       | Response                                                                                                                                                                           | Status Codes                                                                                            |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `GET /hourly-reports`        | Query optional: `dateFrom`, `dateTo` (`YYYY-MM-DD`, rentang terbalik → `400`), `menuId`, `lotId`, `divisionId`, `productionProcessId`, `operatorId` (UUID; cocok operator individual atau anggota grup), `page`, `limit`                                                                                                      | `{ status: "success", message: "Data laporan produksi per jam berhasil diambil", data: { items: [<HourlyReport>], meta } }`; urut `production_date DESC, created_at DESC, id DESC` | `200`, `400`, `401`                                                                                     |
| `POST /hourly-reports`       | Body: `productionDate` required; `menuId` required; `lotId` optional; `divisionId` required; `productionProcessId` required; `recordingMode` required (`Individual\|Group`); `entries[]` required (`hourSlot`, `outputQuantity`, `employeeId` wajib untuk Individual); `memberIds[]` wajib untuk Group (tidak boleh duplikat) | `201`, `{ status: "success", message: "Laporan produksi per jam berhasil dibuat", data: <HourlyReport> }`                                                                          | `201`, `400` (termasuk `400 BUSINESS_RULE_VIOLATION` untuk recording mode salah), `401`, `409 CONFLICT` |
| `GET /hourly-reports/:id`    | Path UUID                                                                                                                                                                                                                                                                                                                     | `{ status: "success", message: "Detail laporan produksi per jam berhasil diambil", data: <HourlyReport> }`                                                                         | `200`, `401`, `404`                                                                                     |
| `PUT /hourly-reports/:id`    | Body sama dengan create; seluruh detail & anggota grup diganti dalam satu transaksi                                                                                                                                                                                                                                           | `{ status: "success", message: "Laporan produksi per jam berhasil diperbarui", data: <HourlyReport> }`                                                                             | `200`, `400`, `401`, `404`, `409`                                                                       |
| `DELETE /hourly-reports/:id` | Path UUID                                                                                                                                                                                                                                                                                                                     | `{ status: "success", message: "Laporan produksi per jam berhasil dihapus", data: { deletedId } }`                                                                                 | `200`, `401`, `404`                                                                                     |

Validasi & aturan:

- Operator/anggota harus karyawan `Active` dan absensi `Hadir` pada `productionDate`; karyawan tidak ditemukan → `400`; `Inactive` atau tidak `Hadir` → `409 CONFLICT`.
- Penugasan lintas divisi/proses diperbolehkan. Proses harus milik `divisionId`; menu dan LOT harus ada serta LOT cocok dengan menu.
- `Typing` dan `QC` wajib `Group`; proses lain wajib `Individual`; pelanggaran → `400 BUSINESS_RULE_VIOLATION`.
- `hourSlot` hanya dari `HOUR_SLOTS`; `12:00–13:00` tidak tersedia.
- Entri Individual unik per `(employeeId, hourSlot)` dalam satu laporan; Group hanya satu entri gabungan per `hourSlot` dengan `employee_id = NULL`, output tidak didistribusikan ke anggota. Duplikasi → `409 CONFLICT`.
- Laporan per jam tidak memiliki efek stok/target.

#### Daily Production Reports

**`<DailyReport>`**

| Field                       | Tipe                                     | Keterangan                                    |
| --------------------------- | ---------------------------------------- | --------------------------------------------- |
| `id`                        | UUID                                     | required                                      |
| `productionDate`            | date `YYYY-MM-DD`                        | required                                      |
| `status`                    | enum `REPORT_STATUSES`                   | `Draft` saat create; `Final` setelah finalize |
| `finalizedAt`               | timestamp WIB \| null                    | nullable; terisi setelah finalize             |
| `items`                     | array `<DailyReportItem>`                | required, minimal 1                           |
| `materialUsages`            | array `<MaterialUsage>`                  | optional (default `[]`)                       |
| `totals`                    | `{ totalGoodProductionOutput, totalNg }` | response                                      |
| `hasStockDifferenceWarning` | boolean                                  | response; `true` bila ada item warning        |
| `createdAt`, `updatedAt`    | timestamp WIB                            | required                                      |

**`<DailyReportItem>`**

`{ id, menuId, menuName, lotId, lotNumber, divisionId, divisionName, initialStock, goodProductionOutput, ngQuantity, ngDetails: [{ defectTypeId, defectTypeName, quantity }], outgoingGoods, theoreticalEndingStock, physicalEndingStock, stockDifference, hasStockDifferenceWarning, outputItemId, outputItemName, outputStockCategory }`

- `lotId`/`lotNumber` nullable.
- `ngDetails` opsional saat request? Lihat catatan: `ngQuantity` wajib sama dengan jumlah `ngDetails[].quantity`; setiap baris NG wajib tepat satu `defectTypeId` UUID terdaftar.
- `outputStockCategory`: `FG` untuk Manual, `WIP` untuk Setting Inner (kategori `NG` dipakai saat posting/finalisasi, bukan di Draft).

**`<MaterialUsage>`**

`{ id, dailyProductionDetailId, itemId, itemCode, itemName, menuId, menuName, lotId, lotNumber, quantity, unit, packagingType, quantityInBaseUnit }`

- Di Draft, `dailyProductionDetailId` disimpan `null`.
- `quantityInBaseUnit` dihitung otomatis untuk konversi tetap; wajib diisi untuk kemasan variabel.

Endpoint:

| Method & Path                      | Request                                                                                                                                                                                                                                                                                                                                                                                                         | Response                                                                                                                                                                         | Status Codes                                                                            |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `GET /daily-reports`               | Query optional: `dateFrom`, `dateTo` (rentang terbalik → `400`), `status` (`Draft\|Final`), `divisionId`, `menuId`, `lotId`, `page`, `limit`; laporan terhapus tidak dikembalikan                                                                                                                                                                                                                               | `{ status: "success", message: "Data laporan produksi harian berhasil diambil", data: { items: [<DailyReport>], meta } }`; urut `production_date DESC, created_at DESC, id DESC` | `200`, `400`, `401`                                                                     |
| `POST /daily-reports`              | Body: `productionDate` required; `items[]` required minimal 1 (`menuId`, `lotId` optional, `divisionId`, `initialStock`, `goodProductionOutput`, `ngQuantity`, `ngDetails[{ defectTypeId, quantity }]`, `physicalEndingStock`); `materialUsages[]` optional (`itemId`, `menuId` optional, `lotId` optional, `quantity`, `unit`, `packagingType` optional, `quantityInBaseUnit` optional untuk kemasan variabel) | `201`, `{ status: "success", message: "Laporan produksi harian berhasil dibuat", data: <DailyReport> }` (status selalu `Draft`)                                                  | `201`, `400`, `401`, `409`                                                              |
| `GET /daily-reports/:id`           | Path UUID                                                                                                                                                                                                                                                                                                                                                                                                       | `{ status: "success", message: "Detail laporan produksi harian berhasil diambil", data: <DailyReport> }`; laporan tidak ada/terhapus → `404`                                     | `200`, `401`, `404`                                                                     |
| `PUT /daily-reports/:id`           | Body sama dengan create                                                                                                                                                                                                                                                                                                                                                                                         | `{ status: "success", message: "Laporan produksi harian berhasil diperbarui", data: <DailyReport> }`; status tetap `Final` bila sebelumnya Final                                 | `200`, `400`, `401`, `404`, `409`                                                       |
| `POST /daily-reports/:id/finalize` | Path UUID; tanpa body                                                                                                                                                                                                                                                                                                                                                                                           | `{ status: "success", message: "Laporan produksi harian berhasil difinalisasi", data: <DailyReport> }`; `status: "Final"`, `finalizedAt` WIB                                     | `200`, `401`, `404`, `409 ALREADY_FINAL`, `409 INSUFFICIENT_STOCK`                      |
| `DELETE /daily-reports/:id`        | Path UUID                                                                                                                                                                                                                                                                                                                                                                                                       | `{ status: "success", message: "Laporan produksi harian berhasil dihapus", data: { deletedId } }`                                                                                | `200`, `401`, `404`, `409 CONFLICT` (Final masih direferensikan `repair_records` aktif) |

Validasi & perhitungan:

- `productionDate` wajib `YYYY-MM-DD` valid; `items` minimal 1; kombinasi `(divisionId, menuId, lotId)` tidak boleh duplikat dalam satu laporan.
- Setiap item memakai divisi produksi valid (`Manual`/`Setting Inner`), menu ada, LOT ada dan `lots.menu_id` cocok dengan `menuId`; item output yang `requiresLot` (Bag/Manual) wajib memiliki LOT.
- `initialStock`, `goodProductionOutput`, `ngQuantity`, `physicalEndingStock` angka non-negatif.
- `ngQuantity` wajib sama dengan jumlah `ngDetails[].quantity` (dibulatkan 2 desimal); setiap baris NG wajib tepat satu `defectTypeId` UUID terdaftar.
- `outgoingGoods` diturunkan server-side dari total `delivery_note_details.quantity_in_base_unit` pada AMS `Confirmed` dengan `delivery_date = productionDate`, `menu_id`, dan `lot_id` (null-safe), lalu disimpan sebagai snapshot.
- Rumus: `theoreticalEndingStock = initialStock + goodProductionOutput - outgoingGoods`; `stockDifference = physicalEndingStock - theoreticalEndingStock`; `hasStockDifferenceWarning = stockDifference !== 0` (hanya peringatan, tidak memblokir simpan).
- Pemetaan output: Manual → item `Bag`/`unit_type bag`, output baik `FG`; Setting Inner → item `Inner`/`unit_type inner`, output baik `WIP`; NG → kategori `NG`.
- `totals.totalGoodProductionOutput` = jumlah `goodProductionOutput` seluruh item; `totals.totalNg` = jumlah `ngQuantity`; `hasStockDifferenceWarning` level laporan = `true` bila ada item warning.
- Material usage: `unit` harus diizinkan item (case-insensitive, dinormalisasi). `quantityInBaseUnit` dihitung otomatis untuk konversi tetap (Inner 1 bal = 25 pcs), sama dengan `quantity` bila unit adalah satuan dasar, dan wajib diisi untuk kemasan variabel. Baris duplikat dalam satu laporan (kunci `menuId|lotId|itemId|unit|packagingType`) digabung dengan menjumlah `quantity` dan `quantityInBaseUnit`. Item `requiresLot` wajib memiliki LOT; menu/LOT harus valid dan cocok.
- Header `daily_reports.division_id` diisi divisi item pertama; setiap detail menyimpan divisi sendiri sehingga laporan bisa memuat banyak menu/LOT dan campuran divisi.
- `POST` selalu membuat `Draft`; create/update Draft tidak mengubah `stock_balances`, `stock_movements`, maupun capaian target.

Alur status & efek stok:

- **Draft → Final (`finalize`)**: lock header, tolak bila terhapus/bukan `Draft`; posting efek stok `Daily Production` (output baik `+goodProductionOutput` ke `FG`/`WIP`; NG `+ngQuantity` ke `NG`) dan `Material Usage` (`-quantityInBaseUnit` ke `Material`); update `status = 'Final'`, `finalized_at = NOW()`. `initialStock`/`physicalEndingStock`/`stockDifference` tidak diposting otomatis; `outgoingGoods` tidak diposting ulang. Semua dalam satu transaksi; stok material tidak cukup → `409 INSUFFICIENT_STOCK` dan rollback.
- **Edit Final (`PUT`)**: dalam satu transaksi, lock header → tolak `409 CONFLICT` bila masih direferensikan perbaikan aktif → reverse seluruh movement asli laporan (idempotent) → validasi ulang payload → ganti detail/NG/material usage → apply ulang efek stok → status tetap `Final`. Bila gagal, seluruh perubahan termasuk reversal di-rollback.
- **Delete**: Draft dihapus tanpa efek stok. Final: cek referensi aktif → reverse seluruh movement asli sekali → soft-delete (`deleted_at`, `deleted_by`) → tulis snapshot ke `audit_logs` (`action='delete'`, `entity_type='daily_report'`). Laporan terhapus tidak muncul di list/detail/target achievement dan tidak dapat difinalisasi/diubah/dihapus ulang (`404`).

#### Monthly Production Targets

**`<MonthlyTarget>`**

```json
{
  "id": "66666666-6666-4666-8666-666666666666",
  "month": "2026-12",
  "divisionId": "00000000-0000-4000-8000-000000000101",
  "divisionName": "Manual",
  "originalMonthlyTarget": 1000,
  "currentMonthlyTarget": 1000,
  "previousOutstandingTarget": 0,
  "carryForwardPreviousOutstanding": false,
  "totalObligation": 1000,
  "actualAchievement": 200,
  "remainingTarget": 800,
  "achievementPercentage": 20,
  "details": [
    {
      "id": "77777777-7777-4777-8777-777777777777",
      "menuId": "22222222-2222-4222-8222-222222222222",
      "menuName": "Menu A",
      "targetQuantity": 1000
    }
  ],
  "createdAt": "2026-12-28T10:00:00+07:00",
  "updatedAt": "2026-12-28T10:00:00+07:00"
}
```

Endpoint:

| Method & Path          | Request                                                                                                                                                                                                                                       | Response                                                                                                                                                                                                                  | Status Codes                                                                       |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `GET /targets`         | Query optional: `month` (`YYYY-MM` valid), `divisionId` (UUID), `page`, `limit`                                                                                                                                                               | `{ status: "success", message: "Data target produksi bulanan berhasil diambil", data: { items: [<MonthlyTarget>], meta } }`; urut `month DESC, created_at DESC, id DESC`                                                  | `200`, `400`, `401`                                                                |
| `GET /targets/history` | Query optional: `divisionId`, `year` (`YYYY`), `page`, `limit`; route literal didaftarkan sebelum `/targets/:id`                                                                                                                              | `{ status: "success", message: "Riwayat target produksi bulanan berhasil diambil", data: { items, meta } }`                                                                                                               | `200`, `400`, `401`                                                                |
| `POST /targets`        | Body: `month` required (`YYYY-MM`); `divisionId` required (`Manual\|Setting Inner`); `details[]` required minimal 1 tanpa menu duplikat (`menuId`, `targetQuantity >= 0`); `carryForwardPreviousOutstanding` optional boolean default `false` | `201`, `{ status: "success", message: "Target produksi bulanan berhasil dibuat", data: <MonthlyTarget> }`                                                                                                                 | `201`, `400`, `401`, `409 DUPLICATE_DATA` (kombinasi `month+divisionId` sudah ada) |
| `GET /targets/:id`     | Path UUID                                                                                                                                                                                                                                     | `{ status: "success", message: "Detail target produksi bulanan berhasil diambil", data: <MonthlyTarget> }`                                                                                                                | `200`, `401`, `404`                                                                |
| `PUT /targets/:id`     | Body sama dengan create                                                                                                                                                                                                                       | `{ status: "success", message: "Target produksi bulanan berhasil diperbarui", data: <MonthlyTarget> }`; `originalMonthlyTarget` dipertahankan, detail menu lama diganti dalam transaksi, baris bulan lain tidak tersentuh | `200`, `400`, `401`, `404`, `409 DUPLICATE_DATA`                                   |

Rumus & aturan:

- `currentMonthlyTarget = sum(details[].targetQuantity)` (dibulatkan 2 desimal); `originalMonthlyTarget` disimpan saat create dan tidak berubah saat update.
- `previousOutstandingTarget`: bila `carryForwardPreviousOutstanding = true`, dihitung dari sisa target periode sebelumnya (`currentMonthlyTarget + previousOutstandingTarget - actualAchievement` bulan sebelumnya untuk divisi yang sama), dinormalkan minimal `0`; bila `false` = `0`, tersimpan terpisah dari target bulan berjalan.
- `totalObligation = currentMonthlyTarget + previousOutstandingTarget`.
- `actualAchievement` = `SUM(daily_production_details.good_production_output)` dari `daily_reports` berstatus `Final`, `deleted_at IS NULL`, `production_date` dalam rentang bulan target, dan `daily_production_details.division_id` sesuai divisi (Draft/terhapus/mixed-division detail tidak dihitung).
- `remainingTarget = totalObligation - actualAchievement`; `achievementPercentage = totalObligation > 0 ? round2(actualAchievement / totalObligation * 100) : 0`.

Catatan: pesan sukses `GET /master-data/divisions`, `GET /master-data/production-processes`, `GET/POST/PUT/DELETE` items/menus/lots/defect-types/transporters/drivers/vehicles yang tidak dikutip persis di `docs/implementations-log.md` mengikuti pola envelope standar dengan pesan Indonesia; field/tanggapan yang tercantum di tabel adalah kontrak yang tercatat.

## Panduan Unduh File Binary (PDF & XLSX)

Endpoint binary pada Batch 2:

- `GET /api/v1/delivery-notes/ams/:id/pdf` → `Content-Type: application/pdf`, `Content-Disposition: inline; filename="<nomor tanpa slash>.pdf"`, `Content-Length`.
- `GET /api/v1/reports/:reportType/export` → `Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` (xlsx) atau `application/pdf` (pdf), `Content-Disposition: attachment; filename="<reportType>-report-<dateFrom>_<dateTo>.<format>"` (tanpa rentang tanggal → `<reportType>-report.<format>`), `Content-Length`.

Catatan: error validasi/auth/not-found pada endpoint binary tetap dikembalikan sebagai JSON envelope standar (`application/json`), sehingga frontend harus memeriksa `Content-Type` atau `response.ok` sebelum memproses blob.

Contoh Fetch yang aman (blob + parsing error JSON):

```js
async function downloadFile(url, token) {
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const contentType = res.headers.get("content-type") || "";

  if (!res.ok || contentType.includes("application/json")) {
    const envelope = await res.json().catch(() => null);
    const message = envelope?.message || "Permintaan gagal";
    const code = envelope?.data?.code || "UNKNOWN";
    throw Object.assign(new Error(message), {
      status: res.status,
      code,
      errors: envelope?.data?.errors || [],
    });
  }

  const disposition = res.headers.get("content-disposition") || "";
  const match = disposition.match(/filename="?([^"]+)"?/);
  const filename = match?.[1] || "download.bin";
  const blob = await res.blob();

  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}
```

Contoh Axios (`responseType: "blob"`):

```js
async function downloadFileAxios(url, token) {
  try {
    const res = await axios.get(url, {
      headers: { Authorization: `Bearer ${token}` },
      responseType: "blob",
    });

    const disposition = res.headers["content-disposition"] || "";
    const match = disposition.match(/filename="?([^"]+)"?/);
    const filename = match?.[1] || "download.bin";

    const link = document.createElement("a");
    link.href = URL.createObjectURL(res.data);
    link.download = filename;
    link.click();
    URL.revokeObjectURL(link.href);
  } catch (err) {
    const blob = err.response?.data;
    if (blob instanceof Blob) {
      const envelope = JSON.parse(await blob.text());
      throw Object.assign(new Error(envelope.message), {
        status: err.response.status,
        code: envelope?.data?.code,
        errors: envelope?.data?.errors || [],
      });
    }
    throw err;
  }
}
```

## Referensi Endpoint — Batch 2

Seluruh endpoint Batch 2 memerlukan Bearer token `super_admin`. Error generik `401`/`500` mengikuti contoh global pada Part 1 dan tidak diulang.

---

### Inventory Core (Read-Only)

Base path: `/api/v1/inventory`. Seluruh endpoint hanya `GET` (tidak ada endpoint tulis).

**`<StockBalance>`**

| Field           | Tipe                    | Keterangan |
| --------------- | ----------------------- | ---------- |
| `id`            | UUID                    | required   |
| `itemId`        | UUID                    | required   |
| `itemCode`      | string \| null          | nullable   |
| `itemName`      | string                  | required   |
| `menuId`        | UUID \| null            | nullable   |
| `menuName`      | string \| null          | nullable   |
| `lotId`         | UUID \| null            | nullable   |
| `lotNumber`     | string \| null          | nullable   |
| `stockCategory` | enum `STOCK_CATEGORIES` | required   |
| `quantity`      | number                  | required   |
| `unit`          | string                  | required   |
| `updatedAt`     | timestamp WIB           | required   |

**`<StockMovement>`**

`{ id, movementDate, movementType, referenceType, referenceId, itemId, itemCode, itemName, menuId, menuName, lotId, lotNumber, stockCategory, quantityChange, unit, balanceAfter, notes, reversalOfId, createdBy, createdAt }`

- `quantityChange` bertanda (positif penambahan, negatif pengurangan); `balanceAfter` angka; `reversalOfId` nullable; `referenceId` UUID; `createdAt` WIB. `movementType` enum `MOVEMENT_TYPES`, `referenceType` enum `REFERENCE_TYPES`.

**`<MaterialUsage>`**

`{ id, dailyReportId, dailyProductionDetailId, productionDate, reportStatus, itemId, itemCode, itemName, menuId, menuName, lotId, lotNumber, quantity, unit, packagingType, quantityInBaseUnit, createdAt, updatedAt }`

- `quantity`/`unit` adalah jumlah/satuan input; `quantityInBaseUnit` jumlah satuan dasar; `reportStatus` `Draft|Final`; laporan soft-delete dikecualikan.

**`<GoodsIssue>`** (turunan AMS `Confirmed`, read-only)

`{ id, deliveryNoteId, deliveryNoteNumber, deliveryDate, shipmentDate, shipmentConfirmedAt, recipient, destinationCompany, destinationLocation, transporterName, vehicleRegistrationNumber, driverId, driverName, itemId, itemCode, itemName, menuId, menuName, lotId, lotNumber, stockCategory, quantity, unit, packagingType, quantityInBaseUnit, remarks, createdAt, updatedAt }`

Endpoint:

| Method & Path                              | Request                                                                                                                                                                                             | Response                                                                                                                                                                       | Status Codes                                                 |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------ |
| `GET /api/v1/inventory/stock-balances`     | Query optional: `page`, `limit`, `search` (nama/kode item, nama menu, nomor LOT), `itemId`, `menuId`, `lotId` (UUID), `stockCategory`                                                               | `{ status: "success", message: "Data saldo stok berhasil diambil", data: { items: [<StockBalance>], meta } }`; urut `updated_at DESC, id DESC`                                 | `200`, `400`, `401`                                          |
| `GET /api/v1/inventory/stock-balances/:id` | Path UUID                                                                                                                                                                                           | `{ status: "success", message: "Detail saldo stok berhasil diambil", data: <StockBalance> }`                                                                                   | `200`, `401`, `404 NOT_FOUND` (`Saldo stok tidak ditemukan`) |
| `GET /api/v1/inventory/stock-movements`    | Query optional: `dateFrom`, `dateTo` (`YYYY-MM-DD`, rentang terbalik → `400`), `itemId`, `menuId`, `lotId`, `referenceId` (UUID), `stockCategory`, `movementType`, `referenceType`, `page`, `limit` | `{ status: "success", message: "Data pergerakan stok berhasil diambil", data: { items: [<StockMovement>], meta } }`; urut `movement_date DESC, created_at DESC, id DESC`       | `200`, `400`, `401`                                          |
| `GET /api/v1/inventory/material-usages`    | Query optional: `dateFrom`, `dateTo` (filter `daily_reports.production_date`), `itemId`, `menuId`, `lotId`, `page`, `limit`                                                                         | `{ status: "success", message: "Data penggunaan material berhasil diambil", data: { items: [<MaterialUsage>], meta } }`; urut `production_date DESC, created_at DESC, id DESC` | `200`, `400`, `401`                                          |
| `GET /api/v1/inventory/goods-issues`       | Query optional: `dateFrom`, `dateTo` (filter `delivery_date`), `itemId`, `menuId`, `lotId`, `stockCategory`, `deliveryNoteId`, `page`, `limit`                                                      | `{ status: "success", message: "Data pengeluaran barang berhasil diambil", data: { items: [<GoodsIssue>], meta } }`                                                            | `200`, `400`, `401`                                          |

Catatan: `goods-issues` tidak memiliki endpoint tulis. `POST /api/v1/inventory/goods-issues` tidak tersedia dan mengembalikan `404 NOT_FOUND`. Sumber data hanya `delivery_notes` AMS berstatus `Confirmed`; Draft dan HWI tidak pernah muncul.

---

### Goods Receipts & Returns

Base path: `/api/v1/inventory`.

**`<GoodsReceipt>`**

| Field                       | Tipe                       | Keterangan                                                                     |
| --------------------------- | -------------------------- | ------------------------------------------------------------------------------ |
| `id`                        | UUID                       | required (response)                                                            |
| `transactionType`           | enum `GOODS_RECEIPT_TYPES` | required (`Incoming` atau `Retur dari HWI`)                                    |
| `hwiDeliveryNoteNumber`     | string \| null             | required untuk `Incoming`; optional/nullable untuk `Retur dari HWI`; maks. 100 |
| `receivingDate`             | date `YYYY-MM-DD`          | required                                                                       |
| `transporterName`           | string \| null             | optional/nullable                                                              |
| `vehicleRegistrationNumber` | string \| null             | optional/nullable                                                              |
| `remarks`                   | string \| null             | optional/nullable                                                              |
| `items`                     | array `<GoodsReceiptItem>` | required, minimal 1                                                            |
| `createdBy`                 | UUID                       | response                                                                       |
| `createdAt`, `updatedAt`    | timestamp WIB              | response                                                                       |

**`<GoodsReceiptItem>`** (request/response)

- Request: `itemId` required UUID; `menuId` optional; `lotId` optional; `lotNumber` optional (salah satu `lotId`/`lotNumber` untuk LOT); `stockCategory` required enum `STOCK_CATEGORIES`; `quantity` required > 0; `unit` required (harus diizinkan item); `packagingType` optional; `quantityInBaseUnit` optional (wajib untuk kemasan variabel); `remarks` optional.
- Response: `{ id, itemId, itemCode, itemName, menuId, menuName, lotId, lotNumber, stockCategory, quantity, unit, packagingType, quantityInBaseUnit, remarks }`.

Endpoint:

| Method & Path                                 | Request                                                                                                                                                                                                                                               | Response                                                                                                                                                                                               | Status Codes                                                                                  |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| `GET /api/v1/inventory/goods-receipts`        | Query optional: `dateFrom`, `dateTo` (`YYYY-MM-DD`, rentang terbalik → `400`), `transactionType` (`Incoming\|Retur dari HWI`), `hwiDeliveryNoteNumber` (pencarian sebagian), `page`, `limit`                                                          | `{ status: "success", message: "Data penerimaan barang berhasil diambil", data: { items: [<GoodsReceipt>], meta } }`; urut `receiving_date DESC, created_at DESC, id DESC`; hanya `deleted_at IS NULL` | `200`, `400`, `401`                                                                           |
| `POST /api/v1/inventory/goods-receipts`       | Body header: `transactionType` required; `hwiDeliveryNoteNumber` (wajib `Incoming`, opsional retur); `receivingDate` required; `transporterName`, `vehicleRegistrationNumber`, `remarks` optional; `items[]` minimal 1 (`<GoodsReceiptItem>` request) | `201`, `{ status: "success", message: "Data penerimaan barang berhasil dibuat", data: { ...<GoodsReceipt>, stockMovements: [<StockMovement>] } }`                                                      | `201`, `400`, `401`, `409` (`DUPLICATE_DATA` bentrok LOT, `INSUFFICIENT_STOCK` sesuai ledger) |
| `GET /api/v1/inventory/goods-receipts/:id`    | Path UUID                                                                                                                                                                                                                                             | `{ status: "success", message: "Detail penerimaan barang berhasil diambil", data: <GoodsReceipt> }`; terhapus → `404`                                                                                  | `200`, `401`, `404`                                                                           |
| `PUT /api/v1/inventory/goods-receipts/:id`    | Body sama dengan create                                                                                                                                                                                                                               | `{ status: "success", message: "Data penerimaan barang berhasil diperbarui", data: { ...<GoodsReceipt>, stockMovements: [<StockMovement>] } }` (`stockMovements` efek baru)                            | `200`, `400`, `401`, `404`, `409`                                                             |
| `DELETE /api/v1/inventory/goods-receipts/:id` | Path UUID                                                                                                                                                                                                                                             | `{ status: "success", message: "Data penerimaan barang berhasil dihapus", data: { deletedId } }`                                                                                                       | `200`, `401`, `404`, `409 INSUFFICIENT_STOCK` (reversal membuat stok negatif)                 |
| `GET /api/v1/inventory/returns`               | Query optional: `dateFrom`, `dateTo`, `page`, `limit`; view tetap `transactionType = 'Retur dari HWI'`                                                                                                                                                | `{ status: "success", message: "Data retur barang berhasil diambil", data: { items: [<GoodsReceipt>], meta } }`                                                                                        | `200`, `400`, `401`                                                                           |

Aturan penting:

- **Auto-create LOT:** `lotId` dapat dikirim langsung (harus ada dan cocok dengan `menuId`; `menuId` diturunkan dari LOT bila kosong). Bila `lotNumber` dikirim, server memanggil `createOrGetLot({ menuId, lotNumber, db })`: LOT baru dibuat otomatis untuk menu tersebut; nomor LOT unik global (dipakai menu lain → `409 DUPLICATE_DATA`); `lotNumber` tanpa `menuId` → `400`. Item `requiresLot: true` (Bag) tanpa LOT → `400`.
- **Konversi `quantityInBaseUnit`:** satuan dasar = `quantity`; Inner `bal` = `quantity × pcsPerBal` (1 bal = 25 pcs); kemasan variabel (Bag `pallet`, Cover `bal`) wajib mengirim `quantityInBaseUnit` aktual; kosong → `400`. Satuan stok/movement disimpan dalam `baseUnit` item.
- **Efek stok:** `Incoming` → movement `Goods Receipt`; `Retur dari HWI` → movement `Return from HWI`; `referenceType='goods_receipt'`, `referenceId=id`, `movementDate=receivingDate`, `quantityChange=+quantityInBaseUnit`.
- **PUT:** dalam satu transaksi lock header → reverse seluruh movement asli receipt → validasi/auto-create LOT → ganti header/detail → terapkan efek stok baru. Gagal → seluruh perubahan termasuk reversal di-rollback.
- **DELETE (soft-delete + audit):** dalam satu transaksi reverse movement asli sekali (idempotent, `reversal_of_id`) → soft-delete `deleted_at`/`deleted_by` → tulis snapshot ke `audit_logs` (`action='delete'`, `entity_type='goods_receipt'`, `entity_id`, `snapshot={ receipt, deletedBy, deletedAt }`). Receipt terhapus dikecualikan dari list/detail dan tidak dapat diubah/dihapus ulang.
- `hwiDeliveryNoteNumber` disimpan persis seperti input (trim), tidak pernah dibuat otomatis.

---

### Delivery Notes

Base path: `/api/v1/delivery-notes`.

**`<DeliveryNote>`** (berlaku untuk HWI dan AMS)

| Field                                                    | Tipe                          | Keterangan                                               |
| -------------------------------------------------------- | ----------------------------- | -------------------------------------------------------- |
| `id`                                                     | UUID                          | required (response)                                      |
| `noteType`                                               | `"HWI"` \| `"AMS"`            | response                                                 |
| `deliveryNoteNumber`                                     | string \| null                | nomor AMS hasil generate; `null`/tidak dipakai untuk HWI |
| `hwiDeliveryNoteNumber`                                  | string \| null                | nomor HWI; required untuk HWI, unik global, maks. 100    |
| `deliveryDate`                                           | date `YYYY-MM-DD`             | required                                                 |
| `dayName`                                                | string                        | response; nama hari Indonesia dari tanggal               |
| `recipient`, `destinationCompany`, `destinationLocation` | string \| null                | optional/nullable                                        |
| `transporterName`, `vehicleRegistrationNumber`           | string \| null                | optional/nullable                                        |
| `vehicleId`                                              | UUID \| null                  | optional; harus master kendaraan valid                   |
| `vehicleType`                                            | string \| null                | response dari master kendaraan                           |
| `driverId`                                               | UUID \| null                  | optional; harus master driver valid                      |
| `driverName`                                             | string \| null                | response dari master driver                              |
| `status`                                                 | enum `DELIVERY_NOTE_STATUSES` | `Draft` (AMS) atau `Confirmed` setelah shipment          |
| `printedAt`                                              | timestamp WIB \| null         | nullable; terisi setelah cetak PDF AMS                   |
| `reprintCount`                                           | number                        | jumlah cetak ulang AMS                                   |
| `shipmentDate`                                           | date \| null                  | nullable; terisi saat confirm-shipment AMS               |
| `shipmentConfirmedAt`                                    | timestamp WIB \| null         | nullable                                                 |
| `remarks`                                                | string \| null                | optional/nullable                                        |
| `items`                                                  | array `<DeliveryNoteItem>`    | required, minimal 1                                      |
| `createdBy`                                              | UUID                          | response                                                 |
| `createdAt`, `updatedAt`                                 | timestamp WIB                 | response                                                 |

**`<DeliveryNoteItem>`**

- Request: `itemId` required UUID; `menuId` optional; `lotId`/`lotNumber` optional (untuk HWI `lotNumber` baru dapat dibuat otomatis; untuk AMS LOT harus sudah ada); `stockCategory` — optional untuk HWI (`null` bila kosong), wajib untuk AMS (enum `STOCK_CATEGORIES`); `quantity` required > 0; `unit` required (diizinkan item); `packagingType` optional; `quantityInBaseUnit` optional (wajib kemasan variabel); `remarks` optional.
- Response: `{ id, itemId, itemCode, itemName, menuId, menuName, lotId, lotNumber, stockCategory, quantity, unit, packagingType, quantityInBaseUnit, remarks }`.

#### PT HWI Delivery Notes

| Method & Path                        | Request                                                                                                                                                               | Response                                                                                                                                                                | Status Codes                                                    |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `GET /api/v1/delivery-notes/hwi`     | Query optional: `dateFrom`, `dateTo` (`YYYY-MM-DD`, rentang terbalik → `400`), `hwiDeliveryNoteNumber` (pencarian sebagian), `page`, `limit`; hanya `note_type='HWI'` | `{ status: "success", message: "Data surat jalan HWI berhasil diambil", data: { items: [<DeliveryNote>], meta } }`; urut `delivery_date DESC, created_at DESC, id DESC` | `200`, `400`, `401`                                             |
| `POST /api/v1/delivery-notes/hwi`    | Body: `hwiDeliveryNoteNumber` required; `deliveryDate` required; `transporterName?`, `vehicleRegistrationNumber?`, `remarks?`; `items[]` minimal 1                    | `201`, `{ status: "success", message: "Surat jalan HWI berhasil dibuat", data: <DeliveryNote> }`                                                                        | `201`, `400`, `401`, `409 DUPLICATE_DATA` (nomor HWI sudah ada) |
| `GET /api/v1/delivery-notes/hwi/:id` | Path UUID                                                                                                                                                             | `{ status: "success", message: "Detail surat jalan HWI berhasil diambil", data: <DeliveryNote> }`; tidak ada/bukan HWI → `404`                                          | `200`, `401`, `404`                                             |
| `PUT /api/v1/delivery-notes/hwi/:id` | Body sama dengan create; nomor HWI boleh diedit selama unik                                                                                                           | `{ status: "success", message: "Surat jalan HWI berhasil diperbarui", data: <DeliveryNote> }`                                                                           | `200`, `400`, `401`, `404`, `409 DUPLICATE_DATA`                |

Aturan HWI:

- Nomor HWI wajib diisi (maks. 100) dan unik global; tidak ada endpoint generate nomor HWI.
- `stockCategory` tidak wajib; bila diisi harus enum valid, bila kosong disimpan `null`.
- `lotId`/`lotNumber` harus ada dan cocok dengan `menuId`/item; `lotNumber` baru pada note HWI dengan `menuId` dibuat otomatis via `createOrGetLot` (bentrok menu lain → `409 DUPLICATE_DATA`); item `requiresLot` tanpa LOT → `400`; LOT tanpa menu saat perlu dibuat → `400`.
- **Zero stock effect:** membuat/mengubah surat jalan HWI tidak pernah mengubah `stock_balances`/`stock_movements` dan tidak memanggil ledger. Stok hanya bertambah lewat `/inventory/goods-receipts` atau retur.

#### PT AMS Delivery Notes

| Method & Path                                          | Request                                                                                                                                                                                                                                                                              | Response                                                                                                                                                                                                     | Status Codes                                                                    |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| `GET /api/v1/delivery-notes/ams`                       | Query optional: `dateFrom`, `dateTo`, `status` (`Draft\|Confirmed`), `search` (nomor surat jalan, nomor HWI, penerima, perusahaan/lokasi tujuan, transporter, registrasi kendaraan, nama driver), `page`, `limit`; hanya `note_type='AMS'`                                           | `{ status: "success", message: "Data surat jalan AMS berhasil diambil", data: { items: [<DeliveryNote>], meta } }`; urut `delivery_date DESC, created_at DESC, id DESC`                                      | `200`, `400`, `401`                                                             |
| `GET /api/v1/delivery-notes/ams/next-number`           | Query optional `date` (`YYYY-MM-DD`, default hari ini WIB); route literal sebelum `/ams/:id`; hanya pratinjau tanpa menulis sequence                                                                                                                                                 | `{ status: "success", message: "Nomor surat jalan AMS berikutnya berhasil diambil", data: { date, sequenceMonth, nextNumber, deliveryNoteNumber } }`                                                         | `200`, `400`, `401`                                                             |
| `POST /api/v1/delivery-notes/ams`                      | Body: `deliveryDate` required; `recipient?`, `destinationCompany?`, `destinationLocation?`, `vehicleId?`, `driverId?`, `transporterName?`, `vehicleRegistrationNumber?`, `remarks?`; `items[]` minimal 1 dengan `stockCategory` wajib; `deliveryNoteNumber` tidak diterima dari body | `201`, `{ status: "success", message: "Surat jalan AMS berhasil dibuat", data: <DeliveryNote> }`; `status: "Draft"`, `deliveryNoteNumber` terisi                                                             | `201`, `400`, `401`, `409 INSUFFICIENT_STOCK`, `409 CONFLICT` (duplikasi nomor) |
| `GET /api/v1/delivery-notes/ams/:id`                   | Path UUID                                                                                                                                                                                                                                                                            | `{ status: "success", message: "Detail surat jalan AMS berhasil diambil", data: <DeliveryNote> }`                                                                                                            | `200`, `401`, `404`                                                             |
| `PUT /api/v1/delivery-notes/ams/:id`                   | Body sama dengan create; nomor tidak dapat diubah                                                                                                                                                                                                                                    | `{ status: "success", message: "Surat jalan AMS berhasil diperbarui", data: <DeliveryNote> }`                                                                                                                | `200`, `400`, `401`, `404`, `409 ALREADY_CONFIRMED`, `409 INSUFFICIENT_STOCK`   |
| `GET /api/v1/delivery-notes/ams/:id/pdf`               | Path UUID; response binary PDF (lihat Panduan Unduh File Binary)                                                                                                                                                                                                                     | `200` `application/pdf`, `Content-Disposition: inline; filename="<nomor tanpa slash>.pdf"`, `Content-Length`; layout resmi PT AMS (kop, info dokumen, tabel item, kolom tanda tangan, footer)                | `200`, `401`, `404`                                                             |
| `POST /api/v1/delivery-notes/ams/:id/confirm-shipment` | Path UUID; body optional `{ shipmentDate: "YYYY-MM-DD" }` (default hari ini WIB; format invalid → `400`)                                                                                                                                                                             | `{ status: "success", message: "Pengiriman surat jalan AMS berhasil dikonfirmasi", data: { ...<DeliveryNote>, status: "Confirmed", shipmentDate, shipmentConfirmedAt, stockMovements: [<StockMovement>] } }` | `200`, `400`, `401`, `404`, `409 ALREADY_CONFIRMED`, `409 INSUFFICIENT_STOCK`   |

Aturan AMS:

- **Penomoran:** `deliveryNoteNumber` dibuat dalam transaksi create berdasarkan bulan/tahun `deliveryDate`: `delivery_note_sequences` untuk `sequenceMonth = 'YYYY-MM'` dikunci `FOR UPDATE`, `last_number + 1` disimpan, lalu diformat `NNN/AMS/ROMAN_MONTH/YY` (contoh `001/AMS/XII/26`, `001/AMS/VI/96`). Counter mulai `001` tiap bulan baru dan tidak pernah memakai ulang nomor yang sudah terbit; `PUT` tidak mengubah nomor.
- **Status flow:** `Draft` → `Confirmed` hanya via `confirm-shipment`. `POST`/`PUT` Draft memvalidasi ketersediaan stok agregat per kunci saldo (termasuk penggabungan baris duplikat) tanpa mengurangi stok; kekurangan → `409 INSUFFICIENT_STOCK`. Draft tidak menulis `stock_balances`/`stock_movements`.
- **Single outbound deduction:** `confirm-shipment` dalam satu transaksi lock header `FOR UPDATE` → cek `note_type='AMS'` → tolak `Confirmed` → lock/validasi ulang stok → posting movement `Delivery Note Shipment` (`reference_type='delivery_note_ams'`, `reference_id=id`, `quantity_change=-quantity_in_base_unit`, `movement_date=shipmentDate`, `posting_key` idempotent) → set `status='Confirmed'`, `shipmentDate`, `shipmentConfirmedAt`. Tidak ada endpoint `POST /inventory/goods-issues`; `GET /inventory/goods-issues` hanya membaca hasil konfirmasi.
- **Reprint metadata:** cetak PDF memakai nomor yang sama; cetakan pertama mengisi `printedAt` (`reprintCount` tetap `0`); cetakan berikutnya memperbarui `printedAt` dan menambah `reprintCount` dalam transaksi yang mengunci header (nama file contoh: `001-AMS-VI-96.pdf`).
- `vehicleId`/`driverId` bila diisi harus UUID master yang ada; registrasi kendaraan dan nama transporter diambil dari master `vehicles`/`transporters`; `driverId` tersambung ke nama driver di response/PDF.
- Baris item AMS wajib `stockCategory`, `unit` diizinkan item, `quantity > 0`; `menuId`/LOT konsisten; `lotNumber`/`lotId` harus LOT yang sudah ada untuk AMS; item `requiresLot` (Bag) wajib LOT (`400`).
- Tidak ada endpoint `DELETE` untuk delivery notes HWI/AMS.

---

### Repairs

Base path: `/api/v1/inventory/repairs`.

**`<Repair>`**

`{ id, repairDate, dailyProductionDetailId, itemId, itemCode, itemName, menuId, menuName, lotId, lotNumber, quantity, unit, status, targetStockCategory, notes, qcApprovedAt, qcResultAt, createdBy, createdAt, updatedAt }`

- `status` enum `REPAIR_STATUSES`; `targetStockCategory` `WIP|FG|null`; `qcApprovedAt`/`qcResultAt` nullable; `dailyProductionDetailId` nullable (bila diisi harus detail produksi harian aktif).

Endpoint:

| Method & Path                                  | Request                                                                                                                                                                                                             | Response                                                                                                                                                                                                              | Status Codes                                                                                                              |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/v1/inventory/repairs`                | Query optional: `dateFrom`, `dateTo` (`YYYY-MM-DD`, rentang terbalik → `400`), `status` (`Pending QC\|In Repair\|Passed\|Failed`), `itemId`, `menuId`, `lotId`, `page`, `limit`                                     | `{ status: "success", message: "Data perbaikan barang berhasil diambil", data: { items: [<Repair>], meta } }`; urut `repair_date DESC, created_at DESC, id DESC`                                                      | `200`, `400`, `401`                                                                                                       |
| `POST /api/v1/inventory/repairs`               | Body: `repairDate` required; `itemId` required; `menuId?`, `lotId?`; `quantity` required > 0; `unit` required; `notes?`; optional `quantityInBaseUnit` (wajib kemasan variabel); optional `dailyProductionDetailId` | `201`, `{ status: "success", message: "Data perbaikan barang berhasil dibuat", data: <Repair> }`; `status: "Pending QC"`, `targetStockCategory: null`, `qcApprovedAt: null`, `qcResultAt: null`; tanpa perubahan stok | `201`, `400`, `401`                                                                                                       |
| `GET /api/v1/inventory/repairs/:id`            | Path UUID                                                                                                                                                                                                           | `{ status: "success", message: "Detail perbaikan barang berhasil diambil", data: <Repair> }`                                                                                                                          | `200`, `401`, `404`                                                                                                       |
| `POST /api/v1/inventory/repairs/:id/approve`   | Path UUID; body optional `{ notes }`                                                                                                                                                                                | `{ status: "success", message: "Perbaikan barang berhasil disetujui dan masuk proses perbaikan", data: <Repair> }`; `status: "In Repair"`, `qcApprovedAt` terisi                                                      | `200`, `400`, `401`, `404`, `409 CONFLICT` (bukan `Pending QC`), `409 INSUFFICIENT_STOCK` (stok `NG` kurang; rollback)    |
| `POST /api/v1/inventory/repairs/:id/qc-result` | Path UUID; body `result` required (`Passed\|Failed`), `targetStockCategory` required `WIP\|FG` bila `Passed`, `notes?`                                                                                              | `{ status: "success", message: "Hasil QC perbaikan barang berhasil disimpan", data: <Repair> }`; `status: "Passed"\|"Failed"`, `targetStockCategory` terisi untuk `Passed` (null untuk `Failed`), `qcResultAt` terisi | `200`, `400`, `401`, `404`, `409 CONFLICT` (bukan `In Repair`), `409 INSUFFICIENT_STOCK` (stok `Repair` kurang; rollback) |

Status flow & aturan:

- Alur status hanya `Pending QC` → `In Repair` → `Passed|Failed`. `POST`/`Pending QC` tidak mengubah stok; `Repair` tidak pernah otomatis menjadi `WIP`/`FG` sebelum QC `Passed`.
- `approve`: posting `Repair` dua entri (`-quantity` dari `NG`, `+quantity` ke `Repair`), `referenceType='repair'`, `movementDate=repairDate`, `postingKey` deterministik per transisi.
- `qc-result`: `Passed` → `-quantity` dari `Repair`, `+quantity` ke `targetStockCategory` (`WIP|FG`); `Failed` → `-quantity` dari `Repair`, `+quantity` ke `NG`.
- `unit` harus diizinkan item dan dikonversi ke satuan dasar (satuan dasar = `quantity`; Inner `bal = quantity × pcsPerBal`; kemasan variabel wajib `quantityInBaseUnit`); `quantity`/`unit` disimpan kanonik dalam satuan dasar item.
- `menuId`/`lotId` bila diisi harus ada; `lotId` cocok dengan `menuId` (`menuId` diturunkan dari LOT bila kosong); item `requiresLot` tanpa LOT → `400`; konteks saldo `NG`/`Repair`/target memakai `menuId`/`lotId`.
- Tidak ada endpoint edit/delete repair; perubahan status hanya lewat approve dan qc-result.

---

### Stock Opname

Base path: `/api/v1/inventory/stock-opnames`.

**`<StockOpname>`**

`{ id, inspectionDate, status, items: [<StockOpnameItem>], approvedBy, approvedAt, createdBy, createdAt, updatedAt }`

**`<StockOpnameItem>`**

`{ id, itemId, itemCode, itemName, menuId, menuName, lotId, lotNumber, stockCategory, systemQuantity, physicalQuantity, stockDifference, unit, appliedAdjustment, appliedAt, createdAt, updatedAt }`

- `status` enum `STOCK_OPNAME_STATUSES`; `stockDifference = physicalQuantity - systemQuantity`; nilai kuantitas disimpan kanonik satuan dasar item; `approvedBy`/`approvedAt`/`appliedAt` nullable.

Endpoint:

| Method & Path                                      | Request                                                                                                                                                                                                                | Response                                                                                                                                                                                                                                         | Status Codes                                                                                    |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| `GET /api/v1/inventory/stock-opnames`              | Query optional: `dateFrom`, `dateTo` (rentang terbalik → `400`), `itemId`, `menuId`, `lotId`, `stockCategory`, `status` (`Draft\|Approved`), `page`, `limit`                                                           | `{ status: "success", message: "Data stock opname berhasil diambil", data: { items: [<StockOpname>], meta } }`; urut `inspection_date DESC, created_at DESC, id DESC`                                                                            | `200`, `400`, `401`                                                                             |
| `POST /api/v1/inventory/stock-opnames`             | Body: `inspectionDate` required; `items[]` minimal 1 (`itemId`, `menuId?`, `lotId?`, `stockCategory` required, `physicalQuantity` ≥ 0 required, `unit` required, optional `quantityInBaseUnit` untuk kemasan variabel) | `201`, `{ status: "success", message: "Data stock opname berhasil dibuat", data: <StockOpname> }`; `status: "Draft"`, tiap item memuat snapshot `systemQuantity`, `physicalQuantity`, `stockDifference`, `appliedAdjustment: 0`; tanpa efek stok | `201`, `400`, `401`                                                                             |
| `GET /api/v1/inventory/stock-opnames/:id`          | Path UUID                                                                                                                                                                                                              | `{ status: "success", message: "Detail stock opname berhasil diambil", data: <StockOpname> }`                                                                                                                                                    | `200`, `401`, `404`                                                                             |
| `PUT /api/v1/inventory/stock-opnames/:id`          | Body sama dengan create                                                                                                                                                                                                | `{ status: "success", message: "Data stock opname berhasil diperbarui", data: <StockOpname> }`                                                                                                                                                   | `200`, `400`, `401`, `404`, `409 INSUFFICIENT_STOCK` (reversal adjustment lama gagal; rollback) |
| `POST /api/v1/inventory/stock-opnames/:id/approve` | Path UUID; tanpa body                                                                                                                                                                                                  | `{ status: "success", message: "Stock opname berhasil disetujui", data: <StockOpname> }`; `status: "Approved"`, `approvedBy`, `approvedAt`; detail memuat `appliedAdjustment` & `appliedAt`                                                      | `200`, `401`, `404`, `409 ALREADY_FINAL` (non-Draft/double approve)                             |

Aturan:

- **Draft:** lock header → baca saldo terkini → ganti detail dengan snapshot `systemQuantity`/`stockDifference` baru → tetap `Draft`, tanpa movement.
- **Approved:** lock header → reverse seluruh movement asli via `reverseStockMovementsByReference('stock_opname', id)` (idempotent) → baca saldo terkini setelah reversal dan kunci/ensure `stock_balances FOR UPDATE` → ganti detail dengan snapshot/difference baru → terapkan adjustment baru sekali via ledger (`posting_key` baru per edit) → set `appliedAdjustment`/`appliedAt` → tetap `Approved`, `approvedBy`/`approvedAt` lama dipertahankan.
- **Approve:** lock `stock_opnames FOR UPDATE` → lock/ensure saldo terdampak → hitung `systemQuantity` live & `stockDifference` → posting movement `Stock Opname` hanya untuk selisih ≠ 0 (`posting_key` tepat sekali) → update detail `system_quantity`, `stock_difference`, `applied_adjustment`, `applied_at` → set header `Approved`. Baris selisih 0 ditandai applied tanpa movement.
- Validasi: `inspectionDate` valid; `items` minimal 1; `stockCategory` enum; `physicalQuantity` non-negatif; baris duplikat kombinasi `(itemId, stockCategory, menuId, lotId)` → `400`; `itemId`/`menuId`/`lotId` ada dan konsisten (LOT milik menu; item `requiresLot` wajib LOT; `menuId` diturunkan dari LOT bila kosong); `unit` diizinkan item dan dikonversi ke satuan dasar.
- Tidak ada endpoint `DELETE` Stock Opname; riwayat opname dan movement ledger (termasuk reversal) dipertahankan.

---

### Stock Impact Preview

`GET /api/v1/stock-impact`

- Query wajib: `entityType` (`goods_receipt|daily_report|delivery_note_ams|stock_opname|repair`), `entityId` (UUID valid), `action` (`edit|delete`).
- Response `200`: `{ status: "success", message: "Pratinjau dampak stok berhasil diambil", data: { entityType, entityId, action, affectedBalances: [<BalanceImpact>], affectedTargets: [<TargetImpact>] } }`.
- Status codes: `200`, `400 VALIDATION_ERROR`, `401`, `404 NOT_FOUND` (entitas tidak ada, sudah soft-delete untuk `goods_receipt`/`daily_report`, atau `delivery_notes` bukan tipe `AMS`).

**`<BalanceImpact>`**: `{ itemId, itemName, menuId, lotId, stockCategory, currentQuantity, expectedChange, expectedQuantity }`

- `currentQuantity` dari `stock_balances` saat ini (0 bila belum ada); `expectedChange = -(net efek movement aktif)`; `expectedQuantity = currentQuantity + expectedChange`.

**`<TargetImpact>`**: `{ month, divisionId, currentAchievement, expectedChange, expectedAchievement }`

- Hanya untuk `daily_report` berstatus `Final` yang memiliki `monthly_targets` pada bulan & divisi terkait; `expectedChange = -SUM(good_production_output)` laporan tersebut per divisi.

Aturan: pratinjau read-only (hanya `SELECT`). `action=edit` menampilkan dampak pembalikan efek lama yang akan dihitung ulang; `action=delete` menampilkan dampak pembalikan efek yang akan dihapus. State tanpa movement aktif (Draft/`Pending QC`/soft-deleted tidak ditemukan) menghasilkan `affectedBalances: []`/`affectedTargets: []`; `delivery_note_ams` `Confirmed`, `stock_opname` `Approved`, dan `repair` `In Repair`/`Passed`/`Failed` menampilkan pembalikan movement terposting.

---

### Dashboard

`GET /api/v1/dashboard`

- Query optional: `date` (`YYYY-MM-DD`, default hari ini WIB; invalid → `400 VALIDATION_ERROR`), `chartDays` (integer `1`–`30`, default `7`; invalid → `400 VALIDATION_ERROR` dengan `data.errors[{ field: "chartDays", message }]`).
- Response `200`: `{ status: "success", message: "Data dashboard berhasil diambil", data: { asOfDate, employeeSummary, productionSummary, inventorySummary, productionChart } }`.
- Status codes: `200`, `400 VALIDATION_ERROR` (pesan `"Parameter dashboard tidak valid"`), `401`.

Shape `data`:

- `asOfDate`: tanggal acuan efektif (`YYYY-MM-DD`).
- `employeeSummary`: `{ totalActiveEmployees, presentToday }` — `presentToday` = absensi `Hadir` pada `asOfDate`.
- `productionSummary`: `{ totalProductionToday, totalNgToday, manualTargetAchievement, settingInnerTargetAchievement }`.
- `manualTargetAchievement` / `settingInnerTargetAchievement`: `{ month, currentMonthlyTarget, previousOutstandingTarget, totalObligation, actualAchievement, remainingTarget, achievementPercentage }`.
- `inventorySummary`: `{ totalFgStock, totalMaterialStock, incomingGoodsSummary: { transactionCount, totalQuantity }, outgoingGoodsSummary: { transactionCount, totalQuantity } }`.
- `productionChart`: array `{ productionDate, totalProduction, totalNg }`.

Semantik & target parity:

- Produksi harian dan chart hanya dari `daily_reports` `Final` non-deleted (`good_production_output`/`ng_quantity`); chart rentang `asOfDate - (chartDays - 1)` s.d. `asOfDate`, urut tanggal menaik, hanya tanggal dengan laporan Final.
- Target bulanan (`month = asOfDate` bulan kalender) memakai `calculateTargetActualAchievement` dan `computeTargetMetrics` yang sama dengan `GET /api/v1/production/targets`; `actualAchievement`, `remainingTarget`, `achievementPercentage` identik dengan output targets per divisi (bila baris target belum ada: target 0, aktual tetap dihitung dari laporan Final).
- Stok: `totalFgStock` = `SUM(stock_balances.quantity)` kategori `FG`; `totalMaterialStock` = kategori `Material`.
- Incoming: `goods_receipts` `Incoming` non-deleted pada `receiving_date = asOfDate`; Outgoing: `delivery_notes` AMS `Confirmed` pada `delivery_date = asOfDate` (Draft/HWI dikecualikan). `transactionCount` = jumlah dokumen unik; `totalQuantity` = `SUM(quantity_in_base_unit)`.

---

### Reports & Exports

Base path: `/api/v1/reports`.

#### `GET /api/v1/reports/:reportType`

- Path: `reportType` salah satu dari 11 nilai pada tabel di bawah; tidak dikenal → `404 NOT_FOUND` (`data.code = "NOT_FOUND"`).
- Query filter bersama (semua optional kecuali ketentuan `datePreset`/`custom`): `datePreset`, `dateFrom`, `dateTo`, `menuId`, `lotId`, `divisionId`, `productionProcessId`, `stockCategory`, `itemId`, `employeeId`, `attendancePeriod`, `month`, `year`; filter khusus per laporan: `status`, `noteType`, `search`, `hwiDeliveryNoteNumber`, `deliveryNoteNumber`; pagination `page` (default `1`), `limit` (default `20`, max `100`).
- Response `200`: `{ status: "success", message: "Laporan berhasil diambil", data: { reportType, filters, columns: [{ key, label }], rows, summary, meta: { page, limit, totalItems, totalPages } } }`.
- Status codes: `200`, `400 VALIDATION_ERROR` (pesan `"Parameter laporan tidak valid"` dengan `data.errors[{ field, message }]`), `401`, `404 NOT_FOUND` (reportType tidak dikenal).
- Urutan default terbaru lebih dulu (tanggal transaksi menurun, lalu `created_at`/`id`); `daily_reports` dan `goods_receipts` soft-deleted dikecualikan; `summary` dihitung dari seluruh hasil terfilter, `rows` mengikuti `page`/`limit`.

Filter tanggal & validasi:

- `datePreset`: `today` (hari ini WIB), `last_7_days` (H-6 s.d. hari ini), `last_30_days` (H-29 s.d. hari ini), `this_month`, `previous_month`, `this_year`, `custom` (wajib `dateFrom` & `dateTo` `YYYY-MM-DD`; hilang/invalid atau `dateFrom > dateTo` → `400`).
- Tanpa `datePreset` dan tanpa `dateFrom`/`dateTo` → default `this_month`; `dateFrom`/`dateTo` eksplisit tanpa `datePreset` diperlakukan sebagai `custom`.
- `filters` pada response selalu memuat `datePreset`, `dateFrom`, `dateTo` efektif dan hanya filter lain yang dikirim/dihasilkan (nilai kosong dihilangkan).
- Validasi: UUID untuk `menuId`/`lotId`/`divisionId`/`productionProcessId`/`itemId`/`employeeId`; `stockCategory` enum `STOCK_CATEGORIES`; `month` `YYYY-MM`; `year` 4 digit; `status` sesuai tipe laporan (`employee`: `EMPLOYEE_STATUSES`, `attendance`: `ATTENDANCE_STATUSES`, `daily-production`/`delivery-note`/`stock-opname`: enum status masing-masing); `noteType` khusus `delivery-note` (`HWI|AMS`); `search`/`hwiDeliveryNoteNumber`/`deliveryNoteNumber` teks maks. 100.
- `attendancePeriod`: `daily|period_11_25|period_26_10|monthly|annual`; rentang dihitung via `resolveAttendancePeriodRange` (cut-off 11–25 & 26–10 sama dengan modul attendance). `date`/`dateTo` menjadi tanggal acuan harian/cut-off; `month`/`year` (atau bulan/tahun dari `dateFrom`) menjadi acuan `monthly`/`annual`.

**Tabel 11 `reportType`:**

| `reportType`        | Filter yang berlaku                                                                                                                       | `columns` (key)                                                                                                                                                                                                      | `summary`                                                                                                                                                              | Export    |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| `employee`          | `employeeId`, `divisionId`, `productionProcessId`, `status`                                                                               | `fullName, nik, positionSection, divisionName, productionProcessName, employmentStartDate, status`                                                                                                                   | `totalEmployees, activeCount, inactiveCount`                                                                                                                           | XLSX      |
| `attendance`        | tanggal, `attendancePeriod`, `employeeId`, `divisionId`, `productionProcessId`, `status`                                                  | `attendanceDate, employeeName, divisionName, productionProcessName, status, notes`                                                                                                                                   | `totalRecords, totalEmployees, hadir, izin, sakit, alpa`                                                                                                               | XLSX      |
| `hourly-production` | tanggal, `menuId`, `lotId`, `divisionId`, `productionProcessId`, `employeeId` (operator/anggota grup)                                     | `productionDate, menuName, lotNumber, divisionName, productionProcessName, recordingMode, hourSlot, employeeName, outputQuantity`                                                                                    | `totalOutputQuantity, totalEntries, totalReports`                                                                                                                      | XLSX      |
| `daily-production`  | tanggal, `divisionId`, `menuId`, `lotId`, `status`, `itemId` (output item); Draft + Final, soft-deleted dikecualikan                      | `productionDate, status, divisionName, menuName, lotNumber, initialStock, goodProductionOutput, ngQuantity, outgoingGoods, theoreticalEndingStock, physicalEndingStock, stockDifference, hasStockDifferenceWarning`  | `totalRecords, totalGoodProductionOutput, totalNgQuantity, totalOutgoingGoods, warningCount`                                                                           | XLSX      |
| `production-target` | `month`, `year`, `divisionId`; bila `month`/`year` kosong, bulan default dari `dateFrom`; aktual hanya Final non-deleted                  | `month, divisionName, currentMonthlyTarget, previousOutstandingTarget, totalObligation, actualAchievement, remainingTarget, achievementPercentage`                                                                   | `totalTargets, totalCurrentMonthlyTarget, totalPreviousOutstandingTarget, totalObligation, totalActualAchievement, totalRemainingTarget, overallAchievementPercentage` | XLSX      |
| `inventory`         | `itemId`, `menuId`, `lotId`, `stockCategory`; filter tanggal di-echo di `filters` tetapi tidak membatasi snapshot saldo terkini           | `itemCode, itemName, menuName, lotNumber, stockCategory, quantity, unit, updatedAt`                                                                                                                                  | `totalBalances, totalQuantity`                                                                                                                                         | XLSX      |
| `incoming-goods`    | tanggal, `itemId`, `menuId`, `lotId`, `stockCategory`, `hwiDeliveryNoteNumber`, `search`; hanya `Incoming` non-deleted                    | `receivingDate, transactionType, hwiDeliveryNoteNumber, itemName, menuName, lotNumber, stockCategory, quantity, unit, quantityInBaseUnit, transporterName`                                                           | `totalRecords, totalReceipts, totalQuantityInBaseUnit`                                                                                                                 | XLSX      |
| `outgoing-goods`    | tanggal, `itemId`, `menuId`, `lotId`, `stockCategory`, `search`; hanya AMS `Confirmed` (Draft/HWI dikecualikan)                           | `deliveryDate, deliveryNoteNumber, recipient, destinationCompany, driverName, vehicleRegistrationNumber, itemName, menuName, lotNumber, stockCategory, quantity, unit, quantityInBaseUnit`                           | `totalRecords, totalDeliveryNotes, totalQuantityInBaseUnit`                                                                                                            | XLSX      |
| `stock-opname`      | tanggal, `itemId`, `menuId`, `lotId`, `stockCategory`, `status`                                                                           | `inspectionDate, status, itemName, menuName, lotNumber, stockCategory, systemQuantity, physicalQuantity, stockDifference, unit, appliedAdjustment`                                                                   | `totalRecords, totalStockOpnames, totalSystemQuantity, totalPhysicalQuantity, totalStockDifference, totalAppliedAdjustment`                                            | XLSX      |
| `delivery-note`     | tanggal, `status`, `noteType`, `hwiDeliveryNoteNumber`, `deliveryNoteNumber`, `search`, `itemId`, `menuId`, `lotId`; mencakup HWI dan AMS | `noteType, deliveryNoteNumber, hwiDeliveryNoteNumber, deliveryDate, status, recipient, destinationCompany, driverName, vehicleRegistrationNumber, itemName, menuName, lotNumber, quantity, unit, quantityInBaseUnit` | `totalRecords, totalDeliveryNotes, totalQuantityInBaseUnit`                                                                                                            | XLSX, PDF |
| `return`            | tanggal, `itemId`, `menuId`, `lotId`, `stockCategory`, `hwiDeliveryNoteNumber`, `search`; hanya `Retur dari HWI` non-deleted              | `receivingDate, hwiDeliveryNoteNumber, itemName, menuName, lotNumber, stockCategory, quantity, unit, quantityInBaseUnit, transporterName`                                                                            | `totalRecords, totalReceipts, totalQuantityInBaseUnit`                                                                                                                 | XLSX      |

Catatan tabel: label tampilan tiap kolom tersedia di response `columns[].label`; key di atas sesuai urutan log implementasi.

#### `GET /api/v1/reports/:reportType/export`

- Path & query: `reportType` (11 tipe yang sama); seluruh filter bersama/khusus yang sama dengan endpoint JSON; tambah `format` (`xlsx` default bila kosong; `pdf` hanya diizinkan untuk `delivery-note`; tidak case-sensitive). Route export didaftarkan sebelum `/:reportType`.
- Export mengabaikan `page`/`limit` dan selalu mengambil seluruh hasil terfilter (bukan hanya halaman aktif), memakai handler query yang sama dengan endpoint JSON (batas internal 1.000.000 baris).
- Response sukses: binary buffer dengan header sesuai bagian **Panduan Unduh File Binary** (`Content-Type`, `Content-Disposition`, `Content-Length`); nama file `<reportType>-report-<dateFrom>_<dateTo>.<format>` atau `<reportType>-report.<format>` bila rentang tanggal kosong.
- Status codes: `200`, `400 VALIDATION_ERROR` (`reportType` tidak dikenal, `format` tidak dikenal/tidak didukung untuk tipe tersebut, atau filter tidak valid termasuk `datePreset=custom` tanpa `dateFrom`/`dateTo`; pesan `"Format ekspor tidak valid"` untuk format salah dan `"Parameter laporan tidak valid"` untuk filter salah), `401 UNAUTHORIZED`.
- Isi XLSX: sheet pertama sesuai `reportType` (maks. 31 karakter) berisi header dari `columns[].label` lalu baris sesuai `rows` (`null`/`undefined` → sel kosong, boolean → `"Ya"`/`"Tidak"`, angka numerik); header tetap ditulis saat `rows` kosong. Sheet kedua `Summary` memuat `reportType`, seluruh `filters`, dan `summary`.
- Isi PDF (`delivery-note`): A4 landscape, header perusahaan & judul laporan Indonesia, metadata periode/preset/waktu cetak WIB, Ringkasan `summary`, tabel `columns`/`rows` dengan header berulang saat pindah halaman, teks sel dibungkus, baris `"Tidak ada data pada laporan ini."` bila kosong, blok tanda tangan (Dibuat Oleh, Disetujui Oleh, Penerima), footer nomor halaman.

---

## Tabel Quick-Index Seluruh Endpoint (Part 1 + Part 2)

Total **94 endpoint**. Auth `Publik` hanya untuk health & login; lainnya `Bearer` (`super_admin`).

| Method | Path                                              | Auth   | Modul                    |
| ------ | ------------------------------------------------- | ------ | ------------------------ |
| GET    | `/api/v1/health`                                  | Publik | Health                   |
| POST   | `/api/v1/auth/login`                              | Publik | Auth                     |
| GET    | `/api/v1/auth/me`                                 | Bearer | Auth                     |
| POST   | `/api/v1/auth/logout`                             | Bearer | Auth                     |
| GET    | `/api/v1/master-data/divisions`                   | Bearer | Master Data              |
| GET    | `/api/v1/master-data/production-processes`        | Bearer | Master Data              |
| GET    | `/api/v1/master-data/items`                       | Bearer | Master Data              |
| POST   | `/api/v1/master-data/items`                       | Bearer | Master Data              |
| GET    | `/api/v1/master-data/items/:id`                   | Bearer | Master Data              |
| PUT    | `/api/v1/master-data/items/:id`                   | Bearer | Master Data              |
| DELETE | `/api/v1/master-data/items/:id`                   | Bearer | Master Data              |
| GET    | `/api/v1/master-data/menus`                       | Bearer | Master Data              |
| POST   | `/api/v1/master-data/menus`                       | Bearer | Master Data              |
| GET    | `/api/v1/master-data/menus/:id`                   | Bearer | Master Data              |
| PUT    | `/api/v1/master-data/menus/:id`                   | Bearer | Master Data              |
| DELETE | `/api/v1/master-data/menus/:id`                   | Bearer | Master Data              |
| GET    | `/api/v1/master-data/lots`                        | Bearer | Master Data              |
| POST   | `/api/v1/master-data/lots`                        | Bearer | Master Data              |
| GET    | `/api/v1/master-data/lots/:id`                    | Bearer | Master Data              |
| GET    | `/api/v1/master-data/defect-types`                | Bearer | Master Data              |
| POST   | `/api/v1/master-data/defect-types`                | Bearer | Master Data              |
| PUT    | `/api/v1/master-data/defect-types/:id`            | Bearer | Master Data              |
| GET    | `/api/v1/master-data/transporters`                | Bearer | Master Data              |
| POST   | `/api/v1/master-data/transporters`                | Bearer | Master Data              |
| PUT    | `/api/v1/master-data/transporters/:id`            | Bearer | Master Data              |
| GET    | `/api/v1/master-data/drivers`                     | Bearer | Master Data              |
| POST   | `/api/v1/master-data/drivers`                     | Bearer | Master Data              |
| PUT    | `/api/v1/master-data/drivers/:id`                 | Bearer | Master Data              |
| GET    | `/api/v1/master-data/vehicles`                    | Bearer | Master Data              |
| POST   | `/api/v1/master-data/vehicles`                    | Bearer | Master Data              |
| PUT    | `/api/v1/master-data/vehicles/:id`                | Bearer | Master Data              |
| GET    | `/api/v1/employees`                               | Bearer | Employees                |
| POST   | `/api/v1/employees`                               | Bearer | Employees                |
| GET    | `/api/v1/employees/:id`                           | Bearer | Employees                |
| PUT    | `/api/v1/employees/:id`                           | Bearer | Employees                |
| PATCH  | `/api/v1/employees/:id/deactivate`                | Bearer | Employees                |
| GET    | `/api/v1/employees/:id/attendance`                | Bearer | Employees                |
| GET    | `/api/v1/employees/:id/production-history`        | Bearer | Employees                |
| GET    | `/api/v1/attendance/sheet`                        | Bearer | Attendance               |
| PUT    | `/api/v1/attendance/sheet`                        | Bearer | Attendance               |
| GET    | `/api/v1/attendance`                              | Bearer | Attendance               |
| GET    | `/api/v1/attendance/summary`                      | Bearer | Attendance               |
| GET    | `/api/v1/production/hourly-reports`               | Bearer | Production               |
| POST   | `/api/v1/production/hourly-reports`               | Bearer | Production               |
| GET    | `/api/v1/production/hourly-reports/:id`           | Bearer | Production               |
| PUT    | `/api/v1/production/hourly-reports/:id`           | Bearer | Production               |
| DELETE | `/api/v1/production/hourly-reports/:id`           | Bearer | Production               |
| GET    | `/api/v1/production/daily-reports`                | Bearer | Production               |
| POST   | `/api/v1/production/daily-reports`                | Bearer | Production               |
| GET    | `/api/v1/production/daily-reports/:id`            | Bearer | Production               |
| PUT    | `/api/v1/production/daily-reports/:id`            | Bearer | Production               |
| POST   | `/api/v1/production/daily-reports/:id/finalize`   | Bearer | Production               |
| DELETE | `/api/v1/production/daily-reports/:id`            | Bearer | Production               |
| GET    | `/api/v1/production/targets`                      | Bearer | Production               |
| GET    | `/api/v1/production/targets/history`              | Bearer | Production               |
| POST   | `/api/v1/production/targets`                      | Bearer | Production               |
| GET    | `/api/v1/production/targets/:id`                  | Bearer | Production               |
| PUT    | `/api/v1/production/targets/:id`                  | Bearer | Production               |
| GET    | `/api/v1/inventory/stock-balances`                | Bearer | Inventory Core           |
| GET    | `/api/v1/inventory/stock-balances/:id`            | Bearer | Inventory Core           |
| GET    | `/api/v1/inventory/stock-movements`               | Bearer | Inventory Core           |
| GET    | `/api/v1/inventory/material-usages`               | Bearer | Inventory Core           |
| GET    | `/api/v1/inventory/goods-issues`                  | Bearer | Inventory Core           |
| GET    | `/api/v1/inventory/goods-receipts`                | Bearer | Goods Receipts & Returns |
| POST   | `/api/v1/inventory/goods-receipts`                | Bearer | Goods Receipts & Returns |
| GET    | `/api/v1/inventory/goods-receipts/:id`            | Bearer | Goods Receipts & Returns |
| PUT    | `/api/v1/inventory/goods-receipts/:id`            | Bearer | Goods Receipts & Returns |
| DELETE | `/api/v1/inventory/goods-receipts/:id`            | Bearer | Goods Receipts & Returns |
| GET    | `/api/v1/inventory/returns`                       | Bearer | Goods Receipts & Returns |
| GET    | `/api/v1/delivery-notes/hwi`                      | Bearer | Delivery Notes           |
| POST   | `/api/v1/delivery-notes/hwi`                      | Bearer | Delivery Notes           |
| GET    | `/api/v1/delivery-notes/hwi/:id`                  | Bearer | Delivery Notes           |
| PUT    | `/api/v1/delivery-notes/hwi/:id`                  | Bearer | Delivery Notes           |
| GET    | `/api/v1/delivery-notes/ams`                      | Bearer | Delivery Notes           |
| GET    | `/api/v1/delivery-notes/ams/next-number`          | Bearer | Delivery Notes           |
| POST   | `/api/v1/delivery-notes/ams`                      | Bearer | Delivery Notes           |
| GET    | `/api/v1/delivery-notes/ams/:id`                  | Bearer | Delivery Notes           |
| PUT    | `/api/v1/delivery-notes/ams/:id`                  | Bearer | Delivery Notes           |
| GET    | `/api/v1/delivery-notes/ams/:id/pdf`              | Bearer | Delivery Notes           |
| POST   | `/api/v1/delivery-notes/ams/:id/confirm-shipment` | Bearer | Delivery Notes           |
| GET    | `/api/v1/inventory/repairs`                       | Bearer | Repairs                  |
| POST   | `/api/v1/inventory/repairs`                       | Bearer | Repairs                  |
| GET    | `/api/v1/inventory/repairs/:id`                   | Bearer | Repairs                  |
| POST   | `/api/v1/inventory/repairs/:id/approve`           | Bearer | Repairs                  |
| POST   | `/api/v1/inventory/repairs/:id/qc-result`         | Bearer | Repairs                  |
| GET    | `/api/v1/inventory/stock-opnames`                 | Bearer | Stock Opname             |
| POST   | `/api/v1/inventory/stock-opnames`                 | Bearer | Stock Opname             |
| GET    | `/api/v1/inventory/stock-opnames/:id`             | Bearer | Stock Opname             |
| PUT    | `/api/v1/inventory/stock-opnames/:id`             | Bearer | Stock Opname             |
| POST   | `/api/v1/inventory/stock-opnames/:id/approve`     | Bearer | Stock Opname             |
| GET    | `/api/v1/stock-impact`                            | Bearer | Stock Impact             |
| GET    | `/api/v1/dashboard`                               | Bearer | Dashboard                |
| GET    | `/api/v1/reports/:reportType`                     | Bearer | Reports                  |
| GET    | `/api/v1/reports/:reportType/export`              | Bearer | Reports                  |
