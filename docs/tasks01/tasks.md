# Implementation Tasks — PT AMS Operational Management Information System (MVP)

## Scope & Working Rules

- Scope source: `docs/prd-pt-ams.md` (full MVP). Visual source: `docs/DESIGN.md`.
- **Mockup policy:** Only build production UI for features with an HTML mockup in `docs/`. For `Mockup: Pending` features, register routes/navigation stubs and data models as needed, but pause UI implementation until the mockup is added. Do not invent full layouts.
- **Routing-first:** For every feature, register its routes and route-level placeholders before building pages/components so completed work is previewable immediately.
- **Structure:** Keep each feature self-contained under `src/pages/<feature>/`; shared code goes in `src/components/ui/`, `src/components/form/`, `src/hooks/`, `src/data/`, `src/context/`, `src/utils/`, `src/layout/`. Check existing shared folders before creating new files.
- **Naming:** PascalCase for pages/components with feature prefix (e.g. `EmployeeListPage.jsx`), camelCase for hooks/data/utils (e.g. `useEmployeeData.js`, `attendanceUtils.js`).
- **Data layer:** This repository is frontend-only. Use typed mock data/adapters under `src/data/` so screens are previewable; backend/API integration will follow a separate `api-contract.md` (not part of this file).
- **Status tags:** `Mockup: Available` lists the reference folder(s); `Mockup: Pending` means no HTML mockup exists yet.

## Key MVP Business Rules (Must Be Preserved)

- **Super Admin only:** Single role with full CRUD/transaction/report access. Employee records are not login accounts. No multi-role/RBAC in MVP.
- **Draft vs Final:** Daily Production Reports in **Draft** do not affect official stock balances or target achievement; **Final** reports are official and affect both. Editing/deleting a Final report must reverse and reapply its stock/target effects (Super Admin only) without duplicate deductions or increases.
- **Single outbound deduction source:** PT AMS **delivery note shipment confirmation** is the single outbound stock deduction path for shipped goods. Do not deduct the same stock via a separate outgoing-goods transaction. Stock is never reduced before shipment confirmation.
- **Outgoing goods validation:** Stock must never go below available quantity; transactions exceeding available stock are rejected.
- **Typing/QC group output:** Typing (Manual division) and QC (Setting Inner division) record one combined output per hour for the group; individual operator outputs are not distributed. All present group members are still displayed.
- **Operators:** Hourly reports may only select operators marked present (`Hadir`) on the selected date; production process assignments do not permanently restrict employees.
- **Units/conversions:** Inner: **1 bal = 25 pcs** (auto-convert). Bag: pallets and pcs (pcs per pallet varies). Cover Inner/Cover Outer: bal, no fixed conversion. Valve: numeric quantity. Glue: KG.
- **LOT rules:** Bag requires a LOT; LOT belongs to exactly one menu; one menu may have many LOTs; LOTs auto-create on first entry. Inner, Cover, Valve, Glue have no individual LOT but can be associated with menu+LOT during production usage recording.
- **NG/Repair:** Each NG item uses exactly one primary defect type; total NG = sum of defect classifications. NG moves to Repair only after QC approval; successful repair moves to WIP/FG only after QC approval; failed repair stays NG.
- **Material usage:** Deduct materials from Material stock based on actual production usage exactly once per LOT/process path; never re-deduct for subsequent processes/divisions.
- **Monthly targets:** Maintained separately for Manual and Setting Inner divisions. Actual achievement comes only from Final Daily Production Reports. Remaining Target = Current Monthly Target + Previous Outstanding Target − Actual Achievement.
- **Other rules:** WIB (UTC+7) timestamps on transactions; single operational location; deactivate employees instead of deleting; no photo/scan upload for HWI delivery notes; PT AMS delivery note numbers reset to `001` each month (`001/AMS/XII/26` format, Roman month, 2-digit year) and issued numbers are never reused.

---

## Phase 0 — Foundation, Design System & App Shell

