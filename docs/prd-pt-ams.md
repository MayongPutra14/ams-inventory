# PRODUCT REQUIREMENTS DOCUMENT (PRD)
# PT AMS OPERATIONAL MANAGEMENT INFORMATION SYSTEM

**Project Title:**

ANALISIS DAN PERANCANGAN SISTEM INFORMASI MANAJEMEN OPERASIONAL BERBASIS WEB DENGAN FRAMEWORK REACT JS PADA PT AMS

**Document Version:** 1.0  
**Document Status:** Draft for Validation and Development Reference  
**Platform:** Web Application

---

# 1. INTRODUCTION

## 1.1 Background

PT Alfiya Satama Makmur Sejati (PT AMS) is a company involved in manufacturing operations and works with PT Hagihara West Java Industry (PT HWI).

Its daily operational activities involve several administrative processes, including employee management, attendance recording, production reporting, inventory management, and the creation and recording of delivery notes.

Most of these administrative activities are currently performed using physical documents and manual calculations. This approach can increase administrative workload, make historical data retrieval more difficult, and create a higher risk of recording and calculation errors.

To address these challenges, PT AMS requires a web-based Operational Management Information System to digitize administrative activities, automate calculations, manage inventory, and provide structured operational reports.

The system will be developed using React JS for the frontend, Node.js and Express.js for the backend, and MySQL as the database management system.

## 1.2 Project Objectives

The objectives of this project are:

1. To digitize employee data management and attendance recording.
2. To simplify hourly production recording and daily production reporting.
3. To automate inventory calculations based on incoming goods, outgoing goods, and production activities.
4. To manage inventory based on stock categories and LOT identification.
5. To digitize PT HWI delivery note recording and PT AMS delivery note generation.
6. To provide structured operational reports with filtering and export capabilities.
7. To reduce administrative workload and minimize manual calculation errors.

## 1.3 Target Users

The primary users of the system are PT AMS administrators responsible for managing operational administration.

For the MVP, the system will support only one user role:

**Super Admin**
- Has full access to all system features.
- Can create, view, update, and manage data.
- Can perform operational transactions.
- Can access and export reports.

The initial Super Admin account will be created directly through the database.

Employee records do not automatically represent login accounts. Individual employee accounts and additional user roles are excluded from the MVP and may be introduced in future development.

---

# 2. SYSTEM SCOPE

## 2.1 Main Modules

The system consists of three main modules:

1. Employee and Attendance Management.
2. Production Management.
3. Inventory Management.

Supporting features include:

- Dashboard.
- Delivery Note Management.
- Stock Opname.
- Master Data Management.
- Search and Filtering.
- Excel and PDF Export.

## 2.2 MVP Exclusions

The following features are excluded from the MVP:

- Multiple user roles and complex access control.
- Individual employee login accounts.
- Fingerprint integration.
- Barcode and QR Code integration.
- GPS and location integration.
- OCR or automatic delivery note recognition.
- Multi-warehouse management.
- Payroll and overtime calculations.
- Accounting system.
- Purchase Order and procurement management.
- Detailed inventory movement tracking between production processes.
- Android or iOS applications.

---

# 3. TECHNOLOGY STACK

## 3.1 Primary Technologies

| Component | Technology |
|---|---|
| Frontend | React JS |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Backend Runtime | Node.js |
| Backend Framework | Express.js |
| Database | MySQL |
| API Communication | REST API |

## 3.2 Supporting Libraries and Packages

Supporting libraries and packages have not yet been finalized.

They will be selected during implementation based on the requirements of:

- Frontend routing.
- State management.
- Form validation.
- API communication.
- Authentication.
- Database management.
- PDF generation.
- Excel export.
- Chart visualization.

The selection principle is to use stable, appropriate, and lightweight libraries without introducing unnecessary complexity.

---

# 4. EMPLOYEE AND ATTENDANCE MANAGEMENT

## 4.1 Employee Management

The system provides CRUD functionality for employee data.

### Employee Data Fields

