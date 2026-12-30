# Implementation Tasks — PT AMS Operational Management Information System (MVP)

## Scope & Working Rules

- Scope source: `docs/prd-pt-ams.md` (full MVP). Visual source: `docs/DESIGN.md`. API source of truth: `docs/integration/api-documentation-v1.md`.
- **Direct backend integration:** All data must come from the real API documented in `docs/integration/api-documentation-v1.md` through `src/services/apiClient.js` and per-module services under `src/services/`. Components must not call `axios`/`fetch` directly. Do not invent endpoints, fields, enums, or fixture structures outside that document.
- **Existing slices are the starting point:** Existing JSX under `src/pages/`, `src/layout/`, and `src/components/` must be refactored in place, not replaced with new fixture-driven pages. Remove local initial data arrays and lifted state from the layout; replace them with router pages and service-backed hooks.
- **Mockup policy:** Only build production UI for features with an HTML mockup in `docs/`. For `Mockup: Pending` features, register routes/navigation stubs and prepare service mappings as needed, but pause UI implementation until the mockup is added. Do not invent full layouts.
- **Routing-first:** For every feature, register its routes and route-level placeholders before building pages/components so completed work is previewable immediately.
- **Structure:** Keep each feature self-contained under `src/pages/<feature>/`; shared code goes in `src/components/ui/`, `src/components/form/`, `src/hooks/`, `src/services/`, `src/context/`, `src/utils/`, `src/routes/`, `src/layout/`. Check existing shared folders before creating new files.
- **Reuse-first:** Inspect `src/components/ui/`, `src/components/form/`, `src/hooks/`, `src/services/`, and `src/utils/` before creating anything. Reuse or extend existing primitives, hooks, services, and utilities whenever they fit.
- **Naming:** PascalCase for pages/components with a clear feature prefix (e.g. `EmployeeListPage.jsx`, `EmployeeFormDialog.jsx`, `HourlyProductionReportPage.jsx`); camelCase for hooks/services/utilities (e.g. `useEmployees.js`, `employeeService.js`, `attendanceUtils.js`).
- **Styling:** Tailwind CSS v4 utilities and semantic tokens from `src/index.css` only. No per-page/component `.css` files. Use the self-hosted Poppins fonts and existing PT AMS assets.
- **Feedback states:** Every page, table, and dashboard section must use shared `Skeleton` loading states, `EmptyState`, and `ErrorState` consistently. Skeleton components are the primary loading state; do not use plain spinners as the primary page/table/section loading state.
- **API conventions:** Use `/api/v1`, `Authorization: Bearer <token>`, `camelCase` JSON keys, the `{ status, message, data }` envelope, Indonesian error messages, `data.code`/`data.errors`, and pagination `{ items, meta }` exactly as documented.
- **Status tags:** `Mockup: Available` lists the reference folder(s); `Mockup: Pending` means no HTML mockup exists yet.

## Key MVP Business Rules (Must Be Preserved)

- **Super Admin only:** Single role `super_admin` with full CRUD/transaction/report access. Employee records are not login accounts. No multi-role/RBAC in MVP.
- **Draft vs Final:** Daily Production Reports in **Draft** do not affect official stock balances or target achievement; **Final** reports are official and affect both. Editing/deleting a Final report is handled by the API (reverse previous effects, then re-apply) without duplicate deductions or increases.
- **Single outbound deduction source:** PT AMS **delivery note shipment confirmation** (`POST /api/v1/delivery-notes/ams/:id/confirm-shipment`) is the single outbound stock deduction path for shipped goods. Do not deduct the same stock via a separate outgoing-goods transaction. Stock is never reduced before shipment confirmation.
- **Outgoing goods validation:** Stock must never go below available quantity; the API rejects transactions exceeding available stock with `INSUFFICIENT_STOCK`. Surface the API error clearly and keep the form values for correction.
- **Server-authoritative calculations:** Stock balances, stock differences, production totals, target achievement/remaining values, delivery-note numbering, and outgoing-goods snapshots come from the API. Frontend helpers may format or preview values, but must not replace or override server results.
- **Typing/QC group output:** Typing (Manual division) and QC (Setting Inner division) use `recordingMode: "Group"` and record one combined output per hour for the group; individual operator outputs are not distributed. All present group members are still displayed.
- **Operators:** Hourly reports may only select operators marked present (`Hadir`) on the selected date via the attendance sheet API; production process assignments do not permanently restrict employees. The API validates active status and attendance on save.
- **Units/conversions:** Inner: **1 bal = 25 pcs** (auto-convert). Bag: pallets and pcs (pcs per pallet varies; `quantityInBaseUnit` required for variable packaging). Cover Inner/Cover Outer: bal, no fixed conversion. Valve: pcs. Glue: KG.
- **LOT rules:** Bag requires a LOT; LOT belongs to exactly one menu; one menu may have many LOTs; LOTs auto-create on first entry where the API supports it. Inner, Cover, Valve, Glue have no individual LOT but can be associated with menu+LOT during production usage recording.
- **NG/Repair:** Each NG item uses exactly one primary defect type; total NG equals the sum of defect classifications. NG moves to Repair only after QC approval; successful repair moves to WIP/FG only after QC approval; failed repair stays NG. Follow the repair status flow and API transitions.
- **Material usage:** Material stock is deducted by the API from Material stock based on actual production usage exactly once per LOT/process path; never re-deduct for subsequent processes/divisions.
- **Monthly targets:** Maintained separately for Manual and Setting Inner divisions. Actual achievement comes only from Final Daily Production Reports. Remaining Target = Current Monthly Target + Previous Outstanding Target − Actual Achievement.
- **Other rules:** WIB (UTC+7) timestamps on transactions; single operational location; deactivate employees instead of deleting; no photo/scan upload for HWI delivery notes; PT AMS delivery note numbers reset to `001` each month (`001/AMS/XII/26` format, Roman month, 2-digit year) and issued numbers are never reused.

---

## Phase 0 — Refactoring & Foundation (Before Feature Integration)

> Complete this phase before refactoring feature slices or connecting module endpoints. It establishes the Tailwind v4 design system, shared primitives, API client, auth context, routing guard, and app shell that every feature phase reuses.

### 0.1 Fix Build/Tooling Configuration — Mockup: Available (02dashboard shell reference)
- [x] Update `vite.config.js` to use `@tailwindcss/vite` (`import tailwindcss from "@tailwindcss/vite"`) instead of the PostCSS `tailwindcss` import; keep the React plugin.
- [x] Configure the `@` path alias (and `jsconfig.json` if required by shadcn/ui) so shared imports and UI components resolve consistently.
- [x] Initialize/verify shadcn/ui conventions (`components.json`, `src/components/ui/`, `cn()` helper in `src/utils/cn.js`) without introducing a conflicting component library.
- [x] Verify Tailwind v4 CSS-first setup: no `tailwind.config.js` or PostCSS config required; utilities are generated from `src/index.css`.
- [x] Confirm unused dependencies remain available for planned features (`react-router`, `react-hook-form`, `@hookform/resolvers`, `zod`, `axios`, `recharts`, `motion`, `lucide-react`).

