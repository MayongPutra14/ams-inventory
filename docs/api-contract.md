# API Contract — PT AMS Operational Management Information System (MVP)

**Status:** Draft for frontend mock adapters and backend implementation  
**Scope:** Entire PT AMS MVP per `docs/prd-pt-ams.md` and `docs/tasks01/tasks.md`  
**Base URL:** `/api/v1`  
**Content type:** `application/json; charset=utf-8` (except file exports, see §1.7)

All JSON keys are **camelCase** and are intended to be reused directly as properties in `src/data/*MockData.js` and mock adapters. Enum values match the UI/PRD labels wherever practical so mock data can be copied without translation.

---

## 1. Conventions

### 1.1 Authentication

- All endpoints require `Authorization: Bearer <token>` unless marked **Public** in the Auth column.
- Missing, invalid, or expired token → `401 Unauthorized` with the standard error envelope.
- Single role only: `super_admin`. There are no employee login accounts and no role-management endpoints in the MVP.

### 1.2 Standard response envelope

Every JSON response uses exactly `{ status, message, data }`.

**Success:**
```json
{
  "status": "success",
  "message": "OK",
  "data": {}
}
```

**Error:**
```json
{
  "status": "error",
  "message": "Insufficient stock for Bag (LOT-001) in FG",
  "data": {
    "code": "INSUFFICIENT_STOCK",
    "errors": [
      { "field": "items[0].quantity", "message": "Requested 150 pcs, available 100 pcs" }
    ]
  }
}
```

Common error codes in `data.code`:
- `VALIDATION_ERROR` → `400`
- `BUSINESS_RULE_VIOLATION` → `400`
- `UNAUTHORIZED` → `401`
- `NOT_FOUND` → `404`
- `CONFLICT`, `DUPLICATE_DATA`, `INSUFFICIENT_STOCK`, `ALREADY_FINAL`, `ALREADY_CONFIRMED` → `409`

### 1.3 Pagination

Paginated list responses place `items` and `meta` inside `data`:
```json
{
  "status": "success",
  "message": "OK",
  "data": {
    "items": [],
    "meta": { "page": 1, "limit": 20, "totalItems": 125, "totalPages": 7 }
  }
}
```
Query params: `page` (default `1`, min `1`), `limit` (default `20`, max `100`), and optional `search`.

### 1.4 Dates, times, numbers, and enums

- Dates: `YYYY-MM-DD`. Months: `YYYY-MM`. Timestamps: ISO 8601 with WIB offset, e.g. `2026-01-15T08:30:00+07:00`.
- All stored transaction timestamps are WIB (UTC+7).
- Quantities and percentages are JSON numbers; `achievementPercentage` uses 2 decimals.
- Enum values:
  - `role`: `"super_admin"`
  - `employeeStatus`: `"Active" | "Inactive"`
  - `attendanceStatus`: `"Hadir" | "Izin" | "Sakit" | "Alpa"`
  - `divisionName`: `"Manual" | "Setting Inner"`
  - `productionProcessName`: `"Lipat" | "Lem Bottom" | "Typing" | "QC" | "Inner" | "Lem Tengah" | "Lem Atas"`
  - `stockCategory`: `"Material" | "WIP" | "FG" | "NG" | "Repair"`
  - `reportStatus`: `"Draft" | "Final"`
  - `recordingMode`: `"Individual" | "Group"` (Typing and QC are always `"Group"`)
  - `goodsReceiptTransactionType`: `"Incoming" | "Retur dari HWI"`
  - `deliveryNoteStatus`: `"Draft" | "Confirmed"`
  - `repairStatus`: `"Pending QC" | "In Repair" | "Passed" | "Failed"`
  - `stockOpnameStatus`: `"Draft" | "Approved"`
  - `unitType`: `"bag" | "inner" | "cover_inner" | "cover_outer" | "valve" | "glue"`
  - Hourly slots (`hourSlot`): `"07:00-08:00"`, `"08:00-09:00"`, `"09:00-10:00"`, `"10:00-11:00"`, `"11:00-12:00"`, `"13:00-14:00"`, `"14:00-15:00"`, `"15:00-16:00"`, `"16:00-17:00"`, `"17:00-18:00"` (12:00–13:00 break excluded; no shifts).

### 1.5 Unit conversions

- Inner: `1 bal = 25 pcs` (server converts automatically when `pcsPerBal = 25`).
- Bag: pallets and pcs; pcs per pallet varies and is supplied by the administrator.
- Cover Inner/Cover Outer: bal only; no fixed conversion.
- Valve: numeric quantity; Glue: KG.
- Bag always requires a LOT (`requiresLot: true`); Inner, Cover, Valve, Glue have no individual LOT but material usage lines may reference `menuId` + `lotId`.

### 1.6 Sort order and route notes

- List endpoints default to newest first; callers may pass `sortBy`/`sortOrder=asc|desc` where supported.
- Literal routes (`/production/targets/history`, `/delivery-notes/ams/next-number`) must be registered before `/:id`.

### 1.7 Export endpoints

`GET /reports/:reportType/export` and `GET /delivery-notes/ams/:id/pdf` return binary file streams (`Content-Type` + `Content-Disposition` filename) on `200`. Validation/auth/not-found errors still return the standard JSON envelope with `400`, `401`, or `404`.

---

## 2. Shared Resource Shapes

These shapes are reused by frontend mock data and endpoint responses. Foreign keys are IDs; response objects also include display names for direct rendering.

### 2.1 User, Employee, Attendance
```json
{
  "user": { "id": 1, "name": "Super Admin", "email": "admin@ptams.local", "role": "super_admin" }
}
```
```json
{
  "id": 1,
  "fullName": "Budi Santoso",
  "nik": "3201010101900001",
  "positionSection": "Operator Produksi",
  "divisionId": 1,
  "divisionName": "Manual",
  "productionProcessId": 3,
  "productionProcessName": "Typing",
  "employmentStartDate": "2025-06-01",
  "status": "Active",
  "createdAt": "2026-01-10T09:00:00+07:00",
  "updatedAt": "2026-01-10T09:00:00+07:00"
}
```
```json
{
  "id": 10,
  "attendanceDate": "2026-01-15",
  "employeeId": 1,
  "employeeName": "Budi Santoso",
  "divisionId": 1,
  "divisionName": "Manual",
  "productionProcessName": "Typing",
  "status": "Hadir",
  "notes": "",
  "createdAt": "2026-01-15T07:10:00+07:00",
  "updatedAt": "2026-01-15T07:10:00+07:00"
}
```
Attendance sheet response:
```json
{
  "attendanceDate": "2026-01-15",
  "items": [
    {
      "employeeId": 1,
      "fullName": "Budi Santoso",
      "divisionId": 1,
      "divisionName": "Manual",
      "productionProcessName": "Typing",
      "status": "Hadir",
      "notes": "",
      "attendanceId": 10
    }
  ],
  "summary": { "totalActiveEmployees": 10, "hadir": 8, "izin": 1, "sakit": 1, "alpa": 0 }
}
```