| Field | Description |
|---|---|
| Full Name | Employee's full name |
| NIK | Employee identification number, if available |
| Position/Section | Employee's position or section |
| Division | Primary division assignment |
| Production Process | Main production process assignment or skill |
| Employment Start Date | Employee's first working date |
| Status | Active or Inactive |

Employees may be reassigned to different divisions or production processes. Therefore, an employee's primary assignment must not permanently restrict production reporting.

### Features

- Add employee.
- View employee list.
- Update employee information.
- Deactivate employee.
- View employee details.
- View attendance and production history.

Employees who leave the company should be deactivated rather than permanently deleted, preserving their historical records.

## 4.2 Attendance Management

Administrators record employee attendance daily.

### Attendance Statuses

| Status | Description |
|---|---|
| Hadir | Present |
| Izin | Permission/Authorized Leave |
| Sakit | Sick |
| Alpa | Absent Without Permission |

### Attendance Rules

1. The administrator selects the attendance date.
2. The system displays active employees.
3. The administrator assigns an attendance status to each employee.
4. The system saves the attendance records.
5. Attendance and absence totals are calculated automatically.

### Attendance Periods

PT AMS uses two attendance periods:

- Day 11 to Day 25.
- Day 26 to Day 10 of the following month.

The system will provide a single attendance page with period filters instead of separate pages for each period.

Attendance reports must support:

- Daily reports.
- Period 11–25.
- Period 26–10.
- Monthly reports.
- Annual reports.

### Additional Rules

- Newly hired employees are recorded starting from their first working date.
- Inactive employees are excluded from future attendance input by default.
- Historical attendance records of inactive employees remain accessible.

---

# 5. PRODUCTION MANAGEMENT

The Production Management module consists of three main features:

1. Hourly Production Report.
2. Daily Production Report.
3. Monthly Production Targets.

## 5.1 Production Divisions and Processes

PT AMS has two main production divisions.

### Manual Division

| No. | Production Process |
|---|---|
| 1 | Lipat |
| 2 | Lem Bottom |
| 3 | Typing |
| 4 | QC |

### Setting Inner Division

| No. | Production Process |
|---|---|
| 1 | Inner |
| 2 | Lem Tengah |
| 3 | Lem Atas |
| 4 | QC |

Packing is responsible for physical goods handling, receiving, unloading, loading, packaging, and shipping activities. Packing is not considered one of the two production divisions.

The production sequence is not always fixed. Certain menus may skip specific processes or follow different process sequences depending on operational requirements.

The system must not enforce one mandatory production sequence for every menu.

## 5.2 Hourly Production Report

### Purpose

To record actual production output for each working hour and monitor individual operator and team productivity.

### Production Schedule

| Time | Activity |
|---|---|
| 07.00–08.00 | Production |
| 08.00–09.00 | Production |
| 09.00–10.00 | Production |
| 10.00–11.00 | Production |
| 11.00–12.00 | Production |
| 12.00–13.00 | Break |
| 13.00–14.00 | Production |
| 14.00–15.00 | Production |
| 15.00–16.00 | Production |
| 16.00–17.00 | Production |
| 17.00–18.00 | Production |

PT AMS does not use a shift-based working schedule within the scope of this MVP.

### Report Data

- Production date.
- Menu.
- LOT, if applicable.
- Division.
- Production process.
- Operator or working group.
- Actual hourly output.
- Total production output.

### Operator Recording Rules

1. Administrators can only select operators who are recorded as present on the selected date.
2. The number of operators may change.
3. Employees may be assigned to different processes or divisions based on operational needs.
4. Most production processes record output individually.
5. Typing and QC record output as a group.

For Typing and QC:

- All group members who are present must still be displayed.
- The administrator enters one combined production value for each hour.
- The system does not distribute the group output among individual operators because individual output data is unavailable.

### Automatic Calculations

The system calculates:

- Total production per hour.
- Total production per operator.
- Total production per process.
- Total production per division.
- Daily grand total production.