### 0.2 Delete Legacy CSS, Consolidate Design Tokens & Reuse Assets — Mockup: Available (all mockups)
- [x] Delete every legacy per-page/component stylesheet and the legacy `src/styles/` folder: `src/styles/variables.css`, `src/styles/global.css`, `src/styles/login.css`, `src/layout/MainLayout.css`, `src/components/AppSidebar.css`, `src/components/AppHeader.css`, `src/pages/dashboard/Dashboard.css`, `src/pages/employee-attendance/employees/Employees.css`, `src/pages/employee-attendance/attendance/Attendance.css`, `src/pages/production/hourly/HourlyProduction.css`, `src/pages/production/daily/DailyProduction.css`, and `src/pages/production/monthly-target/MonthlyTarget.css`.
- [x] Keep `src/index.css` as the only CSS file: remove `@import "./styles/..."` entries, keep `@import "tailwindcss"`, and define all design tokens there.
- [x] Keep Poppins self-hosted from `src/assets/fonts/`; confirm regular 400, italic 400, 500, and 700 `@font-face` definitions and `--font-sans` mapping remain in `src/index.css` (no CDN fonts).
- [x] Define semantic CSS variables from `docs/DESIGN.md` §3.5: background, foreground, card, popover, primary (`#595BB7`), secondary, muted, accent, destructive, border, input, ring, radius (`0.375rem`), plus separate `--brand-coral` (`#F25664`), brand black, text tokens, and semantic success/warning/error/info.
- [x] Expose tokens through Tailwind v4 `@theme` so classes like `bg-background`, `text-foreground`, `border-border`, `bg-primary`, `text-muted-foreground`, `bg-card`, and the coral token are used instead of raw hex values.
- [x] Configure base body typography, focus-visible styling, reduced-motion handling, and responsive content container rules (98% desktop / 95% mobile).
- [x] Reuse existing assets in `src/assets/images/` (e.g. `ams-logo.webp`) and `public/` (e.g. `ams-logo.webp`); do not duplicate, re-download, or hotlink assets.

### 0.3 Shared UI, Form & Feedback Primitives — Mockup: Available (UI patterns from DESIGN.md)
- [x] Build/verify reusable primitives under `src/components/ui/`, prioritizing the high-use set: `Button`, `Input`, `Textarea`, `Select`, `Checkbox`/`Switch`, `Label`, `Badge`/status badge, `Card`, `Dialog`, `Dropdown`/`Popover`, `DataTable`/table wrapper (zebra rows + horizontal scroll), `Pagination`, `Tabs`, and `Toast`/feedback.
- [x] Ensure `DataTable`, `Pagination`, `Dialog`, and `Badge` support the real API list shapes (`items`, `meta: { page, limit, totalItems, totalPages }`), keyboard interaction, and accessible labels.
- [x] **Loading state — Skeleton:** Create reusable `src/components/ui/Skeleton.jsx` plus table-skeleton and card-skeleton components/patterns (e.g. `TableSkeleton`, `CardSkeleton`); use skeletons as the primary loading state for every page, table, card group, and dashboard section. Do not use plain spinners as the primary loading state; spinners are allowed only for inline button/submit states.
- [x] **Empty state:** Create reusable `src/components/ui/EmptyState.jsx` with an icon, concise Indonesian message, and optional action button; make `DataTable` and page sections able to render it when API results are empty.
- [x] **Error state:** Create reusable `src/components/ui/ErrorState.jsx` that displays the concise Indonesian error message from the API envelope (`message`) and a retry action; use it for page/table/section load failures instead of blank content or raw errors.
- [x] Build shared form wrappers under `src/components/form/`: `FormField` with label/required marker/help/error, validation message, and consistent focus/error/disabled states tied to `react-hook-form` + `zod`.
- [x] Build shared page primitives under `src/layout/` or `src/components/`: page heading, section header, content container, filter bar, confirmation dialog pattern, and stock-impact confirmation dialog pattern.
- [x] Ensure all interactive components have hover/focus/active/disabled/loading states, accessible labels for icon-only controls, keyboard operability, and status not conveyed by color alone.

### 0.4 API Client & Per-Module Service Layer — Mockup: Available (API contract)
- [ ] Create `src/services/apiClient.js` using `axios` with base URL `/api/v1`; attach `Authorization: Bearer <token>` from the auth session; normalize success/error envelopes; expose `status`, `message`, `code`, `errors`, and HTTP status on thrown errors.
- [ ] Handle global `401 UNAUTHORIZED` by clearing the session and redirecting to `/login`; preserve Indonesian `message` and `data.errors[].field/message` for inline form errors; support query params and paginated responses.
- [ ] Add a safe binary download helper for PDF/XLSX responses that checks `response.ok` and `Content-Type`, parses JSON error envelopes, and reads `Content-Disposition` for the filename.
- [ ] Create per-module service modules matching the API document: `authService.js`, `dashboardService.js`, `employeeService.js`, `attendanceService.js`, `masterDataService.js`, `productionService.js`, `inventoryService.js`, `deliveryNoteService.js`, `repairService.js`, `stockOpnameService.js`, `stockImpactService.js`, and `reportService.js`.
- [ ] Keep service functions thin and typed by convention (e.g. `listEmployees(params)`, `createEmployee(payload)`, `getAttendanceSheet(date)`), matching exact paths, methods, request fields, query names, and response envelopes from `docs/integration/api-documentation-v1.md`.
- [ ] Ensure UI components and feature hooks never import `axios` or hard-code API paths; only service modules call `apiClient`.

### 0.5 Auth Context, Route Guard & App Shell — Mockup: Available (01login, 02dashboard)
- [ ] Create `src/context/AuthContext.jsx`: expose `user`, `token`, `isAuthenticated`, `isLoading`, `signIn`, and `signOut`; persist session token/user with a single storage convention; restore/verify the session via `GET /api/v1/auth/me`; clear session on logout or `401`.
- [ ] Create `src/routes/ProtectedRoute.jsx`: show a shared skeleton loading state while restoring the session, redirect unauthenticated users to `/login`, and redirect authenticated users away from `/login`.
- [ ] Replace the existing `src/layout/MainLayout.jsx` + CSS with `src/layout/AppLayout.jsx`; refactor/reuse `AppSidebar.jsx` and `AppHeader.jsx` into Tailwind and shared primitives, keeping only layout concerns.
- [ ] Implement the responsive shell from `docs/DESIGN.md` §7: fixed desktop sidebar, collapsible icon rail for tablet, drawer navigation for mobile, minimal header with page context and Super Admin profile/logout, and the 98%/95% content container.
- [ ] Sidebar: use the PT AMS logo from the existing asset, grouped navigation for Dashboard, Employees, Attendance, Production (Hourly, Daily, Monthly Targets), Inventory, Delivery Notes, Master Data, and Reports; active-route styling in brand indigo.
- [ ] Header: mobile menu trigger, current page/section context, Super Admin profile/menu, logout action, and responsive behavior with no horizontal overflow.
- [ ] Implement app-level loading with shared skeletons, error with shared `ErrorState`, and not-found states.