### 2.2 Production resources
```json
{
  "id": 1,
  "productionDate": "2026-01-15",
  "menuId": 1,
  "menuName": "Musimas Block Type",
  "lotId": 1,
  "lotNumber": "LOT-001",
  "divisionId": 1,
  "divisionName": "Manual",
  "productionProcessId": 3,
  "productionProcessName": "Typing",
  "recordingMode": "Group",
  "groupMembers": [
    { "employeeId": 1, "fullName": "Budi Santoso" },
    { "employeeId": 2, "fullName": "Siti Aminah" }
  ],
  "entries": [
    { "hourSlot": "07:00-08:00", "employeeId": null, "employeeName": null, "outputQuantity": 500 }
  ],
  "totals": {
    "perHour": [{ "hourSlot": "07:00-08:00", "total": 500 }],
    "perOperator": [{ "employeeId": 1, "fullName": "Budi Santoso", "total": 120 }],
    "perProcess": { "productionProcessId": 3, "total": 3000 },
    "perDivision": { "divisionId": 1, "total": 3000 },
    "dailyGrandTotal": 3000
  },
  "createdAt": "2026-01-15T08:00:00+07:00",
  "updatedAt": "2026-01-15T08:00:00+07:00"
}
```
```json
{
  "id": 1,
  "productionDate": "2026-01-15",
  "status": "Final",
  "items": [
    {
      "id": 11,
      "menuId": 1,
      "menuName": "Musimas Block Type",
      "lotId": 1,
      "lotNumber": "LOT-001",
      "divisionId": 1,
      "divisionName": "Manual",
      "initialStock": 10000,
      "goodProductionOutput": 2350,
      "ngQuantity": 150,
      "ngDetails": [
        { "defectTypeId": 1, "defectTypeName": "Sobek", "quantity": 100 },
        { "defectTypeId": 2, "defectTypeName": "Lem Kurang", "quantity": 50 }
      ],
      "outgoingGoods": 350,
      "theoreticalEndingStock": 12000,
      "physicalEndingStock": 12000,
      "stockDifference": 0,
      "hasStockDifferenceWarning": false
    }
  ],
  "materialUsages": [
    {
      "id": 1,
      "itemId": 2,
      "itemName": "Inner",
      "menuId": 1,
      "lotId": 1,
      "quantity": 10,
      "unit": "bal",
      "quantityInBaseUnit": 250
    }
  ],
  "totals": { "totalGoodProductionOutput": 2350, "totalNg": 150 },
  "createdAt": "2026-01-15T16:00:00+07:00",
  "updatedAt": "2026-01-15T16:00:00+07:00"
}
```
```json
{
  "id": 1,
  "month": "2026-01",
  "divisionId": 2,
  "divisionName": "Setting Inner",
  "currentMonthlyTarget": 120000,
  "previousOutstandingTarget": 10000,
  "totalObligation": 130000,
  "actualAchievement": 90000,
  "remainingTarget": 40000,
  "achievementPercentage": 69.23,
  "details": [
    { "id": 1, "menuId": 1, "menuName": "Musimas Block Type", "targetQuantity": 20000 }
  ],
  "createdAt": "2026-01-02T09:00:00+07:00",
  "updatedAt": "2026-01-02T09:00:00+07:00"
}
```
- `theoreticalEndingStock = initialStock + goodProductionOutput - outgoingGoods`.
- `stockDifference = physicalEndingStock - theoreticalEndingStock`; mismatch sets `hasStockDifferenceWarning: true` and still allows save after review.
- `totalObligation = currentMonthlyTarget + previousOutstandingTarget`; `remainingTarget = totalObligation - actualAchievement`; `achievementPercentage = actualAchievement / totalObligation * 100` (2 decimals). `actualAchievement` comes only from Final Daily Production Reports.

### 2.3 Inventory resources
```json
{
  "id": 1,
  "itemId": 1,
  "itemCode": "BAG-001",
  "itemName": "Bag",
  "menuId": 1,
  "menuName": "Musimas Block Type",
  "lotId": 1,
  "lotNumber": "LOT-001",
  "stockCategory": "FG",
  "quantity": 70000,
  "unit": "pcs",
  "updatedAt": "2026-01-15T17:00:00+07:00"
}
```
```json
{
  "id": 1,
  "movementDate": "2026-01-15",
  "movementType": "Goods Receipt",
  "referenceType": "goods_receipt",
  "referenceId": 1,
  "itemId": 1,
  "itemName": "Bag",
  "menuId": 1,
  "lotId": 1,
  "lotNumber": "LOT-001",
  "stockCategory": "Material",
  "quantityChange": 1000,
  "unit": "pcs",
  "balanceAfter": 70000,
  "notes": "",
  "createdAt": "2026-01-15T10:00:00+07:00"
}
```
`movementType`: `"Goods Receipt" | "Return from HWI" | "Delivery Note Shipment" | "Daily Production" | "Material Usage" | "Repair" | "Stock Opname"`.
`referenceType`: `"goods_receipt" | "delivery_note_ams" | "daily_report" | "repair" | "stock_opname"`.

Goods receipt:
```json
{
  "id": 1,
  "transactionType": "Incoming",
  "hwiDeliveryNoteNumber": "HWI-2026-001",
  "receivingDate": "2026-01-15",
  "transporterName": "PT Trans Logistik",
  "vehicleRegistrationNumber": "B 1234 XYZ",
  "remarks": "",
  "items": [
    {
      "id": 1,
      "itemId": 1,
      "itemCode": "BAG-001",
      "itemName": "Bag",
      "menuId": 1,
      "menuName": "Musimas Block Type",
      "lotId": 1,
      "lotNumber": "LOT-001",
      "stockCategory": "Material",
      "quantity": 1000,
      "unit": "pcs",
      "packagingType": "pallet",
      "remarks": ""
    }
  ],
  "createdAt": "2026-01-15T10:00:00+07:00"
}
```