### 0.1 Fix Build/Tooling Configuration — Mockup: Available (02dashboard shell reference)
- [ ] Update `vite.config.js` to use `@tailwindcss/vite` (`import tailwindcss from "@tailwindcss/vite"`) instead of the PostCSS `tailwindcss` import; keep React plugin.
- [ ] Configure `@` path alias (and `jsconfig.json` if required by shadcn/ui) so shared imports and shadcn components resolve consistently.
- [ ] Initialize/verify shadcn/ui conventions (`components.json`, `src/components/ui/`, `cn()` helper in `src/utils/cn.js`) without introducing a conflicting component library.
- [ ] Verify Tailwind v4 CSS-first setup: no `tailwind.config.js`/PostCSS config required; utilities generated from `src/index.css`.
- [ ] Confirm unused dependencies remain available for planned features (react-router, react-hook-form, zod, axios, recharts, motion, lucide-react).

### 0.2 Self-Hosted Typography & Design Tokens — Mockup: Available (all mockups)
- [ ] Keep Poppins self-hosted from `src/assets/fonts/`; confirm regular 400, italic 400, 500, 700 `@font-face` definitions and `--font-sans` mapping remain in `src/index.css` (no CDN fonts).
- [ ] Define semantic CSS variables from `docs/DESIGN.md` §3.5: background, foreground, card, popover, primary (`#595BB7`), secondary, muted, accent, destructive, border, input, ring, radius (`0.375rem`), plus separate `--brand-coral` (`#F25664`), brand black, text tokens, and semantic success/warning/error/info.
- [ ] Expose tokens through Tailwind v4 `@theme` so classes like `bg-background`, `text-foreground`, `border-border`, `bg-primary`, `text-muted-foreground`, `bg-card`, and coral token are used instead of raw hex values.
- [ ] Configure base body typography, focus-visible styling, reduced-motion handling, and responsive content container rules (98% desktop / 95% mobile).

### 0.3 Shared UI Foundation — Mockup: Available (UI patterns from DESIGN.md)
- [ ] Build/verify shared primitives under `src/components/ui/`: button variants, icon button, input, textarea, select, checkbox/switch, label, badge/status badge, card, dialog/modal, dropdown/popover, table wrapper (zebra rows + horizontal scroll), pagination, tabs, skeleton/loading, empty state, error state, and toast/feedback.
- [ ] Build shared form wrappers under `src/components/form/`: field wrapper with label/required marker/help/error, validation message, and consistent focus/error/disabled states tied to react-hook-form + zod.
- [ ] Build shared page primitives under `src/layout/` or `src/components/`: page heading, section header, content container, filter bar, confirmation dialog pattern, and stock-impact confirmation dialog.
- [ ] Ensure all interactive components have hover/focus/active/disabled/loading states, accessible labels for icon-only controls, keyboard operability, and status not conveyed by color alone.

### 0.4 Responsive App Shell (Sidebar + Header) — Mockup: Available (02dashboard)
- [ ] Implement `src/layout/` shell with fixed desktop sidebar, collapsible icon rail for tablet, and drawer navigation for mobile, matching `docs/DESIGN.md` §7 and responsive rules.
- [ ] Sidebar: PT AMS logo (`src/assets/images/ams-logo.webp`), grouped navigation for Dashboard, Employees, Attendance, Production (Hourly, Daily, Monthly Targets), Inventory, Delivery Notes, Master Data, Reports; active-route styling in brand indigo.
- [ ] Header: mobile menu trigger, current page/section context, Super Admin profile/menu, logout action, responsive behavior with no horizontal overflow.
- [ ] Main content area: 98% desktop / 95% mobile width, consistent spacing/radius/shadow tokens, restrained motion.
- [ ] Implement app-level loading, error, and not-found states.