### 0.6 Routing-First Architecture & Feature Skeleton — Mockup: Available
- [ ] Replace the manual `isAuthenticated` switch in `src/App.jsx` with `react-router` route configuration using `ProtectedRoute` and `AppLayout`; redirect `/` to `/dashboard`.
- [ ] Register routes before feature UI work: `/login`, `/dashboard`, `/employees`, `/employees/:id`, `/attendance`, `/production/hourly`, `/production/hourly/new`, `/production/hourly/:id`, `/production/daily`, `/production/daily/new`, `/production/daily/:id`, `/production/targets`, `/production/targets/:id`, `/inventory/incoming`, `/inventory/outgoing`, `/inventory/returns`, `/inventory/items`, `/inventory/menus-lots`, `/inventory/repair`, `/inventory/stock-opname`, `/delivery-notes/hwi`, `/delivery-notes/ams`, `/master-data`, `/reports`.
- [ ] Add route-level placeholder pages for `Mockup: Pending` routes clearly marked as awaiting mockup (no invented full layouts).
- [ ] Create feature folders under `src/pages/` (`login/`, `dashboard/`, `employee-attendance/`, `production/`, `inventory/`, `delivery-notes/`, `master-data/`, `reports/`) and shared folders `src/services/`, `src/routes/`, `src/context/`, `src/hooks/`, `src/utils/`.
- [ ] Remove local initial data arrays and lifted domain state from `MainLayout`/`App`; each routed feature page owns its service-backed data and loading/empty/error states using shared feedback components.
- [ ] Verify no legacy stylesheet imports remain and no local fixture/adaptor layer is introduced; all API data flows through `src/services/`.

---

## Phase 1 — Authentication & Login

### 1.1 Refactor Login UI — Mockup: Available (01login)
- [ ] Rename/refactor the existing `src/pages/login/Login.jsx` into `src/pages/login/LoginPage.jsx`; remove its dependency on `src/styles/login.css` and convert the visual styling to Tailwind v4 + semantic tokens.
- [ ] Match `docs/01login/pt_ams_login.html`: brand panel/logo using existing assets, `email` + `password` fields (per API contract, not username), show/hide password, submit button, loading and error states, responsive mobile layout.
- [ ] Reuse shared `Button`, `Input`, and `FormField` components; validate with `react-hook-form` + `zod` + `@hookform/resolvers`; accessible labels and inline errors.
- [ ] Use shared `Skeleton` for session-restoration/page loading and shared `ErrorState` for page-level auth/network failures with retry; keep inline field errors for validation and use button loading state only for submit progress (not a full-page spinner).
- [ ] Ensure login failure feedback is clear and not conveyed by color alone; prevent duplicate submissions while loading.

### 1.2 Backend Login, Session & Access — Mockup: Available (01login)
- [ ] Integrate `POST /api/v1/auth/login` through `authService.js` with `{ email, password }`; map `400 VALIDATION_ERROR` to field errors and `401 UNAUTHORIZED` to a clear Indonesian form error.
- [ ] Store the returned `token`, `tokenType`, and `user` in `AuthContext`; persist the session across refresh and verify it with `GET /api/v1/auth/me`.
- [ ] Integrate `POST /api/v1/auth/logout` for logout; clear local session state and redirect to `/login` even if the server responds with `401`.
- [ ] Redirect successful login to `/dashboard`; redirect already-authenticated users away from `/login`; keep only the `super_admin` role and do not add register/refresh endpoints or employee login/role management.
- [ ] Show shared skeleton loading while session/auth state is being restored and shared `ErrorState` (API envelope message + retry) if auth bootstrap fails; never leave a blank screen or rely on a plain spinner.

---

## Phase 2 — Dashboard

### 2.1 Refactor Dashboard UI — Mockup: Available (02dashboard)
- [ ] Rename/refactor `src/pages/dashboard/Dashboard.jsx` into `DashboardPage.jsx`; delete/stop importing `Dashboard.css`; convert the layout to Tailwind v4 and semantic tokens.
- [ ] Build `DashboardPage` matching `docs/02dashboard/pt_ams_dashboard.html` with responsive layout and shared `Card`, `Badge`, `Skeleton`, `EmptyState`, and `ErrorState` primitives.
- [ ] Remove employee/attendance props and hard-coded values from the old layout-driven dashboard; read all summary values from the dashboard service hook.
- [ ] Keep summary sections: employee summary cards (total active employees, employees present today); production summary cards (total production today, total NG today, Manual monthly target achievement, Setting Inner monthly target achievement — separate); inventory summary cards (total FG stock, total Material stock, incoming goods summary, outgoing goods summary).
- [ ] Build the production chart with `recharts`: daily production series from `productionChart` (`productionDate`, `totalProduction`, `totalNg`), responsive container, accessible legend/tooltips, loading/empty/error states.
- [ ] Implement shared feedback states for every dashboard card group/section and chart: `Skeleton` while loading (card skeleton for summaries, chart/table skeleton for the chart), `EmptyState` when a section has no data (e.g. no finalized production), and `ErrorState` with the API envelope message and retry action.

### 2.2 Dashboard Backend Integration — Mockup: Available (02dashboard)
- [ ] Integrate `GET /api/v1/dashboard` through `dashboardService.js` with optional `date` (`YYYY-MM-DD`) and `chartDays` (`1`–`30`) query parameters; render `asOfDate` as the reference date.
- [ ] Map `employeeSummary`, `productionSummary` (`manualTargetAchievement`, `settingInnerTargetAchievement`), `inventorySummary` (`incomingGoodsSummary`, `outgoingGoodsSummary`), and `productionChart` exactly as returned; do not recalculate official totals/targets in the browser.
- [ ] Handle `400 VALIDATION_ERROR` for invalid `date`/`chartDays` (including `data.errors`), loading with skeleton components, empty chart/no-data with `EmptyState`, and retryable network/server errors with `ErrorState`.

---

## Phase 3 — Employee & Attendance Management