Repair:
```json
{
  "id": 1,
  "repairDate": "2026-01-15",
  "itemId": 1,
  "itemName": "Bag",
  "menuId": 1,
  "lotId": 1,
  "lotNumber": "LOT-001",
  "quantity": 20,
  "unit": "pcs",
  "status": "Pending QC",
  "targetStockCategory": null,
  "notes": "",
  "qcApprovedAt": null,
  "qcResultAt": null,
  "createdAt": "2026-01-15T11:00:00+07:00"
}
```

Stock opname:
```json
{
  "id": 1,
  "inspectionDate": "2026-01-15",
  "status": "Draft",
  "items": [
    {
      "id": 1,
      "itemId": 1,
      "itemName": "Bag",
      "menuId": 1,
      "menuName": "Musimas Block Type",
      "lotId": 1,
      "lotNumber": "LOT-001",
      "stockCategory": "FG",
      "systemQuantity": 70000,
      "physicalQuantity": 69950,
      "stockDifference": -50,
      "unit": "pcs"
    }
  ],
  "approvedAt": null,
  "createdAt": "2026-01-15T11:30:00+07:00",
  "updatedAt": "2026-01-15T11:30:00+07:00"
}
```
`stockDifference = physicalQuantity - systemQuantity`.

### 2.4 Delivery notes
PT HWI delivery note:
```json
{
  "id": 1,
  "hwiDeliveryNoteNumber": "HWI-2026-001",
  "deliveryDate": "2026-01-15",
  "transporterName": "PT Trans Logistik",
  "vehicleRegistrationNumber": "B 1234 XYZ",
  "remarks": "",
  "items": [
    {
      "id": 1,
      "itemId": 1,
      "itemName": "Bag",
      "menuId": 1,
      "lotId": 1,
      "lotNumber": "LOT-001",
      "quantity": 1000,
      "unit": "pcs",
      "packagingType": "pallet",
      "remarks": ""
    }
  ],
  "createdAt": "2026-01-15T09:00:00+07:00"
}
```

PT AMS delivery note:
```json
{
  "id": 1,
  "deliveryNoteNumber": "001/AMS/I/26",
  "deliveryDate": "2026-01-15",
  "dayName": "Kamis",
  "recipient": "PT HWI",
  "destinationCompany": "PT Hagihara West Java Industry",
  "destinationLocation": "Karawang",
  "vehicleId": 1,
  "vehicleRegistrationNumber": "B 1234 XYZ",
  "driverId": 1,
  "driverName": "Ahmad",
  "status": "Draft",
  "printedAt": null,
  "shipmentConfirmedAt": null,
  "items": [
    {
      "id": 1,
      "itemId": 1,
      "itemName": "Bag",
      "menuId": 1,
      "lotId": 1,
      "lotNumber": "LOT-001",
      "stockCategory": "FG",
      "quantity": 1000,
      "unit": "pcs",
      "packagingType": "pallet",
      "remarks": ""
    }
  ],
  "createdAt": "2026-01-15T08:00:00+07:00",
  "updatedAt": "2026-01-15T08:00:00+07:00"
}
```
Numbering: `NNN/AMS/ROMAN_MONTH/YY` (e.g. `001/AMS/XII/26`), resets to `001` each month, increments per issuance, never reused.

### 2.5 Master data resources
```json
{
  "division": { "id": 1, "name": "Manual", "code": "manual", "processes": [{ "id": 1, "name": "Lipat", "divisionId": 1 }] },
  "item": {
    "id": 1,
    "itemCode": "BAG-001",
    "name": "Bag",
    "unitType": "bag",
    "allowedUnits": ["pallet", "pcs"],
    "baseUnit": "pcs",
    "pcsPerBal": null,
    "requiresLot": true,
    "isActive": true
  },
  "menu": { "id": 1, "name": "Musimas Block Type", "code": "M-001", "isActive": true, "createdAt": "2026-01-01T09:00:00+07:00" },
  "lot": { "id": 1, "menuId": 1, "menuName": "Musimas Block Type", "lotNumber": "LOT-001", "createdAt": "2026-01-15T09:00:00+07:00" },
  "defectType": { "id": 1, "name": "Sobek", "isActive": true },
  "transporter": { "id": 1, "name": "PT Trans Logistik", "isActive": true },
  "driver": { "id": 1, "name": "Ahmad", "isActive": true },
  "vehicle": { "id": 1, "registrationNumber": "B 1234 XYZ", "vehicleType": "Truck", "transporterId": 1, "transporterName": "PT Trans Logistik", "isActive": true }
}
```
- Defect type seed suggestions: Sobek, Lem Kurang, Printing, Kontaminasi, Hotmelt, Bottom, Valve, Tidak Ada Inner, Other.
- Inner item has `unitType: "inner"`, `allowedUnits: ["bal", "pcs"]`, `baseUnit: "pcs"`, `pcsPerBal: 25`, `requiresLot: false`.
- Cover Inner/Cover Outer: `allowedUnits: ["bal"]`, `pcsPerBal: null`.

---

## 3. Endpoints

All paths below are relative to `/api/v1`. `Bearer` means `Authorization: Bearer <token>` required; every `Bearer` endpoint also returns `401` when the token is missing/invalid.

### 3.1 Authentication

| Method & Path | Auth | Key params | Main status codes |
|---|---|---|---|
| `POST /auth/login` | Public | Body: `email`, `password` | 200, 400, 401 |
| `GET /auth/me` | Bearer | None | 200, 401 |
| `POST /auth/logout` | Bearer | None | 200, 401 |

**Login request:**
```json
{ "email": "admin@ptams.local", "password": "secret123" }
```
**Login 200 response data:**
```json
{
  "token": "eyJhbGciOi...",
  "tokenType": "Bearer",
  "user": { "id": 1, "name": "Super Admin", "email": "admin@ptams.local", "role": "super_admin" }
}
```
`GET /auth/me` returns `data.user`; `POST /auth/logout` returns `data: { "loggedOut": true }`.

### 3.2 Employees

| Method & Path | Auth | Key params | Main status codes |
|---|---|---|---|
| `GET /employees` | Bearer | Query: `page`, `limit`, `search`, `status` (`Active`/`Inactive`), `divisionId`, `productionProcessId` | 200, 401 |
| `POST /employees` | Bearer | Body: employee create fields | 201, 400, 401, 409 |
| `GET /employees/:id` | Bearer | Path: `id` | 200, 401, 404 |
| `PUT /employees/:id` | Bearer | Path: `id`; body same as create | 200, 400, 401, 409 |
| `PATCH /employees/:id/deactivate` | Bearer | Path: `id`; body `{ "reason": "..." }` (optional) | 200, 400, 401, 404 |
| `GET /employees/:id/attendance` | Bearer | Path: `id`; query `dateFrom`, `dateTo`, `period`, `page`, `limit` | 200, 401, 404 |
| `GET /employees/:id/production-history` | Bearer | Path: `id`; query `dateFrom`, `dateTo`, `page`, `limit` | 200, 401, 404 |