### 0.5 Routing-First Architecture & Feature Skeleton — Mockup: Available
- [ ] Define central route metadata in `src/App.jsx` (or route config) and register routes **before** UI work: `/login`, `/dashboard`, `/employees`, `/employees/:id`, `/attendance`, `/production/hourly`, `/production/daily`, `/production/hourly/new`, `/production/hourly/:id`, `/production/daily/new`, `/production/daily/:id`, `/production/targets`, `/production/targets/:id`, `/inventory/incoming`, `/inventory/outgoing`, `/inventory/returns`, `/inventory/items`, `/inventory/menus-lots`, `/inventory/repair`, `/inventory/stock-opname`, `/delivery-notes/hwi`, `/delivery-notes/ams`, `/master-data`, `/reports`.
- [ ] Protect app routes with an auth guard/layout route; route unauthenticated users to `/login`; redirect `/` to `/dashboard`.
- [ ] Add route-level placeholder pages for `Mockup: Pending` routes clearly marked as awaiting mockup (no invented full layouts).
- [ ] Create feature folders under `src/pages/` (`login/`, `dashboard/`, `employee-attendance/`, `production/`, `inventory/`, `delivery-notes/`, `master-data/`, `reports/`) and `src/context/` (`AuthContext`), `src/data/`, `src/hooks/`, `src/utils/`.
- [ ] Create reusable client-side data-service pattern (mock adapters with async-style methods) so mock data can later be swapped for API calls.

---

## Phase 1 — Authentication & Login

### 1.1 Login Route & UI — Mockup: Available (01login)
- [ ] Verify `/login` route is registered before page implementation; redirect authenticated users away from login.
- [ ] Implement `LoginPage` matching `docs/01login/pt_ams_login.html`: brand panel/logo, email/username + password fields, show/hide password, submit button, loading and error states, responsive mobile layout.
- [ ] Validate form with `react-hook-form` + `zod` + `@hookform/resolvers`; accessible labels and inline errors.
- [ ] Implement `AuthContext` with mock Super Admin credentials/session persistence, sign-in, sign-out, and auth guard integration.
- [ ] Ensure login failure feedback is clear and not conveyed by color alone; prevent duplicate submissions while loading.

### 1.2 Session & Access Behavior — Mockup: Available (01login)
- [ ] Redirect successful login to `/dashboard` (default post-login page).
- [ ] Persist session across refresh via `localStorage` or session storage convention; clear on logout.
- [ ] Confirm only Super Admin role exists; do not add employee login or role management.

---

## Phase 2 — Dashboard

### 2.1 Dashboard Route & Data — Mockup: Available (02dashboard)
- [ ] Verify `/dashboard` is registered/nested under the app shell; add dashboard nav item.
- [ ] Create `dashboardMockData.js` / data hook exposing employee summary, production summary, inventory summary, and daily production chart series.
- [ ] Keep derived metrics computed through utilities (testable formulas) rather than hard-coded in JSX.

### 2.2 Dashboard UI — Mockup: Available (02dashboard)
- [ ] Build `DashboardPage` matching `docs/02dashboard/pt_ams_dashboard.html` with responsive layout and shared cards/badges.
- [ ] Employee summary cards: total active employees, employees present today.
- [ ] Production summary cards: total production today, total NG today, Manual monthly target achievement, Setting Inner monthly target achievement (separate).
- [ ] Inventory summary cards: total FG stock, total Material stock, incoming goods summary, outgoing goods summary.
- [ ] Production chart using `recharts`: daily production by production date (no hourly breakdown), responsive container, accessible legend/tooltips, empty/loading states.
- [ ] Verify all dashboard values derive from expected data rules (e.g., finalized production/target data where applicable) and display states for no data.

---

## Phase 3 — Employee & Attendance Management

### 3.1 Routes & Feature Structure — Mockup: Available (03employee-attendance)
- [ ] Verify `/employees`, `/employees/:id`, and `/attendance` routes are registered under the shell before UI; create feature-local components under `src/pages/employee-attendance/`.
- [ ] Create `employeeMockData.js`, `attendanceMockData.js`, `attendanceUtils.js`, and feature hooks for filtering/summaries.

### 3.2 Employee List — Mockup: Available (03employee-attendance/01employee)
- [ ] Implement `EmployeeListPage` matching `01employee-data.html`: heading, search/filter controls, add button, data table, pagination/empty/loading states.
- [ ] Display columns per PRD: Full Name, NIK, Position/Section, Division, Production Process, Employment Start Date, Status (Active/Inactive).
- [ ] Support status filtering and deactivated employee visibility without deleting history.

