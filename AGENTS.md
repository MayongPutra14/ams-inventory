# AGENTS.md

## Project state

- Frontend-only, early scaffold: React 19 + Vite 8 + Tailwind CSS v4 (`src/App.jsx` is still a placeholder). The Node/Express/MySQL backend described in the PRD is not in this repo.
- Product is the PT AMS operational management system (employee/attendance, production, inventory, delivery notes). UI copy and specs are in Indonesian; match labels in the docs/prototypes.

## Commands

- `npm run dev` / `npm run build` / `npm run lint` / `npm run preview`.
- No test runner, typecheck, formatter, or CI config exists. Verify with `npm run lint && npm run build`.
- `npm run build` and `npm run dev` currently fail: `vite.config.js` imports `tailwindcss` as a Vite plugin, but Tailwind v4 requires `@tailwindcss/vite` (already in `devDependencies`). Fix the import to `@tailwindcss/vite` before working on app code.

## Styling conventions

- Tailwind v4 CSS-first setup: `src/index.css` uses `@import "tailwindcss"` and `@theme`; there is no `tailwind.config.js` or PostCSS config.
- Poppins is self-hosted via `@font-face` in `src/index.css` using `src/assets/fonts/`; don't switch to a CDN font.
- `docs/DESIGN.md` is the visual source of truth (brand indigo/coral tokens, slate neutrals, spacing, component and state rules). Read it before building UI. It references shadcn/ui, but shadcn is not installed yet.
- Installed-but-unused libraries intended for upcoming features: `react-router`, `react-hook-form` + `@hookform/resolvers` + `zod`, `axios`, `recharts`, `motion`, `lucide-react`.

## Reference docs

- `docs/prd-pt-ams.md`: business rules and scope (MVP is Super Admin only; see exclusions).
- `docs/DESIGN.md`: design system and styling rules.
- `docs/**/*.html`: self-contained HTML prototypes per module (login, dashboard, employee/attendance, production per hour/day, monthly target); use them for layout and behavior reference.
- `prompt/` contains local design briefs but is gitignored (not tracked); don't rely on it being present elsewhere or commit changes there.

## Architecture & Modularity Rules

- Follow the existing folder structure inside `src/`: `assets/`, `components/` (`ui/`, `form/`), `context/`, `data/`, `hooks/`, `layout/`, `pages/`, and `utils/`.
- Every feature or page worked on must live inside its own dedicated subfolder under `src/pages/` (e.g., `src/pages/dashboard/`, `src/pages/employee-attendance/`, `src/pages/production/`).
- Split files inside each feature subfolder by responsibility (page entry, local components, local helpers/hooks, local styles only when needed). Do not dump an entire feature into one large file.

## Reuse-First Policy (Check Before Create)

- Before creating any new file in `src/components/`, `src/hooks/`, `src/utils/`, `src/data/`, or `src/context/`, inspect the existing contents of that folder first.
- Always reuse or extend existing components, hooks, utilities, and layouts whenever they fit the need.
- Create a new shared file/component only if nothing suitable exists yet.

## File Naming Convention

- Every feature-specific file must include its feature name as a clear prefix or suffix (keep one consistent pattern within each feature).
  - Pages & Components (PascalCase): e.g., `DashboardPage.jsx`, `DashboardSummaryCard.jsx`, `AttendancePage.jsx`, `AttendanceTable.jsx`.
  - Hooks, Data & Utilities (camelCase): e.g., `useDashboard.js`, `dashboardMockData.js`, `attendanceUtils.js`.

## Scope, Mockups & Planning Artifacts

- `docs/DESIGN.md` and `docs/prd-pt-ams.md` define the **full** PT AMS MVP system from start to finish.
- `docs/` currently contains HTML prototypes for only 4 areas (`01login`, `02dashboard`, `03employee-attendance`, `04production`); additional feature subfolders will be added later as mockups become available.
- **Planning docs (`tasks.md` and `api-contract.md`):** Always generate and maintain these documents for the **entire** MVP scope based on `docs/prd-pt-ams.md` (and `tasks.md` for `api-contract.md`), regardless of which HTML mockups currently exist.
- **UI implementation:** Build production UI screens strictly according to available HTML mockups in `docs/`. Do not invent full UI layouts for features that do not yet have mockups unless explicitly asked to create a temporary placeholder/route. Pause implementation when reaching a feature whose mockup is not yet added to `docs/`.