**Create/update employee body:**
```json
{
  "fullName": "Budi Santoso",
  "nik": "3201010101900001",
  "positionSection": "Operator Produksi",
  "divisionId": 1,
  "productionProcessId": 3,
  "employmentStartDate": "2025-06-01",
  "status": "Active"
}
```
- `nik` is optional/nullable; `409` covers duplicate NIK or invalid active-status conflict.
- Deactivation sets status to `"Inactive"`; employees are never deleted. `409` may be returned when deactivation conflicts with an existing pending business action.
- Employee list/detail responses return the Employee shape from §2.1; history endpoints return paginated attendance records or hourly/daily production contributions.

### 3.3 Attendance

| Method & Path | Auth | Key params | Main status codes |
|---|---|---|---|
| `GET /attendance/sheet` | Bearer | Query: `attendanceDate` (required, `YYYY-MM-DD`) | 200, 400, 401 |
| `GET /attendance` | Bearer | Query: `attendanceDate`, `dateFrom`, `dateTo`, `period`, `employeeId`, `status`, `page`, `limit` | 200, 400, 401 |
| `PUT /attendance/sheet` | Bearer | Body: `attendanceDate`, `records[]` | 200, 400, 401, 409 |
| `GET /attendance/summary` | Bearer | Query: `periodType` (`daily`/`period_11_25`/`period_26_10`/`monthly`/`annual`), `date`, `month`, `year`, `employeeId`, `divisionId` | 200, 400, 401 |

**Save attendance sheet body:**
```json
{
  "attendanceDate": "2026-01-15",
  "records": [
    { "employeeId": 1, "status": "Hadir", "notes": "" },
    { "employeeId": 2, "status": "Izin", "notes": "Cuti keluarga" }
  ]
}
```
- `GET /attendance/sheet` returns only `Active` employees plus any already-saved records for the date; summary has `hadir`, `izin`, `sakit`, `alpa` counts.
- `Period` query values: `all`, `period_11_25`, `period_26_10`; day 11–25 and day 26–10 of following month.
- `PUT /attendance/sheet` upserts records for the date; a record for an inactive employee is rejected with `400`/`409`, while historical reads remain allowed.
- `GET /attendance/summary` returns `{ periodType, dateFrom, dateTo, summary, items }`; annual/monthly reports use the same response shape.

### 3.4 Hourly Production Reports

| Method & Path | Auth | Key params | Main status codes |
|---|---|---|---|
| `GET /production/hourly-reports` | Bearer | Query: `dateFrom`, `dateTo`, `menuId`, `lotId`, `divisionId`, `productionProcessId`, `operatorId`, `page`, `limit` | 200, 401 |
| `POST /production/hourly-reports` | Bearer | Body: production date, process, mode, entries | 201, 400, 401, 409 |
| `GET /production/hourly-reports/:id` | Bearer | Path: `id` | 200, 401, 404 |
| `PUT /production/hourly-reports/:id` | Bearer | Path: `id`; body same as create | 200, 400, 401, 409 |
| `DELETE /production/hourly-reports/:id` | Bearer | Path: `id` | 200, 401, 404 |

**Create/update individual-process report body:**
```json
{
  "productionDate": "2026-01-15",
  "menuId": 1,
  "lotId": 1,
  "divisionId": 1,
  "productionProcessId": 1,
  "recordingMode": "Individual",
  "entries": [
    { "hourSlot": "07:00-08:00", "employeeId": 1, "outputQuantity": 120 },
    { "hourSlot": "07:00-08:00", "employeeId": 2, "outputQuantity": 130 }
  ]
}
```
**Create/update group-process (Typing/QC) report body:**
```json
{
  "productionDate": "2026-01-15",
  "menuId": 1,
  "lotId": 1,
  "divisionId": 1,
  "productionProcessId": 3,
  "recordingMode": "Group",
  "memberIds": [1, 2, 3],
  "entries": [
    { "hourSlot": "07:00-08:00", "outputQuantity": 500 },
    { "hourSlot": "08:00-09:00", "outputQuantity": 450 }
  ]
}
```
- Only employees with attendance status `Hadir` on `productionDate` are accepted (`400`/`409` otherwise). Typing (Manual) and QC (Setting Inner) must be `"Group"`; all other processes are `"Individual"`.
- Group entries record one combined `outputQuantity` per hour; all present members are returned in `groupMembers` and are not split into per-operator outputs.
- Hour slots use the schedule in §1.4; totals are calculated server-side and returned in `totals` (`perHour`, `perOperator`, `perProcess`, `perDivision`, `dailyGrandTotal`). There are no hourly targets.
- `409` covers duplicate/invalid operator-hour conflicts.

### 3.5 Daily Production Reports

| Method & Path | Auth | Key params | Main status codes |
|---|---|---|---|
| `GET /production/daily-reports` | Bearer | Query: `dateFrom`, `dateTo`, `status` (`Draft`/`Final`), `divisionId`, `menuId`, `lotId`, `page`, `limit` | 200, 401 |
| `POST /production/daily-reports` | Bearer | Body: `productionDate`, `items[]`, `materialUsages[]`; creates `Draft` | 201, 400, 401, 409 |
| `GET /production/daily-reports/:id` | Bearer | Path: `id` | 200, 401, 404 |
| `PUT /production/daily-reports/:id` | Bearer | Path: `id`; body same as create | 200, 400, 401, 409 |
| `POST /production/daily-reports/:id/finalize` | Bearer | Path: `id`; no body | 200, 400, 401, 409 |
| `DELETE /production/daily-reports/:id` | Bearer | Path: `id` | 200, 400, 401 |