There are no fixed hourly production targets. The purpose of this report is to monitor operator productivity and working performance.

## 5.3 Daily Production Report

### Purpose

To record daily production results, good products, NG quantities, and ending stock based on each menu and LOT.

### Report Structure

A daily production report contains:

- One production date.
- Multiple menus.
- Individual LOT identification for each menu.
- Manual and Setting Inner production records.

Multiple menus can be recorded within the same daily report.

### Manual Production Data

| Data | Description |
|---|---|
| Initial FG/WIP Stock | Initial stock quantity |
| Production Output | Quantity processed |
| NG | Defective product quantity |
| NG Type | Main defect classification |
| Ending FG/WIP Stock | Physical ending stock |

### Setting Inner Production Data

| Data | Description |
|---|---|
| Initial FG/WIP Stock | Initial stock quantity |
| Good Production Output | Quantity of acceptable products |
| NG | Defective product quantity |
| NG Type | Main defect classification |
| Ending FG/WIP Stock | Physical ending stock |

### NG Recording

NG represents products that do not meet quality standards.

Each NG item is recorded using one primary defect type, such as:

- Sobek.
- Lem Kurang.
- Printing.
- Kontaminasi.
- Hotmelt.
- Bottom.
- Valve.
- Tidak Ada Inner.
- Other defect types as required.

An individual defective item must not be counted under multiple primary defect types, ensuring that the total NG quantity matches the sum of its defect classifications.

### Stock Calculation

The system calculates theoretical ending stock using:

**Ending Stock = Initial Stock + Good Production Output - Outgoing Goods.**

The administrator must still enter the actual physical ending stock.

The system compares:

- Theoretical ending stock.
- Actual physical ending stock.
- Stock difference.

If a difference is detected, the system displays a warning. The report may still be saved after the administrator reviews the discrepancy.

### Report Status

Daily production reports have two statuses:

**Draft**
- Data is not yet considered final.
- Does not update official stock balances.
- Can be edited before finalization.

**Final**
- The report is considered official.
- Affects inventory balances and production target achievement.
- Can still be edited by the Super Admin.
- Any changes trigger recalculation of the affected stock and production targets.

## 5.4 Monthly Production Targets

### Purpose

To monitor monthly production achievement for each production division.

Monthly targets are defined as total quantities for each division rather than fixed targets for every menu.

Example:

| Division | Monthly Target |
|---|---:|
| Setting Inner | 120,000 pcs |
| Manual | 120,000 pcs |

A monthly target may consist of multiple menus.

Example of a Setting Inner target:

| Menu | Quantity |
|---|---:|
| Musimas Block Type | 20,000 pcs |
| Trypthophan | 50,000 pcs |
| Other Menus | 50,000 pcs |
| Total | 120,000 pcs |

### Features

- Create monthly production targets.
- Update monthly targets.
- View original targets.
- View actual production achievement.
- View remaining targets.
- View achievement percentage.
- View outstanding targets carried forward from previous periods.

### Calculation

**Remaining Target = Current Monthly Target + Previous Outstanding Target - Actual Achievement.**

Production targets and achievements must be maintained separately for Manual and Setting Inner.

### Rules

- Monthly targets may be adjusted during the current month.
- Previous monthly targets must remain available as historical records.
- Uncompleted targets may be carried forward to the next period.
- New monthly targets and carried-forward outstanding targets must be displayed separately.
- Actual achievement is calculated from finalized Daily Production Reports.

Example:

| Component | Quantity |
|---|---:|
| Original January Target | 100,000 |
| Outstanding Target from December | 10,000 |
| Total January Obligation | 110,000 |
| January Achievement | 90,000 |
| Remaining January Target | 20,000 |

---

# 6. INVENTORY MANAGEMENT

## 6.1 Purpose

To manage PT AMS inventory systematically, including incoming goods, outgoing goods, production stock, NG, Repair, and Stock Opname.

## 6.2 Stock Categories

The system supports five stock categories:

| Category | Description |
|---|---|
| Material | Raw materials |
| WIP | Work in Progress |
| FG | Finished Goods |
| NG | Products that do not meet quality standards |
| Repair | Defective products awaiting or undergoing repair |

### Stock Category Rules

- Incoming goods increase the selected stock category.
- Good production output may be classified as WIP or FG.
- Defective products are recorded under NG.
- Products approved for repair by QC are moved from NG to Repair.
- Successfully repaired products approved by QC are moved to WIP or FG.
- Failed repairs remain under NG.

Repair items must not automatically become WIP or FG before receiving QC approval.

## 6.3 Item Master Data

Initial item master data:

| Item | Unit/Packaging |
|---|---|
| Bag | Pallet and pcs |
| Inner | Bal and pcs |
| Cover Inner | Bal |
| Cover Outer | Bal |
| Valve | Quantity |
| Glue | KG |

### Unit Rules

**Bag**
- Recorded in pallets and pcs.
- The number of pcs per pallet varies.
- LOT is mandatory.

**Inner**
- Recorded in bal and pcs.
- One bal contains 25 pcs.
- The system can automatically calculate pcs based on the number of bal.

**Cover Inner and Cover Outer**
- Recorded in bal.
- The number of pcs per bal may vary.
- No fixed conversion is applied.
- Actual quantities must be adjusted to the corresponding menu requirements.

**Valve**
- Recorded using a numerical quantity.

**Glue**
- Recorded in KG.

Item codes are entered manually by the administrator when available. The system does not require automatic item code generation.

## 6.4 Menu and LOT Management

A Menu represents a product type.

A LOT is a unique identification number printed on the product and assigned by PT HWI.

Rules:

- One menu may have multiple LOTs.
- Each LOT belongs to only one menu.
- LOT records are automatically created when a new LOT is entered for the first time.
- Bag requires a LOT.
- Supporting materials such as Inner, Cover, Valve, and Glue do not have individual LOTs.
- Bag stock is distinguished by menu and LOT.

Supporting materials can be associated with a menu and LOT during production usage recording, even though the supporting materials do not have their own LOT identification.

## 6.5 Incoming Goods

Incoming goods are recorded based on their actual received condition.

The primary source is the PT HWI delivery note.

### Incoming Goods Data

**Transaction Information:**
- PT HWI delivery note number.
- Receiving date.
- Transporter/trucking company.
- Vehicle registration number.

**Item Details:**
- Item name.
- Item code, if available.
- Menu, if applicable.
- LOT, if applicable.
- Stock category.
- Quantity.
- Unit.
- Packaging type.
- Additional remarks, if necessary.

### Rules

- One transaction may contain multiple item types.
- One transaction may contain multiple stock categories.
- The administrator selects the stock category based on the received goods.
- Stock increases immediately after the transaction is saved.
- Physical delivery note documents remain stored by the administrator.
- The system does not require photo or scanned document uploads for PT HWI delivery notes.

## 6.6 Outgoing Goods

Outgoing goods are recorded through outgoing transactions.

Outgoing goods may include:

- Finished Goods.
- NG products that cannot be repaired.
- Unused materials.

The shipping reason is optional.

### Rules

- The administrator selects the outgoing item.
- The administrator selects the stock category.
- The administrator selects the LOT when applicable.
- The administrator enters the outgoing quantity.
- The system validates stock availability.
- The system rejects transactions that exceed available stock.
- Stock is reduced after shipment confirmation.

## 6.7 Production and Inventory Integration

Daily Production Reports are one of the sources of inventory changes.

Important rules:

1. Production results may affect WIP, FG, and NG stock.
2. Materials used during production must be deducted from Material stock based on actual recorded usage.
3. Material consumption must not be deducted repeatedly simply because one LOT passes through multiple processes or divisions.
4. Supporting materials without LOT are associated with the menu and LOT being processed during production usage recording.
5. Materials with fixed unit conversions are calculated automatically.
6. Materials with variable packaging quantities are recorded using their actual quantities.