### 3.1 Routes, Feature Structure & Shared Feature Utilities — Mockup: Available (03employee-attendance)
- [ ] Verify `/employees`, `/employees/:id`, and `/attendance` routes are registered under `AppLayout` before UI work; keep feature code under `src/pages/employee-attendance/`.
- [ ] Refactor existing slices into feature-prefixed files: `Employees.jsx` → `EmployeeListPage.jsx`, `Attendance.jsx` → `AttendancePage.jsx`; split dialogs/tables into prefixed local components (e.g. `EmployeeFormDialog.jsx`, `EmployeeDetailDialog.jsx`, `EmployeeDeactivateDialog.jsx`, `AttendanceTable.jsx`).
- [ ] Delete legacy `Employees.css` and `Attendance.css` imports; style with Tailwind v4 and shared primitives only.
- [ ] Create feature hooks/services usage for employee/attendance loading and filters; create `attendanceUtils.js` for display formatting, period labels, and form helpers only (period ranges remain API-driven).
- [ ] Remove local `initialEmployees` and lifted `attendance` state from the old layout; feature pages fetch from `employeeService.js` and `attendanceService.js`.
- [ ] Ensure employee/attendance pages and tables use shared `Skeleton`, `EmptyState`, and `ErrorState` for loading, empty, and error results (including history and summary sections).

### 3.2 Employee List — Refactor & Integrate — Mockup: Available (03employee-attendance/01employee)
- [ ] **Refactor:** Match `01employee-data.html` — heading, search/filter controls, add button, data table, pagination/empty/loading/error states — using shared `DataTable`, `Pagination`, `Badge`, `Button`, and `Input` primitives.
- [ ] **Refactor:** Display columns per PRD: Full Name, NIK, Position/Section, Division, Production Process, Employment Start Date, Status (Active/Inactive); support status filtering and deactivated employee visibility without deleting history.
- [ ] **Refactor — Feedback states:** Use shared table `Skeleton` rows while loading, `EmptyState` with concise Indonesian copy and optional reset/add action when no employees match, and `ErrorState` with the API envelope message + retry action on request failure.
- [ ] **Integrate:** Call `GET /api/v1/employees` with optional `page`, `limit`, `search`, `status`, `divisionId`, and `productionProcessId`; render `data.items` and `data.meta`; preserve query filters in the URL/state.
- [ ] **Integrate:** Load filter options from `GET /api/v1/master-data/divisions` and `GET /api/v1/master-data/production-processes` (optionally with `divisionId`); handle `400` query validation errors.

### 3.3 Employee Add / Detail / Edit / Deactivate — Refactor & Integrate — Mockup: Available (03employee-attendance/01employee)
- [ ] **Refactor:** Refactor/build dialogs/pages matching `02employee-add-dialog.html`, `03employee-detail-dialog.html`, `04employee-edit-dialog.html`, and `05employee-modal-non-active.html`; reuse `Dialog`, `FormField`, `Select`, `Input`, `Badge`, and confirmation patterns with no per-dialog CSS.
- [ ] **Refactor:** Detail view includes full profile, status badge, and tabs/sections for attendance history and production history (historical data remains accessible after deactivation).
- [ ] **Refactor — Feedback states:** Use shared `Skeleton` for detail/history loading, `EmptyState` when attendance or production history is empty, and `ErrorState` (API envelope message + retry) when detail/history loading fails.
- [ ] **Integrate Add:** Submit `POST /api/v1/employees` with `fullName`, optional `nik`/`positionSection`, `divisionId`, `productionProcessId`, `employmentStartDate`, and `status`; map `400` field errors inline and `409 DUPLICATE_DATA` (duplicate NIK) to the NIK field.
- [ ] **Integrate Detail & History:** Load `GET /api/v1/employees/:id`; load attendance history via `GET /api/v1/employees/:id/attendance` (`dateFrom`, `dateTo`, `period`, `page`, `limit`) and production history via `GET /api/v1/employees/:id/production-history` (`dateFrom`, `dateTo`, `page`, `limit`); render documented item fields, including group contribution and `dailyContext`.
- [ ] **Integrate Edit:** Submit full replace via `PUT /api/v1/employees/:id` with the same body shape; prefill existing values; preserve server-managed fields and handle `400`/`404`/`409` errors.
- [ ] **Integrate Deactivate:** Submit `PATCH /api/v1/employees/:id/deactivate` with optional `{ reason }`; handle `409 CONFLICT` for already-inactive employees; keep historical records readable. Do not add a delete endpoint/action.

### 3.4 Daily Attendance & Summaries — Refactor & Integrate — Mockup: Available (03employee-attendance/02attendance)
- [ ] **Refactor:** Match `01daily-attendance.html`, `02attendance-unsave.html`, and `03attendance-saved.html`: date selector, attendance table, status controls for `Hadir`, `Izin`, `Sakit`, `Alpa`, notes, summary totals, and clear unsaved/saved feedback.
- [ ] **Refactor:** Reuse `DataTable`, `Badge`, `Button`, and shared feedback primitives; track dirty state, warn/prevent accidental navigation while unsaved, and prevent duplicate saves while loading. Remove local attendance computation/state lifted from the layout.
- [ ] **Refactor — Feedback states:** Use shared `Skeleton` for the attendance table and summary cards while loading, `EmptyState` when no eligible employees/records exist for the date, and `ErrorState` with API envelope message + retry when sheet/summary loading fails.
- [ ] **Integrate Sheet Load:** Call `GET /api/v1/attendance/sheet?attendanceDate=YYYY-MM-DD`; render `items` (including eligible active employees and existing saved records, including inactive employees with history) and `summary` exactly as returned.
- [ ] **Integrate Sheet Save:** Submit `PUT /api/v1/attendance/sheet` with `{ attendanceDate, records: [{ employeeId, status, notes }] }` (at least one record); refresh the sheet from the response; map `400 VALIDATION_ERROR` and `409 CONFLICT` (inactive or not yet eligible) to clear inline/row feedback.
- [ ] **Integrate Period/Summary Views:** Use `GET /api/v1/attendance` with documented filters (`attendanceDate`, `dateFrom`, `dateTo`, `period`, `employeeId`, `status`, `page`, `limit`) and `GET /api/v1/attendance/summary` with `periodType=daily|period_11_25|period_26_10|monthly|annual` plus required `date`/`month`/`year` and optional `employeeId`/`divisionId`; display server summaries and keep inactive employees' historical attendance accessible.

---

## Phase 4 — Production Management