**Create/update body:**
```json
{
  "productionDate": "2026-01-15",
  "items": [
    {
      "menuId": 1,
      "lotId": 1,
      "divisionId": 1,
      "initialStock": 10000,
      "goodProductionOutput": 2350,
      "ngQuantity": 150,
      "ngDetails": [
        { "defectTypeId": 1, "quantity": 100 },
        { "defectTypeId": 2, "quantity": 50 }
      ],
      "physicalEndingStock": 12000
    }
  ],
  "materialUsages": [
    { "itemId": 2, "menuId": 1, "lotId": 1, "quantity": 10, "unit": "bal" }
  ]
}
```
- `items` may contain multiple menus and multiple LOTs; each item's `divisionId` selects Manual or Setting Inner data fields.
- `ngQuantity` must equal the sum of `ngDetails[].quantity`; every NG detail uses exactly one primary `defectTypeId` (400 otherwise).
- `goodProductionOutput` maps to "Production Output" (Manual) / "Good Production Output" (Setting Inner).
- Server computes `theoreticalEndingStock`, `stockDifference`, and `hasStockDifferenceWarning`; mismatch does not block save but returns the warning.
- `POST` creates a **Draft** (no official stock/target effect). `POST /:id/finalize` moves Draft → Final and applies stock and target achievement effects; finalizing an already-Final report returns `409`. Final edits/deletes reverse previous effects and reapply without duplication. `DELETE` returns `409` if blocked by an active reference; otherwise returns `{ "deletedId": 1 }`.
- Material usage lines are deduplicated per report/detail path and processed only when the report is Final; fixed conversions (Inner 1 bal = 25 pcs) are applied automatically.

### 3.6 Monthly Production Targets

| Method & Path | Auth | Key params | Main status codes |
|---|---|---|---|
| `GET /production/targets` | Bearer | Query: `month` (`YYYY-MM`), `divisionId`, `page`, `limit` | 200, 401 |
| `GET /production/targets/history` | Bearer | Query: `divisionId`, `year`, `page`, `limit` | 200, 401 |
| `POST /production/targets` | Bearer | Body: month, division, menu target details, carry-forward flag | 201, 400, 401, 409 |
| `GET /production/targets/:id` | Bearer | Path: `id` | 200, 401, 404 |
| `PUT /production/targets/:id` | Bearer | Path: `id`; body same as create | 200, 400, 401, 409 |

**Create/update target body:**
```json
{
  "month": "2026-01",
  "divisionId": 2,
  "details": [
    { "menuId": 1, "targetQuantity": 20000 },
    { "menuId": 2, "targetQuantity": 50000 }
  ],
  "carryForwardPreviousOutstanding": true
}
```
- Manual and Setting Inner targets are maintained separately by `divisionId`; `currentMonthlyTarget` is the sum of `details[].targetQuantity`.
- With `carryForwardPreviousOutstanding: true`, server sets `previousOutstandingTarget` from the prior period's remaining target and exposes it separately from the new target.
- `actualAchievement` is computed only from Final Daily Production Reports; previous months remain in history and are not overwritten.
- Duplicate target for the same month+division returns `409`; updates to an existing month preserve history rules.

### 3.7 Inventory & Stock Movements

| Method & Path | Auth | Key params | Main status codes |
|---|---|---|---|
| `GET /inventory/stock-balances` | Bearer | Query: `page`, `limit`, `search`, `itemId`, `menuId`, `lotId`, `stockCategory` | 200, 401 |
| `GET /inventory/stock-balances/:id` | Bearer | Path: `id` | 200, 401, 404 |
| `GET /inventory/stock-movements` | Bearer | Query: `dateFrom`, `dateTo`, `itemId`, `menuId`, `lotId`, `stockCategory`, `movementType`, `referenceType`, `referenceId`, `page`, `limit` | 200, 401 |
| `GET /inventory/material-usages` | Bearer | Query: `dateFrom`, `dateTo`, `itemId`, `menuId`, `lotId`, `page`, `limit` | 200, 401 |
| `GET /inventory/goods-issues` | Bearer | Query: `dateFrom`, `dateTo`, `itemId`, `menuId`, `lotId`, `stockCategory`, `deliveryNoteId`, `page`, `limit` | 200, 401 |

- Stock balances are separated by item, menu/LOT where applicable, and `stockCategory` (`Material`, `WIP`, `FG`, `NG`, `Repair`). Bag balances are distinguished by `menuId` + `lotId`.
- Stock movements are append-only history with signed `quantityChange` and resulting `balanceAfter`.
- `GET /inventory/goods-issues` is a **read-only** outbound list derived from confirmed PT AMS delivery notes/shipment movements. There is intentionally **no** `POST /inventory/goods-issues`: delivery note shipment confirmation is the single outbound stock deduction path. Never deduct the same shipment through a second outgoing record.
- Stock must never go below `0`; any transaction requesting more than available stock returns `409 INSUFFICIENT_STOCK`.
- Material usages list is read-only history; material usage writes occur through Daily Production Report finalization/edits.

### 3.8 Goods Receipts & Returns

| Method & Path | Auth | Key params | Main status codes |
|---|---|---|---|
| `GET /inventory/goods-receipts` | Bearer | Query: `dateFrom`, `dateTo`, `transactionType` (`Incoming`/`Retur dari HWI`), `hwiDeliveryNoteNumber`, `page`, `limit` | 200, 401 |
| `POST /inventory/goods-receipts` | Bearer | Body: transaction header + `items[]` | 201, 400, 401, 409 |
| `GET /inventory/goods-receipts/:id` | Bearer | Path: `id` | 200, 401, 404 |
| `PUT /inventory/goods-receipts/:id` | Bearer | Path: `id`; body same as create | 200, 400, 401, 409 |
| `DELETE /inventory/goods-receipts/:id` | Bearer | Path: `id` | 200, 400, 401, 409 |
| `GET /inventory/returns` | Bearer | Query: `dateFrom`, `dateTo`, `page`, `limit` (fixed `transactionType=Retur dari HWI`) | 200, 401 |

**Create/update goods receipt body (incoming):**
```json
{
  "transactionType": "Incoming",
  "hwiDeliveryNoteNumber": "HWI-2026-001",
  "receivingDate": "2026-01-15",
  "transporterName": "PT Trans Logistik",
  "vehicleRegistrationNumber": "B 1234 XYZ",
  "remarks": "",
  "items": [
    {
      "itemId": 1,
      "itemCode": "BAG-001",
      "menuId": 1,
      "lotNumber": "LOT-001",
      "stockCategory": "Material",
      "quantity": 1000,
      "unit": "pcs",
      "packagingType": "pallet",
      "remarks": ""
    }
  ]
}
```
- Use `transactionType: "Retur dari HWI"` for returns from PT HWI; `POST /inventory/goods-receipts` is the write endpoint for both incoming goods and returns. `GET /inventory/returns` is a convenience view/filter of the same resource.
- `hwiDeliveryNoteNumber` is stored as the original physical HWI document number (never system-generated); it is optional for returns.
- One transaction may contain multiple item types and multiple stock categories. `lotId` may be supplied instead of `lotNumber`; if `lotNumber` is new for `menuId`, the server auto-creates the LOT. Bag without a LOT returns `400`. LOT must belong to the supplied menu (`400`/`409` otherwise).
- Stock increases immediately on successful `POST`/`PUT` save; response returns the receipt plus `stockMovements[]`.
- `PUT` reverses the prior stock effect and applies the updated receipt effect; `DELETE` displays/uses the stock-impact preview (see §3.16) and reverses the stock effect without touching physical documents. No photo/scanned upload fields exist.