Detailed stock transfer recording between Manual and Setting Inner is not included in the MVP.

## 6.8 Returns from PT HWI

A return occurs when goods previously shipped by PT AMS are returned by PT HWI following inspection or a decision made by PT HWI.

Example:

| Activity | Stock Quantity |
|---|---:|
| Initial Stock | 100,000 pcs |
| Shipped to HWI | -30,000 pcs |
| Remaining Stock | 70,000 pcs |
| Returned by HWI | +10,000 pcs |
| Stock After Return | 80,000 pcs |
| Shipped Again | -10,000 pcs |
| Final Stock | 70,000 pcs |

Returns are recorded as incoming goods transactions with the transaction type **Retur dari HWI**.

The system increases stock according to the received quantity and stock category.

## 6.9 Stock Opname

Stock Opname is used to compare physical inventory with system inventory.

### Stock Opname Data

- Inspection date.
- Item name.
- Item code, if available.
- Menu, if applicable.
- LOT, if applicable.
- Stock category.
- Physical quantity.
- System quantity.
- Stock difference.

Physical inspections are performed based on pallet and packaging labels rather than counting every individual piece.

### Calculation

**Stock Difference = Physical Quantity - System Quantity.**

If a difference is detected:

- The system displays the discrepancy.
- The administrator reviews the inspection results.
- The administrator may approve a stock adjustment.
- System stock is updated according to the confirmed physical quantity.

Stock Opname history must be retained for future reference.

Stock Opname can be performed whenever necessary.

Saved Stock Opname results may be edited. If an edit affects stock quantities, the system must recalculate the stock based on the latest confirmed results.

---

# 7. DELIVERY NOTE MANAGEMENT

## 7.1 PT HWI Delivery Note

The PT HWI delivery note is issued by PT HWI and received by PT AMS.

PT AMS only records the important information from the physical document.

### Recorded Information

- PT HWI delivery note number.
- Date.
- Transporter/trucking company.
- Vehicle registration number.
- Item name.
- Menu, if applicable.
- LOT, if applicable.
- Quantity and unit.
- Packaging type.
- Additional remarks.

One PT HWI delivery note may contain multiple item types.

The delivery note number must follow the original number printed on the physical HWI document. PT AMS does not generate HWI delivery note numbers.

## 7.2 PT AMS Delivery Note

PT AMS delivery notes are generated through the system.

### Document Information

- Delivery note number.
- Day and date.
- Recipient.
- Destination company.
- Destination location.
- Vehicle.
- Vehicle registration number.
- Item details.
- Quantity and unit.
- Driver name.
- Required signature fields.

Company information must follow the official PT AMS physical delivery note format.

### Numbering Format

Example:

001/AMS/XII/26

Rules:

- Numbering starts from 001 every month.
- Numbers increase sequentially according to issuance order.
- Numbering resets to 001 when a new month begins.
- Month is represented using Roman numerals.
- Year uses the last two digits.
- Issued numbers must not be reused.

### Creation and Shipment Rules

1. The administrator creates a delivery note.
2. The administrator selects goods from available stock.
3. The administrator selects LOT when applicable.
4. The system validates stock availability.
5. The administrator may edit the document before printing.
6. The document can be exported and printed as PDF.
7. If an error is discovered after printing, the administrator may correct the data and reprint the document using the same number.
8. When the vehicle actually departs, the administrator confirms the shipment.
9. Stock is reduced after shipment confirmation.

Document creation and shipment confirmation are separate activities.

### Driver and Vehicle Master Data

The system provides master data for:

- Driver names.
- Transporter/trucking companies, if needed.
- Vehicle registration numbers.

These records can be reused in subsequent transactions.

---

# 8. DASHBOARD

The Dashboard is the main page displayed after successful Super Admin authentication.

## 8.1 Dashboard Information

The Dashboard displays:

### Employee Summary
- Total active employees.
- Number of employees present today.

### Production Summary
- Total production today.
- Total NG today.
- Manual monthly target achievement.
- Setting Inner monthly target achievement.