### 4.1 Routes, Feature Structure & Production Helpers — Mockup: Available (04production)
- [ ] Verify `/production/hourly`, `/production/hourly/new`, `/production/hourly/:id`, `/production/daily`, `/production/daily/new`, `/production/daily/:id`, `/production/targets`, and `/production/targets/:id` routes are registered under `AppLayout` before UI work.
- [ ] Refactor existing slices into feature-prefixed files: `HourlyProduction.jsx` → `HourlyProductionPage.jsx` (plus prefixed report/form/detail components), `DailyProduction.jsx` → `DailyProductionPage.jsx` (plus prefixed form/detail/finalize dialog components), and `MonthlyTarget.jsx` → `MonthlyTargetPage.jsx` (plus prefixed form/detail/history components).
- [ ] Delete legacy `HourlyProduction.css`, `DailyProduction.css`, and `MonthlyTarget.css` imports; use Tailwind v4 and shared primitives only.
- [ ] Create production constants/helpers from the documented enums (`DIVISIONS`, `PRODUCTION_PROCESSES`, `RECORDING_MODES`, `REPORT_STATUSES`, `HOUR_SLOTS`, `STOCK_CATEGORIES`) and `productionUtils.js` for formatting/validation; load dynamic lookups (divisions, processes, menus, LOTs, defect types, items) from `masterDataService.js`.
- [ ] Remove local initial production reports and lifted daily-report state from the old layout; use `productionService.js` and feature hooks. Display server-calculated totals, stock, and target values rather than reimplementing them in JSX.
- [ ] Ensure every production page, list/table, detail section, history view, and summary/target section uses shared `Skeleton`, `EmptyState`, and `ErrorState` for loading, empty, and error results.

### 4.2 Hourly Production Report — Refactor & Integrate — Mockup: Available (04production/01production-per-hour)
- [ ] **Refactor:** Match `01production-main-page.html`, `02add-production-report.html`, `03detail-production-report.html`, and `04edit-production-report.html`: list filters/table/totals/pagination, add form, detail view, edit view, delete confirmation, and loading/empty/error states using shared `DataTable`, `Pagination`, `Dialog`, `Badge`, `FormField`, and `Select`.
- [ ] **Refactor — Feedback states:** Use shared table/section `Skeleton` while loading, `EmptyState` when no hourly reports match, and `ErrorState` with the API envelope message + retry action on list/detail failures; do not use plain spinners as the primary loading state.
- [ ] **Integrate List:** Call `GET /api/v1/production/hourly-reports` with optional `dateFrom`, `dateTo`, `menuId`, `lotId`, `divisionId`, `productionProcessId`, `operatorId`, `page`, `limit`; render `items`/`meta` and documented report fields.
- [ ] **Integrate Create/Detail/Edit/Delete:** Use `POST /api/v1/production/hourly-reports`, `GET/PUT/DELETE /api/v1/production/hourly-reports/:id`; submit `productionDate`, `menuId`, optional `lotId`, `divisionId`, `productionProcessId`, `recordingMode`, `entries[]`, and `memberIds[]` for Group exactly as documented.
- [ ] **Integrate Operator Rule:** Load eligible operators from `GET /api/v1/attendance/sheet?attendanceDate=<productionDate>` and allow only `Hadir` employees; handle `409 CONFLICT` (inactive/not present) and `400` operator validation errors. Do not permanently restrict by process assignment.
- [ ] **Integrate Recording Mode & Hours:** Drive mode from the selected process's `recordingMode`: `Typing`/`QC` must be `Group` (one combined output per slot, all group members displayed, output not distributed), other processes must be `Individual`; allow only the 10 documented `HOUR_SLOTS` (no 12:00–13:00 slot). Surface `400 BUSINESS_RULE_VIOLATION` and duplicate-slot `409 CONFLICT` clearly.
- [ ] **Integrate Totals:** Render server `totals` (`perHour`, `perOperator`, `perProcess`, `perDivision`, `dailyGrandTotal`) and `groupMembers`; do not compute official totals locally.

### 4.3 Daily Production Report — Refactor & Integrate — Mockup: Available (04production/02production-per-day)
- [ ] **Refactor:** Match `01production-per-day-main-page.html`, `02add-production-report-per-day.html`, `03detail-production-report-per-day.html`, `04edit-production-report-per-day.html`, and `05modal-final-dialog.html`: list filters/table/status, multi-menu/multi-LOT form, detail/edit views, finalize confirmation modal, and loading/empty/error states using shared primitives.
- [ ] **Refactor:** Form sections for Manual and Setting Inner data fields, NG defect rows, material usage rows, and stock difference warning; no per-page CSS.
- [ ] **Refactor — Feedback states:** Use shared `Skeleton` for list/table/detail loading, `EmptyState` when no daily reports exist for the filters, and `ErrorState` with API envelope message + retry for list/detail failures.
- [ ] **Integrate List/Create/Detail/Edit/Delete:** Use `GET/POST /api/v1/production/daily-reports`, `GET/PUT/DELETE /api/v1/production/daily-reports/:id`; submit `productionDate`, `items[]` (`menuId`, optional `lotId`, `divisionId`, `initialStock`, `goodProductionOutput`, `ngQuantity`, `ngDetails[{ defectTypeId, quantity }]`, `physicalEndingStock`), and optional `materialUsages[]` (`itemId`, optional `menuId`/`lotId`, `quantity`, `unit`, optional `packagingType`, optional `quantityInBaseUnit`).
- [ ] **Integrate Master Data:** Load menus/LOTs, items, and defect types from `masterDataService.js`; enforce Bag LOT requirement and menu-LOT match in the form; ensure `ngQuantity` equals the sum of `ngDetails[].quantity` and each NG row has one registered defect type; use item `allowedUnits`/`pcsPerBal` and require `quantityInBaseUnit` for variable packaging (fixed conversions are computed by the API).
- [ ] **Integrate Server Calculations:** Display server-returned `outgoingGoods`, `theoreticalEndingStock`, `physicalEndingStock`, `stockDifference`, `hasStockDifferenceWarning`, `totals`, `outputStockCategory`, and `hasStockDifferenceWarning` at report level; allow save after reviewing a warning, but never override server values with local stock calculations.
- [ ] **Integrate Draft/Final Flow:** `POST` always creates `Draft`; finalize with `POST /api/v1/production/daily-reports/:id/finalize` and show the confirmation summary from server report data; handle `409 ALREADY_FINAL` and `409 INSUFFICIENT_STOCK`; editing a Final report uses `PUT` (server reverses and re-applies effects); deleting uses `DELETE` and handles `409 CONFLICT` when referenced by active repairs.
- [ ] **Integrate Stock Impact Preview:** Before editing/deleting a Final report, call `GET /api/v1/stock-impact?entityType=daily_report&entityId=<id>&action=edit|delete` and show `affectedBalances`/`affectedTargets` in the confirmation pattern; do not apply stock effects on the client.