### 3.3 Employee Add / Detail / Edit / Deactivate — Mockup: Available (03employee-attendance/01employee)
- [ ] Add Employee dialog/page matching `02employee-add-dialog.html`: all fields, validation (required full name/division/process/start date/status as appropriate), NIK optional, submit/loading/error behavior.
- [ ] Employee detail view matching `03employee-detail-dialog.html`: full profile, status badge, and tabs/sections for attendance history and production history (historical data remains accessible after deactivation).
- [ ] Edit Employee form matching `04employee-edit-dialog.html`: prefill, validation, reassignment of division/process permitted without restricting production reporting.
- [ ] Deactivate flow matching `05employee-modal-non-active.html`: confirmation dialog with context, sets status Inactive, excludes from future attendance lists, preserves historical records.

### 3.4 Daily Attendance — Mockup: Available (03employee-attendance/02attendance)
- [ ] Implement `AttendancePage` matching `01daily-attendance.html`: date selector, active-employee list only, status controls for `Hadir`, `Izin`, `Sakit`, `Alpa`, and summary totals.
- [ ] Ensure newly hired employees are included starting from their first working date; inactive employees excluded from new input.
- [ ] Implement unsaved-changes state matching `02attendance-unsave.html` and saved state matching `03attendance-saved.html` (clear feedback, save action, prevent accidental loss if leaving with unsaved changes).
- [ ] Auto-calculate present/absent totals and save attendance records per date.
- [ ] Add period filter support for company attendance periods: Day 11–25 and Day 26–10 of the following month, within the single attendance page.
- [ ] Implement period/daily/monthly/annual summary views or filters needed by PRD; keep inactive employees' historical attendance accessible.

---

## Phase 4 — Production Management

### 4.1 Routes & Feature Structure — Mockup: Available (04production)
- [ ] Verify `/production/hourly`, `/production/hourly/new`, `/production/hourly/:id`, `/production/daily`, `/production/daily/new`, `/production/daily/:id`, `/production/targets`, `/production/targets/:id` routes are registered before UI; create feature folders/components under `src/pages/production/`.
- [ ] Create production mock data, constants (divisions, processes, schedule hours, defect types), and calculation utilities (hourly totals, daily ending stock, target achievement/remaining) under `src/data/` and `src/utils/` with consistent naming.

### 4.2 Hourly Production Report — Mockup: Available (04production/01production-per-hour)
- [ ] Implement main list page matching `01production-main-page.html`: filters (date, division, process, menu, LOT, operator), table with totals, pagination, empty/loading/error states, add action.
- [ ] Implement add report page matching `02add-production-report.html`: production date, menu, LOT when applicable, division, production process, working group/operator, hourly entries.
- [ ] Enforce operator selection rule: only employees with `Hadir` attendance on selected date are selectable; employee count can vary; employees can be assigned across processes/divisions.
- [ ] Implement schedule hours 07.00–12.00 and 13.00–18.00 (12.00–13.00 break excluded); no shift schedule.
- [ ] Implement individual-process output entry, and Typing/QC group mode: display all present group members and capture one combined hourly output value per group without distributing per operator.
- [ ] Auto-calculate total per hour, per operator, per process, per division, and daily grand total; no hourly targets.
- [ ] Implement detail page matching `03detail-production-report.html` and edit page matching `04edit-production-report.html`, including save/edit/delete behavior per shared rules.

### 4.3 Daily Production Report — Mockup: Available (04production/02production-per-day)
- [ ] Implement main list page matching `01production-per-day-main-page.html`: filters (date, menu, LOT, division), status display Draft/Final, actions, states.
- [ ] Implement add page matching `02add-production-report-per-day.html`: one production date, multiple menus, individual LOT per menu, separate Manual and Setting Inner records.
- [ ] Implement Manual Production data fields: Initial FG/WIP Stock, Production Output, NG, NG Type, Ending FG/WIP Stock; support multiple menus/LOTs.
- [ ] Implement Setting Inner Production data fields: Initial FG/WIP Stock, Good Production Output, NG, NG Type, Ending FG/WIP Stock.
- [ ] Implement NG recording with exactly one primary defect type per NG item (seed Sobek, Lem Kurang, Printing, Kontaminasi, Hotmelt, Bottom, Valve, Tidak Ada Inner, and Other); ensure total NG equals sum of defect classifications.
- [ ] Implement stock calculation utility: `Ending Stock = Initial Stock + Good Production Output − Outgoing Goods`; require actual physical ending stock; show theoretical ending stock, actual ending stock, and difference with warning if mismatch (allow save after review).
- [ ] Implement Draft vs Final status behavior: Draft does not change official stock balances or target achievement and is editable; Final becomes official, affects stock and targets, remains editable by Super Admin with recalculation (reverse previous effect, apply new effect).
- [ ] Implement detail page matching `03detail-production-report-per-day.html` and edit page matching `04edit-production-report-per-day.html`; implement finalization confirmation matching `05modal-final-dialog.html` with expected impact summary.
- [ ] Ensure Final edits/deletions do not double-apply stock/output changes.