### Inventory Summary
- Total FG stock.
- Total Material stock.
- Incoming goods summary.
- Outgoing goods summary.

### Production Chart

A daily production chart based on production date.

The chart does not need to display hourly production details.

---

# 9. REPORTING AND EXPORT

## 9.1 Report Types

The system provides:

1. Employee Report.
2. Attendance Report.
3. Hourly Production Report.
4. Daily Production Report.
5. Production Target Achievement Report.
6. Inventory Report.
7. Incoming Goods Report.
8. Outgoing Goods Report.
9. Stock Opname Report.
10. Delivery Note Report.
11. Return Report.

## 9.2 Report Filters

Date range options:

- Today.
- Last 7 days.
- Last 30 days.
- This month.
- Previous month.
- This year.
- Custom date range.

Additional filters:

- Menu.
- LOT.
- Division.
- Production process.
- Stock category.
- Item name.
- Employee name.

## 9.3 Export Formats

| Data Type | Export Format |
|---|---|
| Tabular data | Excel (.xlsx) |
| Attendance summary | Excel (.xlsx) |
| Production summary | Excel (.xlsx) |
| Inventory report | Excel (.xlsx) |
| Stock Opname | Excel (.xlsx) |
| PT AMS Delivery Note | PDF |
| Text-oriented documents | PDF |

---

# 10. GENERAL RULES AND DATA INTEGRITY

## 10.1 Timestamp Recording

Every transaction must store its creation timestamp.

The system uses Western Indonesian Time (WIB) as its operational timezone.

## 10.2 Transaction Editing

Saved transactions can be edited by the Super Admin.

If a transaction affects stock or production targets:

- The system recalculates the effect of the changes.
- The previous transaction effect is reversed.
- The updated transaction effect is applied.
- Duplicate stock increases or deductions must be prevented.

## 10.3 Transaction Deletion

Incorrect transactions may be permanently deleted from operational data.

Before deletion:

- The system displays a confirmation prompt.
- The system displays the expected impact on stock.

Example:

Initial stock: 5,000 pcs.

Incorrect incoming goods transaction: 1,500 pcs.

Stock after transaction: 6,500 pcs.

When the incorrect transaction is deleted, stock must return to 5,000 pcs.

Transaction deletion must not modify physical documents or manual company records.

As a technical recommendation, the system should retain a minimal deletion audit log for error investigation. Deleted transactions must no longer appear as active transactions in operational reports.

## 10.4 Stock Validation

- Stock must not be reduced below available quantities.
- Transactions must reference the correct item and stock category.
- LOT must correspond to the correct menu.
- Bag requires a LOT.
- Items without LOT must not be forced to have one.
- Stock changes must be processed consistently within database transactions.

## 10.5 Single Location

The MVP supports only one PT AMS operational location.

---

# 11. INITIAL DATA STRUCTURE CONCEPT

This section provides an initial overview of the main entities that will be used as the foundation for the ERD and MySQL database design. Final table structures and fields will be determined during database design.

| No. | Entity | Purpose |
|---|---|---|
| 1 | users | Super Admin account |
| 2 | employees | Employee records |
| 3 | divisions | Production divisions |
| 4 | production_processes | Production process records |
| 5 | employee_assignments | Employee assignment history |
| 6 | attendances | Attendance records |
| 7 | menus | Product menu master data |
| 8 | lots | LOT identification |
| 9 | production_hourly_reports | Hourly report header |
| 10 | production_hourly_details | Individual or group production details |
| 11 | production_daily_reports | Daily report header |
| 12 | production_daily_details | Production details by menu and LOT |
| 13 | defect_types | Defect type master data |
| 14 | production_targets | Monthly production targets |
| 15 | production_target_details | Target and achievement details by menu |
| 16 | items | Item master data |
| 17 | stock_balances | Current stock balances |
| 18 | stock_movements | Inventory movement history |
| 19 | material_usages | Material consumption during production |
| 20 | repair_records | Repair recording |
| 21 | goods_receipts | Incoming goods header |
| 22 | goods_receipt_details | Incoming goods details |
| 23 | goods_issues | Outgoing goods header |
| 24 | goods_issue_details | Outgoing goods details |
| 25 | stock_opnames | Stock Opname header |
| 26 | stock_opname_details | Stock Opname details |
| 27 | delivery_notes | Delivery note records |
| 28 | delivery_note_details | Delivery note item details |
| 29 | drivers | Driver master data |
| 30 | vehicles | Vehicle master data |
| 31 | audit_logs | Important activity logs |