### 4.4 Monthly Production Targets — Refactor & Integrate — Mockup: Available (04production/03monthly target)
- [ ] **Refactor:** Match `01monthly-target-main-page.html`, `02addAndEdit-monthly-target.html`, `03detail-monthly-target.html`, and `04history-monthly-target.html`: division-separated targets, original/current/previous outstanding/actual/remaining/percentage values, add/edit form, detail, and history using shared primitives.
- [ ] **Refactor:** Reuse `DataTable`, `Pagination`, `Badge`, `Dialog`, `FormField`, and `Select`; remove any local target calculation from JSX.
- [ ] **Refactor — Feedback states:** Use shared `Skeleton` for target cards/table/history loading, `EmptyState` when no targets/history exist, and `ErrorState` with API envelope message + retry for list/detail/history failures.
- [ ] **Integrate List/History:** Call `GET /api/v1/production/targets` with optional `month`, `divisionId`, `page`, `limit`; call `GET /api/v1/production/targets/history` with optional `divisionId`, `year`, `page`, `limit`; render server metrics and history.
- [ ] **Integrate Create/Detail/Edit:** Use `POST /api/v1/production/targets` with `month`, `divisionId`, `details[{ menuId, targetQuantity }]` (at least one, no duplicate menu), and optional `carryForwardPreviousOutstanding`; use `GET/PUT /api/v1/production/targets/:id` with the same body shape; handle `409 DUPLICATE_DATA` for existing `month + divisionId`.
- [ ] **Integrate Metrics:** Display server `originalMonthlyTarget`, `currentMonthlyTarget`, `previousOutstandingTarget`, `carryForwardPreviousOutstanding`, `totalObligation`, `actualAchievement`, `remainingTarget`, `achievementPercentage`, and `details` exactly as returned; actual achievement remains derived only from Final Daily Production Reports by the API.

---

## Phase 5 — Master Data (Mockup: Pending)

> **Pause:** Do not build full UI for these screens until mockups are added under `docs/`. Register routes/navigation stubs and prepare service mappings against `docs/integration/api-documentation-v1.md`; do not invent layouts.

### 5.1 Divisions & Production Processes (Read-Only Lookups) — Mockup: Pending
- [ ] Register/verify master-data routes and navigation stubs; pause UI until mockup available.
- [ ] Map `GET /api/v1/master-data/divisions` (response `data.items` without `meta`) and `GET /api/v1/master-data/production-processes` (optional `divisionId`; response `data.items` without `meta`) in `masterDataService.js` for reuse by employee, production, target, and report forms/filters.
- [ ] Use the documented `Division` fields (`id`, `name`, `code`, `isActive`, timestamps, `processes`) and `ProductionProcess` fields (`id`, `name`, `divisionId`, `recordingMode`, `isActive`) without adding local fields.

### 5.2 Items — Mockup: Pending
- [ ] Register/verify item master routes and navigation stubs; pause full UI until mockup available.
- [ ] Map `GET/POST /api/v1/master-data/items`, `GET/PUT/DELETE /api/v1/master-data/items/:id` with query `page`, `limit`, `search`, `isActive`; model fields `itemCode`, `name`, `unitType`, `allowedUnits`, `baseUnit`, `pcsPerBal`, `requiresLot`, `isActive`.
- [ ] Follow documented unit rules (`bag`, `inner`, `cover_inner`, `cover_outer`, `valve`, `glue`); manual item codes; handle `409 DUPLICATE_DATA` and delete `409 CONFLICT` by guiding the user to set `isActive: false` via update instead.

### 5.3 Menus, LOTs & Defect Types — Mockup: Pending
- [ ] Register/verify menu/LOT/defect-type routes and navigation stubs; pause UI until mockup available.
- [ ] Map `GET/POST /api/v1/master-data/menus`, `GET/PUT/DELETE /api/v1/master-data/menus/:id`; `GET /api/v1/master-data/menus/:id` returns `lots[]`; enforce one menu to many LOTs and menu deactivate-on-conflict behavior.
- [ ] Map `GET/POST /api/v1/master-data/lots` and `GET /api/v1/master-data/lots/:id` (no update/delete endpoints); fields `menuId`, `lotNumber`, global uniqueness, auto-create-on-first-entry behavior where supported by the API, and `409 DUPLICATE_DATA` for LOT conflicts.
- [ ] Map `GET/POST /api/v1/master-data/defect-types` and `PUT /api/v1/master-data/defect-types/:id` (no delete endpoint); fields `id`, `name`, `isActive`, timestamps; expose active defect types as lookup data for production NG forms.

### 5.4 Transporters, Drivers & Vehicles — Mockup: Pending
- [ ] Register/verify transport master routes and navigation stubs; pause UI until mockup available.
- [ ] Map `GET/POST /api/v1/master-data/transporters` + `PUT /api/v1/master-data/transporters/:id`, and `GET/POST /api/v1/master-data/drivers` + `PUT /api/v1/master-data/drivers/:id`; use `NamedMaster` fields and no delete endpoints.
- [ ] Map `GET/POST /api/v1/master-data/vehicles` + `PUT /api/v1/master-data/vehicles/:id`; fields `registrationNumber`, `vehicleType`, `transporterId`, `isActive`; response includes `transporterName`; handle `400` invalid transporter and `409 DUPLICATE_DATA`; no delete endpoint.
- [ ] Reuse transporter/driver/vehicle lookups in delivery-note forms once those mockups are available.

---

## Phase 6 — Inventory Management (Mockup: Pending)

> **Pause:** Do not build full UI for these screens until mockups are added under `docs/`. Register routes/navigation stubs and prepare service mappings first. Stock changes are server-side; do not implement a client stock ledger.

### 6.1 Routes, Read Models & Shared Stock Services — Mockup: Pending
- [ ] Register/verify inventory routes and navigation stubs; pause UI until mockup available.
- [ ] Map read-only inventory endpoints in `inventoryService.js`: `GET /api/v1/inventory/stock-balances`, `GET /api/v1/inventory/stock-balances/:id`, `GET /api/v1/inventory/stock-movements`, `GET /api/v1/inventory/material-usages`, and `GET /api/v1/inventory/goods-issues` with their documented filters/pagination.
- [ ] Use documented enums (`STOCK_CATEGORIES`, `MOVEMENT_TYPES`, `REFERENCE_TYPES`) and response fields exactly; render server balances/movements rather than mutating local stock.
- [ ] Map `GET /api/v1/stock-impact` with required `entityType` (`goods_receipt|daily_report|delivery_note_ams|stock_opname|repair`), `entityId`, and `action` (`edit|delete`) in `stockImpactService.js`; expose `affectedBalances`/`affectedTargets` for reusable confirmation patterns.
- [ ] Build reusable stock-impact preview/confirmation helpers from the API response; do not invent a local stock-impact formula.