### 3.9 PT HWI Delivery Notes

| Method & Path | Auth | Key params | Main status codes |
|---|---|---|---|
| `GET /delivery-notes/hwi` | Bearer | Query: `dateFrom`, `dateTo`, `hwiDeliveryNoteNumber`, `page`, `limit` | 200, 401 |
| `POST /delivery-notes/hwi` | Bearer | Body: HWI note header + `items[]` | 201, 400, 401, 409 |
| `GET /delivery-notes/hwi/:id` | Bearer | Path: `id` | 200, 401, 404 |
| `PUT /delivery-notes/hwi/:id` | Bearer | Path: `id`; body same as create | 200, 400, 401, 409 |

**Create/update body:**
```json
{
  "hwiDeliveryNoteNumber": "HWI-2026-001",
  "deliveryDate": "2026-01-15",
  "transporterName": "PT Trans Logistik",
  "vehicleRegistrationNumber": "B 1234 XYZ",
  "remarks": "",
  "items": [
    {
      "itemId": 1,
      "menuId": 1,
      "lotNumber": "LOT-001",
      "quantity": 1000,
      "unit": "pcs",
      "packagingType": "pallet",
      "remarks": ""
    }
  ]
}
```
- Number is supplied from the physical document; no number-generation endpoint. Duplicate `hwiDeliveryNoteNumber` returns `409`.
- Supports multiple item types per note. `POST` records the document; stock is increased only through the linked goods receipt (`/inventory/goods-receipts`) or return transaction.

### 3.10 PT AMS Delivery Notes

| Method & Path | Auth | Key params | Main status codes |
|---|---|---|---|
| `GET /delivery-notes/ams` | Bearer | Query: `dateFrom`, `dateTo`, `status` (`Draft`/`Confirmed`), `search`, `page`, `limit` | 200, 401 |
| `GET /delivery-notes/ams/next-number` | Bearer | Query: `date` (`YYYY-MM-DD`; defaults today) | 200, 401 |
| `POST /delivery-notes/ams` | Bearer | Body: document fields + `items[]` | 201, 400, 401, 409 |
| `GET /delivery-notes/ams/:id` | Bearer | Path: `id` | 200, 401, 404 |
| `PUT /delivery-notes/ams/:id` | Bearer | Path: `id`; body same as create (number not editable) | 200, 400, 401, 409 |
| `GET /delivery-notes/ams/:id/pdf` | Bearer | Path: `id`; returns PDF stream, records reprint/print metadata | 200, 401, 404 |
| `POST /delivery-notes/ams/:id/confirm-shipment` | Bearer | Path: `id`; body optional `{ "shipmentDate": "YYYY-MM-DD" }` | 200, 400, 401, 409 |

**Create/update body:**
```json
{
  "deliveryDate": "2026-01-15",
  "recipient": "PT HWI",
  "destinationCompany": "PT Hagihara West Java Industry",
  "destinationLocation": "Karawang",
  "vehicleId": 1,
  "driverId": 1,
  "remarks": "",
  "items": [
    {
      "itemId": 1,
      "menuId": 1,
      "lotId": 1,
      "stockCategory": "FG",
      "quantity": 1000,
      "unit": "pcs",
      "packagingType": "pallet",
      "remarks": ""
    }
  ]
}
```
- Server generates `deliveryNoteNumber` on create using `NNN/AMS/ROMAN_MONTH/YY`; `GET /next-number` only previews the next available number. Issued numbers are never reused; `PUT` cannot change the number. If error discovered after printing, edit data and reprint using the same number (`GET /:id/pdf`).
- On create/update, server validates selected goods exist in stock and have sufficient availability; exceeding stock returns `409 INSUFFICIENT_STOCK`.
- Document creation and shipment confirmation are separate: `status` starts `"Draft"` and **no stock is reduced** before shipment confirmation. `POST /:id/confirm-shipment` validates availability again, sets `status: "Confirmed"`, records `shipmentConfirmedAt`, and deducts stock **exactly once** using `delivery_notes` as the single outbound deduction source. Confirming an already confirmed note or exceeding stock returns `409`.
- `GET /:id/pdf` returns the official PT AMS delivery note PDF layout including signature fields; print/reprint uses the same number.

### 3.11 Repairs (QC Flow)

| Method & Path | Auth | Key params | Main status codes |
|---|---|---|---|
| `GET /inventory/repairs` | Bearer | Query: `dateFrom`, `dateTo`, `status`, `itemId`, `menuId`, `lotId`, `page`, `limit` | 200, 401 |
| `POST /inventory/repairs` | Bearer | Body: repair request fields | 201, 400, 401, 409 |
| `GET /inventory/repairs/:id` | Bearer | Path: `id` | 200, 401, 404 |
| `POST /inventory/repairs/:id/approve` | Bearer | Path: `id`; optional body `{ "notes": "..." }` | 200, 400, 401, 409 |
| `POST /inventory/repairs/:id/qc-result` | Bearer | Path: `id`; body `result`, optional `targetStockCategory`, `notes` | 200, 400, 401, 409 |

**Create repair request body:**
```json
{
  "repairDate": "2026-01-15",
  "itemId": 1,
  "menuId": 1,
  "lotId": 1,
  "quantity": 20,
  "unit": "pcs",
  "notes": ""
}
```
**QC result body (passed):**
```json
{ "result": "Passed", "targetStockCategory": "FG", "notes": "Repair selesai" }
```
- New repair request starts `"Pending QC"` and does not change stock.
- `POST /:id/approve` requires `"Pending QC"`, sets `"In Repair"`, and moves quantity from `NG` to `Repair` after QC approval; other states/insufficient NG stock return `400`/`409`.
- `POST /:id/qc-result` requires `"In Repair"`: `"Passed"` requires `targetStockCategory: "WIP" | "FG"` and moves Repair → WIP/FG; `"Failed"` moves Repair → NG and leaves stock under NG. Repair items never auto-become WIP/FG without QC approval.

### 3.12 Stock Opname