### 4.4 Monthly Production Targets — Mockup: Available (04production/03monthly target)
- [ ] Implement main target page matching `01monthly-target-main-page.html`: division-separated monthly targets (Manual, Setting Inner), original target, actual achievement, remaining target, achievement percentage, and carried-forward outstanding target.
- [ ] Implement add/edit target page matching `02addAndEdit-monthly-target.html`: target month/period, division, multiple menus with quantities, adjustments during current month.
- [ ] Implement detail page matching `03detail-monthly-target.html` and history page matching `04history-monthly-target.html`: preserve previous period targets as history; display new target and carried-forward outstanding as separate rows/values.
- [ ] Implement calculations: `Remaining Target = Current Monthly Target + Previous Outstanding Target − Actual Achievement`; Actual Achievement derived only from Final Daily Production Reports and kept separate per division.
- [ ] Implement carry-forward of uncompleted targets into next period while retaining historical records.

---

## Phase 5 — Master Data (Mockup: Pending)

> **Pause:** Do not build full UI for these screens until mockups are added under `docs/`. Routes/navigation stubs and seed/mock data may be prepared. Start this phase with route registration when mockups arrive.

### 5.1 Item Master Data — Mockup: Pending
- [ ] Register/verify item master routes and navigation stub; pause full UI until mockup available.
- [ ] Model items and units: Bag (pallet + pcs, variable pcs/pallet, LOT required), Inner (bal + pcs, 1 bal = 25 pcs auto-conversion), Cover Inner/Cover Outer (bal, no fixed conversion), Valve (numeric quantity), Glue (KG); manual item codes, no auto-code generation.
- [ ] Implement item master data UI once mockup is provided.

### 5.2 Menu, LOT & Defect Type Master Data — Mockup: Pending
- [ ] Register/verify menu/LOT master routes and navigation stub; pause full UI until mockup available.
- [ ] Model Menu one-to-many LOT; auto-create LOT record on first entry; enforce LOT unique to one menu; Bag requires LOT; supporting materials have no individual LOT.
- [ ] Model/maintain defect type master data (seed standard defect types) and expose reusable lookup data for production NG forms.
- [ ] Implement menu/LOT master data UI once mockup is provided.

### 5.3 Driver, Vehicle & Transporter Master Data — Mockup: Pending
- [ ] Register/verify master routes/navigation stub; pause UI until mockup available.
- [ ] Model reusable Driver names, Transporter/trucking companies (if needed), and Vehicle registration numbers for delivery notes and goods receipt/issue forms.
- [ ] Implement master data UI once mockup is provided.

---

## Phase 6 — Inventory Management (Mockup: Pending)

> **Pause:** Do not build full UI for these screens until mockups are added under `docs/`. Register routes/navigation stubs and prepare data models/calculations first.

### 6.1 Routes, Stock Data Model & Categories — Mockup: Pending
- [ ] Register/verify inventory routes and navigation stubs; pause UI until mockup available.
- [ ] Model five stock categories: Material, WIP, FG, NG, Repair; maintain current balances plus movement history with WIB timestamps and single location.
- [ ] Implement stock validation utilities: never deduct below available quantity, validate item/category/LOT-menu correspondence, require LOT for Bag, do not force LOT for non-LOT items, process stock changes atomically.
- [ ] Implement reusable stock-impact preview calculation for edits/deletions/confirmations.