### 6.2 Incoming Goods & Returns — Mockup: Pending
- [ ] Register/verify incoming-goods and returns route stubs; pause UI until mockup available.
- [ ] Map `GET/POST /api/v1/inventory/goods-receipts`, `GET/PUT/DELETE /api/v1/inventory/goods-receipts/:id`, and `GET /api/v1/inventory/returns`; model header fields `transactionType` (`Incoming|Retur dari HWI`), `hwiDeliveryNoteNumber` (required for `Incoming`, optional for return), `receivingDate`, optional `transporterName`, `vehicleRegistrationNumber`, `remarks`, and `items[]`.
- [ ] Model item fields per contract: `itemId`, optional `menuId`/`lotId`/`lotNumber`, `stockCategory`, `quantity`, `unit`, optional `packagingType`, optional `quantityInBaseUnit` (required for variable packaging), `remarks`; enforce Bag LOT and menu-LOT consistency in the form.
- [ ] Rely on the API for LOT auto-create, unit conversion, stock increase, `409 DUPLICATE_DATA`, `409 INSUFFICIENT_STOCK` on delete reversal, and soft-delete exclusion; no photo/scan upload fields and no client-side stock mutation.
- [ ] Implement the recorded PT HWI delivery note view/print data once mockup available, sharing display patterns with the Delivery Notes module; do not invent a separate HWI number generator.

### 6.3 Goods Issues (Read-Only) & Outbound Alignment — Mockup: Pending
- [ ] Register/verify outgoing-goods route stub; pause UI until mockup available.
- [ ] Map only `GET /api/v1/inventory/goods-issues`; there is no create/update endpoint. Source data is AMS delivery notes with status `Confirmed`; Draft and HWI notes must not appear.
- [ ] Keep outbound deduction aligned with `POST /api/v1/delivery-notes/ams/:id/confirm-shipment` as the single stock deduction path; do not add a manual outgoing-goods creation flow.
- [ ] Map returns as goods receipts with `transactionType: "Retur dari HWI"` via `POST /api/v1/inventory/goods-receipts` and list them via `GET /api/v1/inventory/returns`; stock increase is server-side.

### 6.4 Production-to-Inventory Visibility — Mockup: Pending
- [ ] Surface stock/movement/material-usage results from Final Daily Production Reports using `GET /api/v1/inventory/stock-balances`, `GET /api/v1/inventory/stock-movements` (filter by `referenceId`/`referenceType`), and `GET /api/v1/inventory/material-usages`; Draft reports must show no stock effect.
- [ ] Before editing/deleting Final reports or stock-affecting transactions, use `GET /api/v1/stock-impact` to show expected reversal/change; rely on API reversal/re-apply behavior and `409 INSUFFICIENT_STOCK`/`409 CONFLICT` errors.
- [ ] Do not implement client-side stock posting, material deduction, or Manual↔Setting Inner transfer tracking (out of MVP).

### 6.5 Repair & QC Flow — Mockup: Pending
- [ ] Register/verify repair route and navigation stub; pause UI until mockup available.
- [ ] Map `GET/POST /api/v1/inventory/repairs`, `GET /api/v1/inventory/repairs/:id`, `POST /api/v1/inventory/repairs/:id/approve`, and `POST /api/v1/inventory/repairs/:id/qc-result`; fields include `repairDate`, `itemId`, optional `menuId`/`lotId`, `quantity`, `unit`, optional `notes`, optional `dailyProductionDetailId`, and documented response fields.
- [ ] Follow status flow `Pending QC` → `In Repair` → `Passed|Failed`; `qc-result` body requires `result` and `targetStockCategory` (`WIP|FG`) only when `Passed`; handle `409 CONFLICT` and `409 INSUFFICIENT_STOCK`.
- [ ] Do not add repair edit/delete endpoints or auto-promote stock; stock transitions occur only through approve and qc-result responses.

### 6.6 Stock Opname — Mockup: Pending
- [ ] Register/verify stock-opname route and navigation stub; pause UI until mockup available.
- [ ] Map `GET/POST /api/v1/inventory/stock-opnames`, `GET/PUT /api/v1/inventory/stock-opnames/:id`, and `POST /api/v1/inventory/stock-opnames/:id/approve`; body includes `inspectionDate` and `items[]` (`itemId`, optional `menuId`/`lotId`, `stockCategory`, `physicalQuantity`, `unit`, optional `quantityInBaseUnit` for variable packaging).
- [ ] Render server snapshots `systemQuantity`, `physicalQuantity`, `stockDifference`, `appliedAdjustment`, and status `Draft|Approved`; handle `409 INSUFFICIENT_STOCK` on edit reversal and `409 ALREADY_FINAL` on double approve; no delete endpoint.

---

## Phase 7 — Delivery Note Management (Mockup: Pending)

> **Pause:** Do not build full UI for these screens until mockups are added under `docs/`. Register routes/navigation stubs and prepare service mappings first. Numbering and stock effects are server-side.

### 7.1 PT HWI Delivery Notes — Mockup: Pending
- [ ] Register/verify PT HWI delivery-note route stub; pause UI until mockup available.
- [ ] Map `GET/POST /api/v1/delivery-notes/hwi`, `GET/PUT /api/v1/delivery-notes/hwi/:id`; fields include `hwiDeliveryNoteNumber` (required, unique, max 100, no server generation), `deliveryDate`, optional `transporterName`, `vehicleRegistrationNumber`, `remarks`, and `items[]`.
- [ ] Support recorded item fields per contract (`itemId`, optional `menuId`/`lotId`/`lotNumber`, optional `stockCategory`, `quantity`, `unit`, optional `packagingType`/`quantityInBaseUnit`, `remarks`); rely on API LOT auto-create where supported and surface `409 DUPLICATE_DATA`.
- [ ] Remember HWI delivery notes have zero stock effect; stock enters only through goods receipts/returns. Do not add delete or stock-mutation actions.

### 7.2 PT AMS Delivery Notes — Mockup: Pending
- [ ] Register/verify PT AMS delivery-note route stub; pause UI until mockup available.
- [ ] Map `GET/POST /api/v1/delivery-notes/ams`, `GET/PUT /api/v1/delivery-notes/ams/:id`, and `GET /api/v1/delivery-notes/ams/next-number` (preview only, no sequence write); use `deliveryDate`, optional recipient/destination/transporter/vehicle/driver fields, and required `items[]` with `stockCategory`, item/menu/LOT, quantity, unit, and optional packaging fields.
- [ ] Do not generate AMS numbers in the client: the server generates `NNN/AMS/ROMAN_MONTH/YY` on create and `PUT` cannot change the number; handle `409 INSUFFICIENT_STOCK` and `409 ALREADY_CONFIRMED`.
- [ ] Integrate `POST /api/v1/delivery-notes/ams/:id/confirm-shipment` with optional `{ shipmentDate }`; show confirmation and stock-impact context, handle `409 ALREADY_CONFIRMED`/`409 INSUFFICIENT_STOCK`, and treat this as the only outbound stock deduction action.
- [ ] Integrate `GET /api/v1/delivery-notes/ams/:id/pdf` through the binary download helper for inline PDF viewing/download; reprint uses the same number and the API updates `printedAt`/`reprintCount`; parse JSON error envelopes on failure.
- [ ] Reuse driver/vehicle/transporter master data in forms; no delete endpoint for HWI/AMS delivery notes.