| Method & Path | Auth | Key params | Main status codes |
|---|---|---|---|
| `GET /inventory/stock-opnames` | Bearer | Query: `dateFrom`, `dateTo`, `itemId`, `menuId`, `lotId`, `stockCategory`, `status`, `page`, `limit` | 200, 401 |
| `POST /inventory/stock-opnames` | Bearer | Body: `inspectionDate`, `items[]` | 201, 400, 401, 409 |
| `GET /inventory/stock-opnames/:id` | Bearer | Path: `id` | 200, 401, 404 |
| `PUT /inventory/stock-opnames/:id` | Bearer | Path: `id`; body same as create | 200, 400, 401, 409 |
| `POST /inventory/stock-opnames/:id/approve` | Bearer | Path: `id`; no body | 200, 400, 401, 409 |

**Create/update body:**
```json
{
  "inspectionDate": "2026-01-15",
  "items": [
    {
      "itemId": 1,
      "menuId": 1,
      "lotId": 1,
      "stockCategory": "FG",
      "physicalQuantity": 69950,
      "unit": "pcs"
    }
  ]
}
```
- On create/update server snapshots `systemQuantity`, computes `stockDifference = physicalQuantity - systemQuantity`, and stores the opname as `"Draft"` (no stock change).
- `POST /:id/approve` confirms the adjustment, sets status `"Approved"`, and updates system stock to the confirmed physical quantity; approving twice or invalid/negative quantities returns `409`/`400`.
- Saved opname results may be edited with `PUT`; if an edit affects quantities of an approved opname, server recalculates stock from the latest confirmed results without duplicate adjustment. History is retained (no delete required).

### 3.13 Master Data

All Master Data endpoints require `Bearer` auth and return `200`/`401` (plus `404` on missing `:id` and `400`/`409` below).

| Method & Path | Auth | Key params | Main status codes |
|---|---|---|---|
| `GET /master-data/divisions` | Bearer | None; returns divisions with nested `processes[]` | 200, 401 |
| `GET /master-data/production-processes` | Bearer | Query: `divisionId` | 200, 401 |
| `GET /master-data/items` | Bearer | Query: `page`, `limit`, `search`, `isActive` | 200, 401 |
| `POST /master-data/items` | Bearer | Body: item and unit rules | 201, 400, 401, 409 |
| `GET /master-data/items/:id` | Bearer | Path: `id` | 200, 401, 404 |
| `PUT /master-data/items/:id` | Bearer | Path: `id`; body same as create | 200, 400, 401, 409 |
| `DELETE /master-data/items/:id` | Bearer | Path: `id` | 200, 400, 401, 409 |
| `GET /master-data/menus` | Bearer | Query: `page`, `limit`, `search`, `isActive` | 200, 401 |
| `POST /master-data/menus` | Bearer | Body: menu fields | 201, 400, 401, 409 |
| `GET /master-data/menus/:id` | Bearer | Path: `id`; may include `lots[]` | 200, 401, 404 |
| `PUT /master-data/menus/:id` | Bearer | Path: `id`; body same as create | 200, 400, 401, 409 |
| `DELETE /master-data/menus/:id` | Bearer | Path: `id` | 200, 400, 401, 409 |
| `GET /master-data/lots` | Bearer | Query: `menuId`, `search`, `page`, `limit` | 200, 401 |
| `POST /master-data/lots` | Bearer | Body: `menuId`, `lotNumber` | 201, 400, 401, 409 |
| `GET /master-data/lots/:id` | Bearer | Path: `id` | 200, 401, 404 |
| `GET /master-data/defect-types` | Bearer | Query: `page`, `limit`, `search`, `isActive` | 200, 401 |
| `POST /master-data/defect-types` | Bearer | Body: `{ "name": "Sobek", "isActive": true }` | 201, 400, 401, 409 |
| `PUT /master-data/defect-types/:id` | Bearer | Path: `id`; body `{ "name": "...", "isActive": true }` | 200, 400, 401, 409 |
| `GET /master-data/transporters` | Bearer | Query: `page`, `limit`, `search`, `isActive` | 200, 401 |
| `POST /master-data/transporters` | Bearer | Body: `{ "name": "PT Trans Logistik", "isActive": true }` | 201, 400, 401, 409 |
| `PUT /master-data/transporters/:id` | Bearer | Path: `id`; body same as create | 200, 400, 401, 409 |
| `GET /master-data/drivers` | Bearer | Query: `page`, `limit`, `search`, `isActive` | 200, 401 |
| `POST /master-data/drivers` | Bearer | Body: `{ "name": "Ahmad", "isActive": true }` | 201, 400, 401, 409 |
| `PUT /master-data/drivers/:id` | Bearer | Path: `id`; body same as create | 200, 400, 401, 409 |
| `GET /master-data/vehicles` | Bearer | Query: `page`, `limit`, `search`, `isActive` | 200, 401 |
| `POST /master-data/vehicles` | Bearer | Body: `registrationNumber`, `vehicleType`, `transporterId`, `isActive` | 201, 400, 401, 409 |
| `PUT /master-data/vehicles/:id` | Bearer | Path: `id`; body same as create | 200, 400, 401, 409 |

**Create/update item body:**
```json
{
  "itemCode": "BAG-001",
  "name": "Bag",
  "unitType": "bag",
  "allowedUnits": ["pallet", "pcs"],
  "baseUnit": "pcs",
  "pcsPerBal": null,
  "requiresLot": true,
  "isActive": true
}
```
**Create/update menu body:**
```json
{ "name": "Musimas Block Type", "code": "M-001", "isActive": true }
```
**Create LOT body:**
```json
{ "menuId": 1, "lotNumber": "LOT-001" }
```
**Create/update vehicle body:**
```json
{
  "registrationNumber": "B 1234 XYZ",
  "vehicleType": "Truck",
  "transporterId": 1,
  "isActive": true
}
```
- `DELETE` is allowed only for unused items/menus; if referenced by transactions/stock/LOT/production, returns `409` (deactivate via `isActive: false` instead).
- LOT numbers belong to exactly one menu; auto-created by transaction endpoints when a new `lotNumber` is first entered for that menu. Duplicate LOT in the same menu or assigning an existing LOT to another menu returns `409`/`400`.
- Item unit rules must match §1.5/§2.5; `requiresLot` is true for Bag. Defect types are reused by NG details and are maintained by name/isActive.
- Paginated master lists return `{ items, meta }`; non-paginated lists (divisions, processes) return arrays under `data.items`.

### 3.14 Dashboard

| Method & Path | Auth | Key params | Main status codes |
|---|---|---|---|
| `GET /dashboard` | Bearer | Query: `date` (`YYYY-MM-DD`, default today WIB), `chartDays` (default `7`, max `30`) | 200, 400, 401 |