### 6.2 Incoming Goods & PT HWI Delivery Note Recording — Mockup: Pending
- [ ] Register incoming-goods route stub; pause UI until mockup available.
- [ ] Model incoming transaction header/details: PT HWI delivery note number (original physical number, not generated), receiving date, transporter/trucking company, vehicle registration number; multi-item and multi-category lines with item, menu, LOT when applicable, stock category, quantity, unit, packaging type, remarks.
- [ ] On save, immediately increase stock for selected category/category lines; no photo/scan upload fields.
- [ ] Implement PT HWI delivery note record view/print data once mockup available (shared with Delivery Notes module).

### 6.3 Outgoing Goods & Returns — Mockup: Pending
- [ ] Register outgoing-goods and returns route stubs; pause UI until mockup available.
- [ ] Model outgoing goods for FG, irreparable NG, unused materials: item, stock category, LOT when applicable, quantity, optional shipping reason; reject quantities exceeding stock; reduce stock only after shipment confirmation.
- [ ] Align outbound deduction with delivery-note policy: PT AMS delivery note shipment confirmation is the single outbound stock deduction path; do not duplicate deductions through outgoing-goods records for the same movement.
- [ ] Model returns from PT HWI (`Retur dari HWI`) as incoming goods transactions with stock increase by received quantity/category; support example flow (ship −30,000, return +10,000, re-ship −10,000 => final stock reflects all movements).

### 6.4 Production-to-Inventory Integration — Mockup: Pending
- [ ] Define posting rules from Final Daily Production Reports: update WIP, FG, and NG balances; Draft reports have no stock effect.
- [ ] Deduct material usage from Material stock based on actual recorded consumption; auto-convert fixed units (Inner bal→pcs at 25) and record variable packaging quantities as actual; associate supporting materials with menu+LOT; prevent repeated deductions across processes/divisions.
- [ ] Ensure Final report edit/delete reverses prior stock/material effects and applies new effects once; do not include Manual↔Setting Inner transfer tracking (out of MVP).

### 6.5 Repair & QC Flow — Mockup: Pending
- [ ] Register/verify repair route and navigation stub; pause UI until mockup available.
- [ ] Model repair records with QC approval states: NG → Repair only after QC approval; successful repair → WIP or FG only after QC approval; failed repair remains NG; never auto-promote Repair to WIP/FG.
- [ ] Apply corresponding stock category movements only on QC-approved transitions.

### 6.6 Stock Opname — Mockup: Pending
- [ ] Register/verify stock-opname route and navigation stub; pause UI until mockup available.
- [ ] Model stock opname records: inspection date, item, item code (optional), menu (if applicable), LOT (if applicable), stock category, physical quantity, system quantity, difference.
- [ ] Implement `Stock Difference = Physical Quantity − System Quantity`; display discrepancy, allow review and approved adjustment updating system stock to confirmed physical quantity.
- [ ] Retain history; allow editing saved opname results and recalculating stock based on latest confirmed results.

---

## Phase 7 — Delivery Note Management (Mockup: Pending)

> **Pause:** Do not build full UI for these screens until mockups are added under `docs/`. Register routes/navigation stubs and prepare models/numbering utilities first.

### 7.1 PT HWI Delivery Notes — Mockup: Pending
- [ ] Register/verify PT HWI delivery-note route stub; pause UI until mockup available.
- [ ] Model recorded fields: PT HWI delivery note number (exact physical number, no system generation), date, transporter/trucking company, vehicle registration number, item name, menu if applicable, LOT if applicable, quantity/unit, packaging type, remarks; support multiple item types per note.
- [ ] Implement PT HWI delivery note UI/list/detail once mockup available; link to incoming goods receipt where appropriate.

### 7.2 PT AMS Delivery Notes — Mockup: Pending
- [ ] Register/verify PT AMS delivery-note route stub; pause UI until mockup available.
- [ ] Model document fields: delivery note number, day/date, recipient, destination company/location, vehicle, vehicle registration number, item details, quantity/unit, driver name, required signature fields; follow official PT AMS physical format.
- [ ] Implement numbering utility `NNN/AMS/ROMAN_MONTH/YY`: starts at `001` each month, sequential by issuance, resets monthly, Roman month, 2-digit year, never reuse issued numbers.
- [ ] Implement creation flow: create document → select goods from available stock → select LOT when applicable → validate stock availability → allow edit before printing → export/print PDF.
- [ ] Implement reprint correction rule: after printing, correction/reprint reuses the same delivery note number.
- [ ] Separate creation from shipment confirmation: only confirm shipment when vehicle departs; reduce stock only at shipment confirmation, exactly once, using delivery notes as the single outbound stock deduction source.
- [ ] Reuse driver/vehicle/transporter master data in forms.