---

## Phase 8 — Reporting & Export (Mockup: Pending)

> **Pause:** Do not build full UI for these screens until mockups are added under `docs/`. Register `/reports` route/navigation stub and prepare report service mappings first. Reports and exports are generated by the API.

### 8.1 Report Data & Filters — Mockup: Pending
- [ ] Map `GET /api/v1/reports/:reportType` in `reportService.js` for all 11 documented types: `employee`, `attendance`, `hourly-production`, `daily-production`, `production-target`, `inventory`, `incoming-goods`, `outgoing-goods`, `stock-opname`, `delivery-note`, and `return`.
- [ ] Support documented shared filters (`datePreset`, `dateFrom`, `dateTo`, `menuId`, `lotId`, `divisionId`, `productionProcessId`, `stockCategory`, `itemId`, `employeeId`, `attendancePeriod`, `month`, `year`) and report-specific filters (`status`, `noteType`, `search`, `hwiDeliveryNoteNumber`, `deliveryNoteNumber`, `page`, `limit`).
- [ ] Render `columns` (`key`/`label`), `rows`, `summary`, `filters`, and `meta` from the response; respect default `this_month` when no date filter is sent, validate `custom` requires `dateFrom`/`dateTo`, and handle `400 VALIDATION_ERROR`/`404 NOT_FOUND`.
- [ ] Implement attendance report periods with `attendancePeriod` (`daily|period_11_25|period_26_10|monthly|annual`); keep period range logic API-driven.
- [ ] Build shared filter/table patterns once mockup available; reuse `DataTable`, `Pagination`, `Skeleton`, `EmptyState`, `ErrorState`, and `Badge`; do not duplicate per-report layouts without mockup guidance.

### 8.2 Exports — Mockup: Pending
- [ ] Integrate `GET /api/v1/reports/:reportType/export` with the same filters plus `format` (`xlsx` default; `pdf` allowed only for `delivery-note`); do not generate XLSX/PDF in the browser and do not add client export libraries.
- [ ] Use the API binary helper to handle `Content-Type`, `Content-Disposition` filenames, and JSON error envelopes; exports ignore `page`/`limit` and include all filtered results.
- [ ] Reuse the PT AMS delivery note PDF endpoint `GET /api/v1/delivery-notes/ams/:id/pdf` for official delivery-note PDFs with signature/layout fields; ensure exports respect active filters and finalized/valid data rules.

---

## Phase 9 — Cross-Cutting Data Integrity, Quality & Final Verification

### 9.1 API & Transaction Integrity — Mockup: Available (behavioral rules)
- [ ] Verify all reads/writes go through `src/services/` and `apiClient.js`; no direct `axios`/`fetch` in components, no local fixture/adaptor layer, and no invented endpoints/fields.
- [ ] Apply consistent envelope/error handling: Indonesian `message`, `data.code`, field-level `data.errors`, loading/disabled submit states, and global `401` session reset.
- [ ] Format WIB (UTC+7) timestamps/dates for display; keep API date formats (`YYYY-MM-DD`, `YYYY-MM`, ISO timestamp with `+07:00`) in requests.
- [ ] Use server-authoritative stock/target/production calculations and server soft-delete/audit behavior; do not implement client-side stock posting, deletion audit logs, or reversal logic.
- [ ] Show stock-impact previews (`GET /api/v1/stock-impact`) before edit/delete of stock-affecting transactions where documented; confirmations explain expected effects and handle `INSUFFICIENT_STOCK`/`CONFLICT`/`ALREADY_FINAL`/`ALREADY_CONFIRMED`.
- [ ] Confirm duplicate stock increases/deductions are impossible by relying on API idempotent flows (Draft→Final, report edits/deletes, delivery-note confirmation, returns, material usage) and disabling duplicate UI submissions.
- [ ] Confirm Super Admin-only access across routes/actions; no employee login accounts, register/refresh endpoints, or extra roles.

### 9.2 UI/UX Consistency & Accessibility Audit — Mockup: Available
- [ ] Audit all implemented pages against `docs/DESIGN.md` checklist: tokens (no unapproved raw hex/colors), Poppins hierarchy, spacing/radius/shadow, restrained borders/motion, consistent `lucide-react` icon usage.
- [ ] Verify every page, table, and dashboard section uses shared `Skeleton` components for loading, `EmptyState` for empty results, and `ErrorState` with the API envelope message + retry action for failures; confirm plain spinners are not used as the primary page/table/section loading state.
- [ ] Verify responsive behavior: 98% desktop / 95% mobile content width, sidebar fixed→rail→drawer, horizontally scrollable tables on mobile, dialogs/forms fit narrow screens, no page-level horizontal overflow.
- [ ] Verify interaction states across pages: hover/focus/active/disabled/loading/empty/error; visible keyboard focus; accessible labels for icon-only controls; status labels/icon not color-only; reduced-motion respected.
- [ ] Verify no CSS files exist except `src/index.css` and no legacy stylesheet imports remain.
- [ ] Ensure no unapproved MVP features (multi-role/RBAC, barcode/QR, fingerprint, GPS, OCR, multi-warehouse, payroll, accounting, PO/procurement, detailed process transfer tracking) are introduced.

### 9.3 Verification & Handoff
- [ ] Confirm routes work for all implemented (mockup-available) features and placeholder stubs are clearly marked for pending mockups.
- [ ] Confirm feature-prefixed naming, folder conventions, reuse-first policy, and `src/services/` API usage were followed in `src/`.
- [ ] Confirm every implemented endpoint/request/response matches `docs/integration/api-documentation-v1.md`; update this task list when the API contract changes rather than inventing local contracts.
- [ ] Confirm every implemented page/table/dashboard section has skeleton loading, empty state, and error state implemented with the shared `Skeleton`, `EmptyState`, and `ErrorState` components before handoff.
- [ ] Run project verification manually (`npm run lint` and `npm run build`) once implementation is ready; fix all issues before handoff. *(Planner does not run these commands now.)*
- [ ] Update this task list as mockups arrive: remove the `Mockup: Pending` pause note for the corresponding feature and proceed with its route-first UI tasks plus the mapped API integration.