## Strict Folder Architecture & Modular Rules (Frontend)

Use the following `src/` structure strictly. Global/shared code lives at `src/` level; feature-specific code lives inside `src/pages/<feature>/`.

- `src/assets/fonts/` — Use existing self-hosted Poppins fonts (do NOT use CDN fonts).
- `src/assets/images/` — Use existing PT AMS logo/images (do NOT duplicate or hotlink).
- `public/` — Use existing static public assets if needed.
- `src/components/ui/` — Reusable headless/presentational primitives (Button, Input, Select, Badge, Card, Dialog, DataTable/Table wrapper, Pagination, Skeleton, EmptyState, ErrorState, Toast).
- `src/components/form/` — Reusable form wrappers integrated with `react-hook-form` + `zod` (FormField, Label, ErrorMessage, etc.).
- `src/context/` — Global state/context (e.g., `AuthContext.jsx`).
- `src/services/` — API client (`apiClient.js`) and per-module API functions strictly matching `docs/integrations/api-documentation-v1.md` (do NOT create a `src/data/` folder or call `axios` directly inside UI components).
- `src/routes/` — Routing configuration and auth guards (e.g., `ProtectedRoute.jsx`).
- `src/hooks/` — Reusable global custom hooks.
- `src/layout/` — App shell (`AppLayout.jsx`: fixed/rail/drawer Sidebar + Header).
- `src/utils/` — Global pure helpers (e.g., WIB date formatting, cut-off 11–25 / 26–10 helpers, `cn.js`).
- `src/pages/<feature>/` — Feature-specific pages, dialogs, and local helpers only.

## Mandatory Refactoring & Coding Constraints

- **No CSS files except `src/index.css`:** Delete all per-page/per-component `.css` files and any legacy `styles/` folder during refactoring. Use **Tailwind CSS v4** utility classes and semantic design tokens derived from `docs/DESIGN.md` inside `src/index.css`.
- **Check Before Create (Reuse-First):** ALWAYS inspect `src/components/ui/`, `src/components/form/`, `src/hooks/`, `src/services/`, and `src/utils/` first. Reuse or extend existing reusable components (especially Forms and Tables) before creating new ones.
- **Feature-Prefixed Naming:** Every file inside a feature folder MUST include the feature name in PascalCase for components/pages (e.g., `LoginPage.jsx`, `LoginForm.jsx`, `EmployeeListPage.jsx`, `EmployeeFormDialog.jsx`) and camelCase for hooks/helpers (e.g., `useLogin.js`, `employeeUtils.js`).
- **API Source of Truth:** Backend is already deployed and documented at `docs/integrations/api-documentation-v1.md`. Follow its exact endpoints, Bearer auth, `camelCase` JSON keys, `{ status, message, data }` envelope, and Indonesian error handling.

## HTML Mockup Alignment Rules

- Whenever building or refactoring a UI screen, modal, or dialog with an available HTML mockup under `docs/`, inspect the exact corresponding `.html` file(s) FIRST as the visual blueprint (layout hierarchy, sections, table columns, form fields, modal structure, labels, and Indonesian copy).
- **Translate, do not copy-paste raw HTML/CSS:** Rebuild the layout using our existing React primitives (`src/components/ui/`, `src/components/form/`), layout wrappers (`AppLayout`, `PageContainer`, `PageHeading`, `SectionHeader`, `FilterBar`), and Tailwind CSS v4 semantic tokens in `src/index.css`.
- If a mockup uses an external CDN font/icon or inline CSS, replace it with local Poppins, `lucide-react`, and existing `@theme` tokens.