**200 response data:**
```json
{
  "asOfDate": "2026-01-15",
  "employeeSummary": { "totalActiveEmployees": 50, "presentToday": 45 },
  "productionSummary": {
    "totalProductionToday": 12000,
    "totalNgToday": 150,
    "manualTargetAchievement": {
      "month": "2026-01",
      "currentMonthlyTarget": 120000,
      "previousOutstandingTarget": 0,
      "totalObligation": 120000,
      "actualAchievement": 90000,
      "remainingTarget": 30000,
      "achievementPercentage": 75
    },
    "settingInnerTargetAchievement": {
      "month": "2026-01",
      "currentMonthlyTarget": 120000,
      "previousOutstandingTarget": 10000,
      "totalObligation": 130000,
      "actualAchievement": 90000,
      "remainingTarget": 40000,
      "achievementPercentage": 69.23
    }
  },
  "inventorySummary": {
    "totalFgStock": 70000,
    "totalMaterialStock": 50000,
    "incomingGoodsSummary": { "transactionCount": 5, "totalQuantity": 15000 },
    "outgoingGoodsSummary": { "transactionCount": 3, "totalQuantity": 10000 }
  },
  "productionChart": [
    { "productionDate": "2026-01-09", "totalProduction": 11000, "totalNg": 120 }
  ]
}
```
- Dashboard is the default post-login page. Chart is daily production by `productionDate` only (no hourly breakdown).

### 3.15 Reports & Exports

| Method & Path | Auth | Key params | Main status codes |
|---|---|---|---|
| `GET /reports/:reportType` | Bearer | Path: `reportType`; query: filters below + `page`, `limit` | 200, 400, 401 |
| `GET /reports/:reportType/export` | Bearer | Path: `reportType`; same filters + `format` (`xlsx` or `pdf` where allowed) | 200 (file stream), 400, 401 |

**Shared filters:** `datePreset`, `dateFrom`, `dateTo`, `menuId`, `lotId`, `divisionId`, `productionProcessId`, `stockCategory`, `itemId`, `employeeId`, `attendancePeriod` (for attendance reports), `month`, `year`.
- `datePreset`: `today` | `last_7_days` | `last_30_days` | `this_month` | `previous_month` | `this_year` | `custom`. For `custom`, `dateFrom` and `dateTo` are required (`400` otherwise); `month` (`YYYY-MM`) and `year` support target/attendance reports.

| reportType | Report | Allowed `format` | Notes |
|---|---|---|---|
| `employee` | Employee Report | `xlsx` | `employeeId`, `divisionId`, status filters |
| `attendance` | Attendance Report | `xlsx` | `attendancePeriod`: `daily`, `period_11_25`, `period_26_10`, `monthly`, `annual`; `employeeId`, `divisionId` |
| `hourly-production` | Hourly Production Report | `xlsx` | Date, menu, LOT, division, process, operator filters |
| `daily-production` | Daily Production Report | `xlsx` | Date, menu, LOT, division filters; include Draft/Final as appropriate |
| `production-target` | Production Target Achievement Report | `xlsx` | `month`, `divisionId`; actual from Final daily reports |
| `inventory` | Inventory Report | `xlsx` | `itemId`, `menuId`, `lotId`, `stockCategory` |
| `incoming-goods` | Incoming Goods Report | `xlsx` | Item/menu/LOT/category/date filters |
| `outgoing-goods` | Outgoing Goods Report | `xlsx` | Derived from confirmed delivery notes |
| `stock-opname` | Stock Opname Report | `xlsx` | Item/menu/LOT/category/date filters |
| `delivery-note` | Delivery Note Report | `xlsx`, `pdf` | HWI/AMS delivery note records; full AMS note PDF is also `GET /delivery-notes/ams/:id/pdf` |
| `return` | Return Report | `xlsx` | Goods receipts with `transactionType=Retur dari HWI` |

**Report 200 response data:**
```json
{
  "reportType": "inventory",
  "filters": {
    "datePreset": "this_month",
    "dateFrom": "2026-01-01",
    "dateTo": "2026-01-31"
  },
  "columns": [
    { "key": "itemName", "label": "Item Name" },
    { "key": "lotNumber", "label": "LOT" },
    { "key": "stockCategory", "label": "Stock Category" },
    { "key": "quantity", "label": "Quantity" }
  ],
  "rows": [],
  "summary": {},
  "meta": { "page": 1, "limit": 20, "totalItems": 0, "totalPages": 0 }
}
```
- Export returns `200` with `Content-Type` (`application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` for `.xlsx` or `application/pdf`) and `Content-Disposition: attachment; filename="..."`. Unsupported `format` for a report type returns `400`.

### 3.16 Data Integrity & Stock Impact Preview

| Method & Path | Auth | Key params | Main status codes |
|---|---|---|---|
| `GET /stock-impact` | Bearer | Query: `entityType`, `entityId`, `action` (`edit`/`delete`) | 200, 400, 401 |

**200 response data:**
```json
{
  "entityType": "daily_report",
  "entityId": 1,
  "action": "delete",
  "affectedBalances": [
    {
      "itemId": 1,
      "itemName": "Bag",
      "menuId": 1,
      "lotId": 1,
      "stockCategory": "FG",
      "currentQuantity": 70000,
      "expectedChange": -2500,
      "expectedQuantity": 67500
    }
  ],
  "affectedTargets": [
    {
      "month": "2026-01",
      "divisionId": 1,
      "currentAchievement": 90000,
      "expectedChange": -2350,
      "expectedAchievement": 87650
    }
  ]
}
```
- `entityType`: `goods_receipt` | `daily_report` | `delivery_note_ams` | `stock_opname` | `repair`.
- Used by confirmation dialogs to display expected stock/target impact before edit/delete or shipment/recalculation. The actual mutation endpoints still enforce all validation and atomic stock updates; deleting a transaction reverses its stock effect and must not alter physical documents/manual company records.
- Duplicate stock increases/deductions must be prevented across Draft→Final transitions, report edits/deletes, delivery-note confirmation, returns, repairs, and material usage. Minimal deletion audit logs are retained server-side for error investigation; deleted transactions do not appear in active operational reports.
- Global rules enforced by all mutation endpoints: Super Admin auth, WIB timestamps, single operational location, atomic stock transactions, no stock below available quantity, LOT-menu consistency, Bag LOT requirement, no forced LOT for non-LOT items, and official stock reduction for outbound shipments only after delivery-note shipment confirmation.