This is an initial conceptual structure, not the final database table list. Some entities may be combined or separated after the ERD is designed.

---

# 12. FEATURE ACCEPTANCE CRITERIA

A feature is considered to meet the MVP requirements when it satisfies the following criteria.

## 12.1 Employee and Attendance
- Super Admin can manage employee records.
- Employees can be deactivated without losing historical records.
- Attendance can be recorded using four statuses.
- Attendance summaries are calculated automatically.
- Reports follow the company's attendance periods.

## 12.2 Production
- Administrators can record hourly production output.
- Operators are selected based on attendance.
- Typing and QC support group-based production recording.
- Daily reports can contain multiple menus.
- NG is recorded using one primary defect type.
- Monthly production targets can be updated.
- Target achievement and remaining quantities are calculated automatically.
- Final reports can be edited and recalculated.

## 12.3 Inventory
- Incoming goods increase stock.
- Outgoing goods decrease stock.
- The system prevents outgoing quantities from exceeding available stock.
- Stock is separated by category.
- LOT records are distinguished by menu.
- Stock Opname calculates discrepancies automatically.
- Stock adjustments can be performed after confirmation.

## 12.4 Delivery Notes
- PT HWI delivery notes can be recorded with multiple item types.
- PT AMS delivery notes can be created and printed.
- PT AMS delivery note numbering follows the company's format.
- Stock is not reduced before shipment confirmation.
- Delivery notes can be reprinted using the same number.

## 12.5 Reporting
- Data can be filtered by date and relevant criteria.
- Reports can be exported using the appropriate format.
- The Dashboard displays key operational information.

## 12.6 Data Integrity
- Editing transactions recalculates stock changes.
- Deleting transactions reverses their stock effects.
- Duplicate stock increases and deductions are prevented.
- Target adjustments do not erase previous period history.

---

# 13. FUTURE DEVELOPMENT FEATURES

The following features are excluded from the MVP but may be considered if PT AMS requires further system development:

- Employee role.
- Restricted Admin role.
- Division-based access control.
- Barcode or QR Code integration.
- Document scanning.
- Multi-warehouse management.
- Procurement and Purchase Order management.
- Accounting integration.
- Payroll and overtime management.
- Automated notifications.
- Advanced employee performance analytics.

---

# 14. DEVELOPMENT ROADMAP

To prevent excessive scope and allow structured implementation, development is recommended in the following stages.

| Stage | Development Tasks |
|---|---|
| 1 | PRD validation and database design |
| 2 | Backend, frontend, and authentication setup |
| 3 | Master data and employee module |
| 4 | Attendance module |
| 5 | Hourly production module |
| 6 | Daily production and monthly target module |
| 7 | Inventory and Stock Opname module |
| 8 | PT HWI and PT AMS delivery notes |
| 9 | Dashboard and reporting |
| 10 | Testing, bug fixing, and deployment |

The development stages may be adjusted according to team capacity and operational priorities.

---

# 15. CONCLUSION

The PT AMS Operational Management Information System is designed as a web-based application to support the digitalization of the company's administrative and operational activities.

The MVP focuses on three main modules: Employee and Attendance Management, Production Management, and Inventory Management.

The system prioritizes ease of use, automated calculations, data consistency, and alignment with PT AMS operational workflows.

Features that are not currently required are excluded from the MVP to ensure that development remains focused, manageable, and realistic.

This PRD serves as the initial development reference for database design, backend development, frontend implementation, and system testing.