---

## Phase 8 — Reporting & Export (Mockup: Pending)

> **Pause:** Do not build full UI for these screens until mockups are added under `docs/`. Register `/reports` route/navigation stub; add export dependencies only when implementing this phase.

### 8.1 Report Data & Filters — Mockup: Pending
- [ ] Define report data helpers for all 11 report types: Employee, Attendance, Hourly Production, Daily Production, Production Target Achievement, Inventory, Incoming Goods, Outgoing Goods, Stock Opname, Delivery Note, Return.
- [ ] Implement shared filter model and UI once mockup available: date presets (Today, Last 7 days, Last 30 days, This month, Previous month, This year, Custom range) plus Menu, LOT, Division, Production Process, Stock Category, Item Name, Employee Name where relevant.
- [ ] Implement attendance reports honoring periods (Daily, 11–25, 26–10 following month, Monthly, Annual).
- [ ] Implement report pages/views reusing shared table/filter patterns once mockups available.

### 8.2 Exports — Mockup: Pending
- [ ] Add Excel (`.xlsx`) export for tabular data, attendance summary, production summary, inventory report, and Stock Opname.
- [ ] Add PDF export for PT AMS Delivery Notes and text-oriented documents with official layout/signature fields.
- [ ] Ensure exports respect active filters, date ranges, and finalized/valid data rules; verify filenames and print-friendly styling.

---

## Phase 9 — Cross-Cutting Data Integrity, Quality & Final Verification

### 9.1 Transaction Integrity & Audit — Mockup: Available (behavioral rules)
- [ ] Apply WIB timestamp recording on all transaction creation/update events.
- [ ] Implement shared edit/delete behavior: editing stock/target-affecting transactions recalculates by reversing prior effect and applying updated effect without duplication; deletion shows confirmation with expected stock impact and reverses stock effect.
- [ ] Retain minimal deletion audit log for error investigation; deleted transactions excluded from active operational reports.
- [ ] Confirm duplicate stock increases/deductions are impossible across Draft→Final transitions, report edits/deletes, delivery-note confirmation, returns, and materials usage.
- [ ] Confirm Super Admin-only access across all routes/actions; no employee login accounts or extra roles.

### 9.2 UI/UX Consistency & Accessibility Audit — Mockup: Available
- [ ] Audit all implemented pages against `docs/DESIGN.md` checklist: tokens (no unapproved raw hex/colors), Poppins hierarchy, spacing/radius/shadow, restrained borders/motion, consistent lucide-react icon usage.
- [ ] Verify responsive behavior: 98% desktop / 95% mobile content width, sidebar fixed→rail→drawer, horizontally scrollable tables on mobile, dialogs/forms fit narrow screens, no page-level horizontal overflow.
- [ ] Verify interaction states across pages: hover/focus/active/disabled/loading/empty/error; visible keyboard focus; accessible labels for icon-only controls; status labels/icon not color-only; reduced-motion respected.
- [ ] Ensure no unapproved MVP features (multi-role/RBAC, barcode/QR, fingerprint, GPS, OCR, multi-warehouse, payroll, accounting, PO/procurement, detailed process transfer tracking) are introduced.

### 9.3 Verification & Handoff
- [ ] Confirm routes work for all implemented (mockup-available) features and placeholder stubs are clearly marked for pending mockups.
- [ ] Confirm naming/folder conventions and reuse-first policy were followed in `src/`.
- [ ] Run project verification manually (`npm run lint` and `npm run build`) once implementation is ready; fix all issues before handoff. *(Planner does not run these commands now.)*
- [ ] Update this task list as mockups arrive: remove `Mockup: Pending` pause note for the corresponding feature and proceed with its route-first UI tasks.
- [ ] Create `api-contract.md` in a separate task when backend integration begins (not generated as part of this plan).
