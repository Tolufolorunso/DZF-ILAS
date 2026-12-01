# Project Plan: DZF-ILAS (Dzuels Integrated Library & Administrative System)

> Ground-truth architecture, domain rules, and functional specifications for the Dzuels Educational Foundation (DZF) internal staff platform and Android API backend.

## 1. Problem - What problem are we solving?

Dzuels Educational Foundation manages dual institutional operations in Nigeria:
1. Physical academic library cataloging, patron barcode identity, and circulation tracking (2,300+ catalog items, 670+ patrons, active book circulation).
2. Community and digital academy operations: cohort attendance, student reading competitions, gamified book summary scoring, staff leadership publications (TRANSCOMM), and certificate generation.

The legacy application suffered from fragmented auth patterns, unindexed database collections, state desynchronization during circulation, and edge runtime failures. 

DZF-ILAS is a ground-up rewrite delivering:
- A calm, robust, high-performance web workspace for staff.
- A standardized, secure REST API designed for dual consumption by the web app and the upcoming Android mobile app.
- A refined, user-friendly operational workflow for Phase 5 with modern skeleton screen loading, public leadership knowledge sharing, strict RBAC, and gamified circulation incentives.

## 2. Users - Who is this for?

- **Librarians & Desk Staff:** Monograph cataloging (Dewey Decimal), circulation checkouts/returns/renewals, hold queues, book updates/deletions, and patron registration with webcam passport capture.
- **Mobile / Android Users (Staff & Proctors):** Floor attendants and proctors using Android devices for fast camera barcode scanning, attendance check-ins ("Attendant"), and roving circulation.
- **Cohort Leads & Instructors:** Run digital literacy sessions, record student attendance via barcode scanners, manage student rosters, and sync to Google Sheets.
- **Competition Judges & Evaluators:** Grade reading competitions with multi-criteria rubrics and monitor live scored leaderboards across 4 school categories.
- **Transcomm Authors & Public Readers:** Staff draft and publish DRNICER values articles; students, educators, and the public read leadership articles freely without login.
- **Super Administrators & ICT Officers:** Manage staff accounts, edit/delete patrons and catalog items, execute emergency circulation overrides, inspect audit ledgers, and trigger cloud backups.
- **Patrons (Beneficiaries):** Students (Primary to Senior Secondary), Teachers, Staff, and Community Guests.

## 3. Features & Phased Delivery

### Phase 1: Foundations (Completed)
- **Design System & Reusable UI Components:** Centralized Material UI theme (`src/theme/`), DZF brand tokens (Maroon `#6f1111`, Scholastic Navy `#17324d`, Academic Gold `#cca349`), buttons, inputs, typography, badges, stat cards, and data tables.
- **Domain Data Models & DB Infrastructure:** Complete TypeScript Mongoose models with validation, compound indexes, and connection pooling for all 15 production models.
- **Dual-Mode Staff Auth & RBAC API:** Session authentication supporting both HTTP-only cookies (`ils_token`) and `Authorization: Bearer <token>` headers.

### Phase 2: Core Library Operations (Completed)
- **Patron Lifecycle & 60x40mm Thermal Barcode Studio:** Registration with webcam photo capture & Cloudinary upload, 8-digit barcode sequence, and 60mm x 40mm thermal label printing studio.
- **Cataloging & Library Inventory:** Book acquisition, Dewey Decimal classification, physical copy barcodes, shelf location mapping, mobile search API.
- **Circulation Engine:** Barcode-driven loan checkout, checkin/return processing, renewals, hold reservations, overdue penalization, and transaction logs.

### Phase 3: Academy Operations & Gamified Engagement (Completed)
- **Book Summaries & Moderation:** Patron summary submission, staff moderation queue, feedback scoring (+2 to +10 points), and activity point crediting.
- **Barcode Attendance Scanner:** Scanner-friendly attendance logging for daily library visitors and digital academy classes with mobile Android scanner support.
- **Monthly Activity & Leaderboards:** Point aggregation engine, ranking tiers, celebratory podium views, public stats endpoint.
- **Cohort Academy & Google Sheets Sync:** Digital literacy rosters, batch attendance, automated Google Sheets cloud backups.
- **Reading Competitions & Live Scoring:** Category setups (SS1-3, JSS1-3, P1-6), mobile judge scoring endpoints, live broadcast leaderboards.

### Phase 4: Creative Studio, Publishing & Administration (Completed)
- **Certificate Studio:** Vector template rendering, dynamic student/score injection, PDF/PNG high-res export pipeline.
- **Transcomm Knowledge Hub:** Editorial article publishing platform covering DRNICER values, leadership insights, rich text editing, and mobile read API.
- **Admin Control Center:** Emergency circulation locks/overrides, staff requisition approvals, internal operational tasks, audit ledgers, and public statistics API (`/api/public/stats`).

### Phase 5: Operational Refinements, Routing & Enhanced Circulation Workflows (New)
- **Global Shell Modernization, Skeleton Loading, Public Transcomm & Brand Favicon:**
  - Full-width canvas for Header and Footer on `/`; main content constrained to centered `max-width: 1200px`.
  - Redesigned Operating Instructions button with high-contrast, prominent DZF styling.
  - Official foundation favicon in `<head>` and `/public`.
  - Public reader access to `/transcomm` and `/transcomm/[slug]` without authentication.
  - Global modern Skeleton Screen loader (`loading.tsx` and MUI Skeleton components) replacing blank transitions.
  - Sidebar navigation updated: rename "Barcode Scanner" to "Attendant".
- **Dashboard Route Reorganization & Backward-Compatible Redirects:**
  - Migrate all internal staff workspaces under `/dashboard/*` (`/dashboard/patrons`, `/dashboard/catalog`, `/dashboard/circulations`, `/dashboard/attendance`, `/dashboard/cohorts`, `/dashboard/competitions`, `/dashboard/certificates`, `/dashboard/admin`).
  - Automatic 307 redirects from legacy paths (`/patrons` -> `/dashboard/patrons`, etc.) preserving bookmarks.
  - Updated AppShell navigation highlighting and breadcrumbs.
- **Patron Lifecycle Enhancements, Dynamic Registration & Strict RBAC:**
  - Patron list displays passport photo thumbnails with fallback initials.
  - Conditional registration form driven by `patronType`:
    - Students require School details (School Name, Class/Grade) and Parent/Guardian information (Full Name, Phone, Relationship, Address).
    - Teachers/Staff/Guests display relevant department/organization fields and omit parent information.
  - Strict RBAC: Edit patron restricted to `admin`, `asst_admin`, and `ict`; Delete patron restricted to `admin` only (with loan check safeguards).
- **Circulation Gamification, Monthly Student Loan Caps & Competition Event Tagging:**
  - Checkout inputs: Patron Barcode, Item Barcode, Due Days, and optional Event Title (for reading competitions).
  - Monthly loan cap: Students can borrow a maximum of 4 books per calendar month.
  - Timely return gamification points awarded upon check-in:
    - On or before due date: +3 activity points.
    - 1 to 2 days after due date: +1 activity point.
    - 3+ days after due date: 0 points (overdue status).
  - Enhanced Holds queue, Overdues tracking, and Renewal actions.
- **Catalog Acquisition Studio & Monograph Lifecycle Management:**
  - Redesigned Book Acquisition studio (`/dashboard/catalog/acquire`) with Dewey Decimal selector, live barcode copy label preview, and batch copy generation.
  - Staff capabilities to edit and delete books, protected by active loan checks.

### Phase 6: Patron Workspace Refinements, School Directory & Xprinter XP-365B Thermal Studio (New)

- **Patron Registration Streamlining, School Directory, Deletion Safeguards & Interactive Table Sorting:**
  - **Cohort Field Removal:** Eliminate the *"Assign Academy cohort"* field completely from the patron registration workflow (`/dashboard/patrons/register`).
  - **Predefined School Directory:** Replace the open text input for School Name with a curated dropdown containing 22 Ijero Ekiti educational institutions + an `"others"` option:
    1. Doherty Memorial Grammar School
    2. Doherty Memorial N/P School
    3. Emmanuel Innovation Academy
    4. Emmanuel Innovation Academy N/P
    5. CAC High school
    6. St. David CAC N/P school
    7. Sure Foundation Model College
    8. Sure Foundation N/P School
    9. St. Gabriel's Catholic secondary school
    10. Jolad Model College
    11. Jolad Model N/P School
    12. Mercy Model N/P School
    13. Dayo Abe Model College
    14. Faith Royal College
    15. St. Peter Catholic School
    16. The Apostelic Pilot N/P School
    17. Pillar of Success School Secondary School
    18. Pillar of Success School N/P School
    19. Everlead Secondary School
    20. Everlead N/P School
    21. Prime Success Model School
    22. Christ Our Partner And Shepherd COPAS
    23. Others (triggers a dedicated text field for manual school name entry)
  - **Auto-Populate Address:** Selecting any predefined school automatically populates the school address/location field with its known street address in Ijero Ekiti.
  - **Accidental Deletion Protection (Typed Safeguard):**
    - Require staff to type `DELETE` into a confirmation input before single deletion of any patron or catalog monograph is enabled.
    - Admin bulk deletion capability for patrons via table row checkboxes, requiring the same typed confirmation (`DELETE`) and verifying that no selected patron has active borrowed books before deleting.
  - **Interactive Column Sorting in Patron Table:**
    - Default table ordering set to `barcode`.
    - Prominent up/down arrow indicators (▲ / ▼) in the table header allowing one-click sorting by:
      - Patron Name
      - Barcode ID
      - School / Level
      - Status
      - Gender

- **Xprinter XP-365B Thermal Barcode Studio & Date-Range Bulk Print Pipeline:**
  - **Xprinter XP-365B Thermal Label Format (Standard 60mm × 40mm / 6cm × 4cm):**
    - **Top:** `Dzuels Foundation` (bold, clean typography).
    - **Middle:** Code 128 barcode SVG with clean human-readable barcode numbers.
    - **Bottom:** `Name: <firstname>, <Surname>` (strictly formatted, omitting patron type and extra lines).
    - **Zero Browser Header/Footer:** Strict CSS `@page { size: 60mm 40mm; margin: 0; }` ensuring no browser URLs, page numbers, or dates appear on continuous thermal adhesive rolls.
  - **Date-Range Bulk Label Generation & Printing:**
    - Dedicated date range selector controls (`From Date` – `To Date`, e.g. `10/10/2026 - 12/20/2026`) in `/dashboard/patrons` filtering by registration date (`createdAt`).
    - Bulk preview displaying matching patron count and barcode cards.
    - One-click bulk printing dispatching continuous 60×40mm thermal roll print dialog with individual page breaks (`break-after: page; page-break-after: always;`).

### Phase 7: Operational Staff Governance, Calendar Intelligence & POS Thermal Print Engine (New)

- **Operational Staff Tasks Enrichment & Drag-and-Drop Kanban Board:**
  - **Task Assignment Role Permissions:**
    - `ima`: Can assign tasks to herself, `country_manager`, `admin`, and any other staff.
    - `country_manager`: Can assign tasks to `admin` and subordinate staff.
    - `admin`: Can assign tasks to himself and all subordinate staff (`asst_admin`, `ict`, `librarian`, `intern`, etc.).
  - **Dynamic Assignee Lookup:** Populate active usernames from the `User` collection. Support assigning to an individual or to a group by role.
  - **Task Attribution:** Cards display both Assignee and `Assigned By`.
  - **Interactive Kanban Board:** 3 columns (`todo`, `in_progress`, `completed`) with smooth HTML5 drag-and-drop card reordering, modal edit/delete controls, and persistence via API.
  - **Notification Bell Alerts:** Dispatches in-app notification to the assignee upon creation/update; triggers unread badge and dropdown list on the AppShell header notification bell.

- **Foundation Operational Calendar, PDF Ingestion & Multi-Stage Alert Pipeline:**
  - **Yearly Foundation Calendar:** 12-month visual matrix and agenda table supporting multi-year schedules (e.g. 2026, 2027).
  - **PDF Ingestion & Review:** Staff can upload the yearly calendar PDF; a server parsing helper extracts dates and event titles into an editable review table for one-click database ingestion, while preserving the PDF for download.
  - **Multi-Stage Advance Notifications:** Background horizon evaluator alerts staff at:
    - 30 days (1 month) prior
    - 14 days (2 weeks) prior
    - 7 days (1 week) prior
    Delivered via the AppShell notification bell and dashboard milestone cards.

- **Staff Self-Registration, Admin-Only Activation & Role Hierarchy Access Control:**
  - **Self-Registration Page (`/auth/register`):** Allows prospective staff to register with name, username, email, phone, password, and requested role. Accounts are created with `active: false` (Pending Approval). Inactive accounts cannot log in.
  - **Admin-Only Account Activation:** Strictly the `admin` role has the privilege to activate accounts or decline registrations in `/dashboard/admin/users`.
  - **Top-to-Bottom Role Hierarchy & Page Authorization:**
    - Hierarchy: `ima` -> `country_manager` -> `admin` -> `asst_admin` -> `ict` -> `librarian` -> `intern`.
    - AppShell navigation links and middleware route authorization strictly permit only accessible pages per role. `admin` oversees website and operational administration.

- **Isolated POS Thermal Label Printing Engine:**
  - Complete overhaul of the thermal printing execution in `ThermalPrintDialog.tsx`.
  - Replace fragile `@media print` ancestor-hiding CSS with an isolated hidden `<iframe>` print pipeline populated with pure 60mm × 40mm thermal HTML, Barcode SVGs, and zero-margin page styles.
  - Resolves print preview blank screens permanently on Xprinter XP-365B and standard thermal roll printers.

### Phase 8: Calendar CSV Engine, Workspace Route, Platform Rebranding & System Hardening (New)

- **Operational Calendar CSV Ingestion & Staff Workspace Route:**
  - **CSV Ingestion Engine:** Support uploading calendar milestones via CSV with standard columns: `Date`, `Event`, `Participants`, `Focal Person`, `Remarks`.
  - **Smart Multi-Date Extraction:** Intelligently extract single dates, date ranges (e.g. `Oct 12-14, 2026`), and multi-stage milestones grouped within single cells (e.g. `Feb 6 – Stage 1; Feb 9 – Stage 2; Feb 17 – Finale`) into distinct calendar milestones linked to the event. Handle empty event titles gracefully by defaulting to Remarks summary or "Foundation Milestone".
  - **Interactive Import Preview Table:** Allow staff to edit, add, or discard parsed CSV rows before committing to MongoDB.
  - **Event Schema Enrichment:** Extend `Event` model with `participants`, `focalPerson`, and `remarks` fields.
  - **Staff Operational Calendar Workspace Route (`/dashboard/calendar`):** New dedicated page positioned directly under Leaderboard in the AppShell navigation. Displays the 12-month calendar matrix and agenda stream in read-only mode for all staff roles (setup/upload tools remain exclusively in `/dashboard/admin`).

- **DZF-ILAS Platform Rebranding, SEO Privacy Rules, Staff Birthdays & Data Cleanup:**
  - **Platform Rebranding:** Update branding across the application to **DZF-ILAS** (*Dzuels Integrated Library & Administrative System*) in UI headers, footers, page titles, login screens, and metadata.
  - **Strict SEO & Search Indexing:** Configure `src/app/robots.ts` and metadata tags ensuring only `/transcomm` and `/transcomm/*` are indexable by search engines (`index, follow`). All other internal and administrative routes (`/`, `/dashboard/*`, `/auth/*`, `/api/*`) are strictly `noindex, nofollow`.
  - **Staff Birthdays:** Add `birthMonth` (1–12) and `birthDay` (1–31) dropdowns (month & day only, no birth year required) to the staff registration form (`/auth/register`), User schema, and Admin staff directory.
  - **Purge Hardcoded Data:** Remove static/mock fallback calendar fixtures, ensuring all views query live MongoDB collections with clean empty states.

### Phase 9: Staff Task Workspace, Navigation Reordering, Modal Scrolling & Delegation Intelligence (New)

- **Workspace Navigation Reordering & Notification Deep-Linking:**
  - **Sidebar Order (`WORKSPACE` Section):**
    1. Dashboard (`/dashboard`)
    2. Task Board (`/dashboard/tasks`)
    3. Library Catalog (`/dashboard/catalog`)
    4. Patron Directory (`/dashboard/patrons`)
    5. Attendant (`/dashboard/attendance`)
    6. Leaderboard & Stats (`/dashboard/leaderboard`)
    7. Operational Calendar (`/dashboard/calendar`)
    8. Asset Inventory (`/dashboard/inventory`) — moved below Operational Calendar.
  - **Contextual Notification Deep-Linking:**
    - AppShell notification bell clicks navigate directly to target operational workspaces (`/dashboard/tasks` for task assignments/updates, `/dashboard/calendar` for calendar milestones and reminders).
    - Eliminates dead-end redirects to the restricted `/dashboard/admin` path for non-administrative staff roles.

- **Dialog & Form Layout Scrolling Fix:**
  - Resolve viewport clipping and scrollbar lock in `PatronEditModal`, `BookEditModal`, and related edit dialogs.
  - Enforce a flex column container on `<form>` (`maxHeight: calc(100vh - 64px)`, `display: flex`, `flexDirection: column`) and configure `<DialogContent dividers>` with `overflowY: auto` and `flex: 1`.
  - Pin DialogTitle and DialogActions persistently while allowing smooth scrolling across all demographic, school, parent, and catalog fields.

- **Staff Task Board Workspace & Role-Scoped Visibility Engine:**
  - **Dedicated Workspace Route (`/dashboard/tasks`):**
    - Accessible to all authenticated staff roles directly under Dashboard in the AppShell navigation.
    - Renders the full interactive 3-column Kanban board (`To Do`, `In Progress`, `Completed`) with HTML5 drag-and-drop status transitions, task filtering, and creation modal.
  - **Staff Self-Assignment & Private Task Scope:**
    - Regular staff members (`librarian`, `ict`, `cohort_lead`, `intern`, `asst_admin`) can create tasks assigned strictly to themselves.
    - Personal self-assigned tasks are private: visible and manageable exclusively by the author.
  - **Leadership Delegation & "All Team Members" Broadcast:**
    - Leadership roles (`ima`, `country_manager`, `admin`) can delegate tasks to individuals, specific departments, or **"All Team Members"** (`group:all`), which broadcasts the task to every active staff member.
  - **Role-Scoped Privacy Enforcement in `listTasks`:**
    - Private 1-on-1 tasks (e.g. IMA -> Country Manager, IMA -> Admin, or Admin -> individual subordinate) are visible only to the assignee and the assigner.
    - Group and broadcast tasks (`group:all`, `group:librarian`, etc.) are visible to all members of that designated group.

### Phase 6: Circulation Confirmation Dialogs, Academic Promotion, Daily Action Undo & Task Progression Oversight (New)

- **Circulation Return & Renewal Confirmation Dialogs (`/dashboard/circulation`):**
  - **Return Confirmation Modal:**
    - Triggered whenever staff click the "Return" button on an active loan.
    - Displays full contextual details: Book Title, Accession/Barcode Number, Shelf Location, Patron Name, Patron Barcode, Class/Grade, and Loan Due Date.
    - Prominently displays an **On-Time** vs. **Overdue** indicator badge with overdue penalty context if applicable.
    - Requires explicit staff confirmation before executing check-in.
  - **Renewal Configuration Modal:**
    - Triggered whenever staff click the "Renew" button on an active loan.
    - Displays book and patron details, current due date, and previous renewal counts.
    - Provides an editable input and quick buttons for "Number of Days to Extend" to compute the new target due date.
    - Updates circulation status with newly computed due date and logs renewal transaction.
  - **5-Day Default Loan Period:**
    - Global default due date period updated from 2 days to **5 days** across `/api/circulation/issue` and client checkout form date pickers.

- **Patron Phone Rules & Annual Academic Promotion Engine:**
  - **Contact Information Validation:**
    - Patron's own phone number: **Optional** (both in new patron registration `/dashboard/patrons/register` and patron profile updates).
    - Parent/Guardian phone number: **Mandatory** (`required: true`) across patron registration and edit modal.
  - **Annual August 31st Promotion Engine:**
    - Automatically executed on the last day of August (August 31st, 23:59:59) to advance student academic classes.
    - Progression ladder:
      - Primary: `Pry 1` $\rightarrow$ `Pry 2` $\rightarrow$ `Pry 3` $\rightarrow$ `Pry 4` $\rightarrow$ `Pry 5` $\rightarrow$ `Pry 6` $\rightarrow$ `JSS 1`
      - Junior Secondary: `JSS 1` $\rightarrow$ `JSS 2` $\rightarrow$ `JSS 3` $\rightarrow$ `SS 1`
      - Senior Secondary: `SS 1` $\rightarrow$ `SS 2` $\rightarrow$ `SS 3` $\rightarrow$ `out-of-school`
    - Invariants: Non-student patron types (Teachers, Staff, Guests) and students already marked `out-of-school` remain completely untouched.
    - Includes manual dry-run preview and trigger in System Administration settings for testing and verification.

- **Staff Daily Live Action Stream & Midnight Reversible Undo Engine (`/dashboard/admin/daily-actions`):**
  - **Action Recording Engine:**
    - Captures operational actions performed by all staff throughout the day:
      - Daily attendance scans & check-ins
      - Circulation checkout & return transactions
      - Monograph acquisitions, updates, and deletions
      - Patron registrations, updates, and deletions
      - Cohort additions, roster changes, and session logs
      - Reading competition scoring and category setups
    - Stores reversible state snapshots (e.g. previous field values, deleted document payload, reversed circulation transaction flags).
  - **Admin Same-Day Undo Capability:**
    - Admin can inspect live daily operations and click **"Undo Action"** to reverse eligible operations performed during the day (Admin inclusive).
  - **Executive Privacy & Governance Boundary:**
    - Actions performed by **IMA** and **Country Manager** are strictly concealed: Admin **cannot** see or undo actions executed by IMA or Country Manager.
  - **Midnight Auto-Reset (12:00 AM Cutoff):**
    - At 12:00 AM midnight (00:00:00 local time), active daily undo privileges expire. Past-day entries transition permanently to read-only tamper-evident audit history with no further undo capability.
  - **Navigation Integration:**
    - Accessible directly at `/dashboard/admin/daily-actions`, linked under the **System Admin & Security** section in AppShell.

- **Real-Time Task Progression & Assigner Oversight (`/dashboard/tasks`):**
  - **Live Kanban Status Transitions:**
    - Assigned staff can move cards live between `To Do` $\rightarrow$ `In Progress` $\rightarrow$ `Completed`.
  - **Assigner Live Progress Visibility:**
    - Staff who assign a task (and leadership delegators) see real-time status progression, current column position, and update timestamps across the board.

### Phase 12: Task Lifecycle Archiving, Privacy Scoping & In-App Escalation Reminders
- **Task Archiving Lifecycle & 30-Day Auto-Purge:**
  - Status progression: `To Do` $\rightarrow$ `In Progress` $\rightarrow$ `Completed` $\rightarrow$ `Archived`.
  - Completed cards feature an "Archive Task" action button and quick-action menu item.
  - Dedicated "Archived Tasks" toggle/modal allows viewing and restoring archived tasks before expiration.
  - Automated 30-day deletion: `archivedAt: Date` timestamp with MongoDB TTL index (`expireAfterSeconds: 2592000`) and server-side fallback query purge, permanently removing tasks 30 days after archiving with zero manual maintenance.
- **Task Privacy & Role Scoping (`isPrivate`):**
  - Form field toggle during task creation and editing allowing staff to designate a task as `private` or `public`.
  - Strict confidentiality: Tasks marked private are completely concealed from other staff members, visible strictly to the assigned staff member (`assignedTo`) and the assigner (`assignedBy`). Public tasks follow standard role-scoped visibility.
- **In-App Smart Polling Notification Reminders:**
  - Server-side reminder evaluator invoked during in-app notification bell polling (`/api/admin/notifications`) and task workspace visits (`/dashboard/tasks`).
  - **Hourly Unstarted Alert:** Sends an in-app system notification every 1 hour to the assignee for tasks that remain in `To Do`.
  - **48-Hour In-Progress Stalled Alert:** Sends an in-app system notification to the assignee if a task remains in `In Progress` for more than 2 days (48 hours) without completion.
  - Tracking timestamps on `Task`: `inProgressAt`, `lastTodoRemindedAt`, `lastInProgressRemindedAt`.

### Phase 13: Task Collaboration, Operational Notes & Discussion Threading
- **Chronological Discussion Stream:**
  - Tasks support interactive discussion feeds allowing assigners, assignees, and authorized staff to exchange operational notes, progress clarifications, and updates.
  - Notes display author identity (`name`, `username`, `role`), formatted timestamp, and message body.
  - Dedicated Task Notes drawer/modal accessible via a note badge on Kanban cards or the edit interface.
- **Automated In-App Message Notifications:**
  - Posting a note generates a `'task_reminder'` in-app notification to the counterparty (assignee if posted by assigner; assigner if posted by assignee).
- **Privacy Enforcement:**
  - Private task notes are strictly concealed from non-assignee staff members, maintaining end-to-end task confidentiality.
- **Author Control & Admin Moderation:**
  - Staff can delete their own notes; administrators have authority to delete any comment.

### Phase 14: Real-Time Instant Streaming, Live Discussion Chat & Web Push Notifications (New)
- **Server-Sent Events (SSE) Live Pipeline:**
  - Dedicated `/api/stream` SSE broadcast endpoint streaming task mutations, lane progressions, and discussion notes in real time (<100ms) across connected staff sessions.
  - Replaces polling lag on `/dashboard/tasks` with instant live chat and synchronized Kanban drag-and-drop.
- **In-App Toast Alerts & Auditory Feedback:**
  - Floating on-screen toast popup alerts (`Snackbar` with action links) that trigger immediately when a user is assigned a task or mentioned in a note.
  - Subtle, clean Web Audio tone chime on incoming notifications.
- **HTML5 Desktop Web Push Notifications:**
  - Browser Push API integration (`Notification.requestPermission()`) enabling background and minimized-tab desktop notifications for urgent tasks, direct messages, and system alerts.

### Phase 15: Dynamic Shell Metrics, Literacy Class Fast-Track Attendance & Annual Foundation Event Presets (New)
- **Live Database-Driven Navigation Badges:**
  - Replace static `1.3k` catalog and `583` patron directory badges in `AppShell` with dynamic database counts computed from MongoDB.
- **Literacy Class Fast-Track Attendance Studio:**
  - Dedicated one-click "Literacy Class" check-in mode on `/dashboard/attendance` featuring auto-focus continuous scanning, grade-band defaults (Early Elementary vs. Upper Elementary), and session point auto-allocation.
- **Annual Foundation Event Presets:**
  - System-wide registration of the 12 recurring annual foundation events:
    1. January: *World Education Day*
    2. February: *Spelling Bee - Elementary*
    3. March: *Spelling Bee - High School*
    4. April: *World Reading Book Day (Reading Competition)*
    5. May: *UN Day of Boy Child*
    6. June: *Career Week*, *Ijero Tech Day*, *UN Day Against Drug Abuse & Trafficking*
    7. August–September: *World Literacy Day (Essay Competition)*
    8. September: *World Day of Charity*
    9. October: *World Teacher Day*, *International Day of the Girl Child*
    10. December: *UN Human Rights Day (Focus on Children's Rights)*
  - Surface these 12 presets as one-click templates across the Operational Calendar, Reading Competition session creator, and Attendance logger.

### Phase 16: TransComm Editorial Studio Modernization & Rich Article Composer (New)
- **Enriched Editorial Formatting Toolbar:**
  - Add dedicated formatting tools in `/dashboard/transcomm/new`: H1 (Primary Heading), P (Standard Paragraph), Underline (`<u>`), Text Highlight, and Link formatting.
- **Smart List Auto-Continuation:**
  - In bullet lists (`- `) and numbered lists (`1. `, `2. `), pressing `Enter` automatically creates and indents the next item on a new line; pressing `Enter` on an empty list bullet automatically exits list mode.
- **User-Friendly Split-Pane & Live Preview:**
  - Synchronized scrolling split-pane with live markdown rendering, full-screen distraction-free editing, and character/word goal meters.

### Phase 17: Administrator Self-Service Governance, Data Backup & Broadcast Center (New)
- **Foundation Reference Data & Preset Manager:**
  - Admin UI to view and update registered School Names, Annual Event Presets, and Cohort Class Tracks without touching database scripts or code.
- **One-Click JSON/CSV Data Backup & Export Center:**
  - Secure full or collection-level data export (Catalog Monograph Records, Patron Profiles, Attendance Logs, Circulations, and Tasks) for offline archiving and reporting.
- **System-Wide Broadcast Alerts & Banner Dispatcher:**
  - Administrative broadcast console enabling leadership to dispatch urgent announcements or marquee banners to all logged-in staff screens.
- **Data Integrity & Recalculation Toolkit:**
  - Administrative tools to recalculate student leaderboard points, audit circulation locks, and clean orphaned test data.

### Phase 18: Task Governance Hardening, Vercel Production Readiness & High-Stability Optimization (New)
- **Strict Task Creator Governance & Scoped Assignee Workflows:**
  - **Creator-Only Archive & Deletion (Zero Exceptions):** Only the specific staff member who created and assigned the task (`assignedBy.username`) can archive it or permanently delete it. Even Super Administrators cannot delete or archive tasks created by other staff members.
  - **Assignee Scoped Transitions:** Assignees are strictly permitted to move tasks across active operational lanes: `To Do` ↔ `In Progress` ↔ `Completed`. Assignees cannot archive, restore, or delete tasks.
  - **Full-Stack Enforcement:** The Kanban card controls, move menus, and edit dialog hide and disable archive and delete controls for non-creators. API endpoints (`PATCH /api/admin/tasks/[id]` and `DELETE /api/admin/tasks/[id]`) return `403 Forbidden` if a non-creator attempts to archive or delete.
  - **Automated 30-Day Purge Lifecycle:** Tasks in the archive for 30 days are automatically and permanently purged from the system via the MongoDB TTL index on `archivedAt`.
- **Vercel Production Deployment Readiness & System Resilience:**
  - **Deployment Configuration (`vercel.json`):** Configure production HTTP security headers (`X-Content-Type-Options`, `Referrer-Policy`, `Strict-Transport-Security`, `X-Frame-Options`), asset caching directives, and serverless runtime parameters.
  - **Database Connection Resilience:** Ensure the singleton Mongoose connection pool (`connectDB`) in serverless environments handles cold starts, reconnects, socket timeouts, and query limits without leaking connections on MongoDB Atlas.
  - **Index Verification & Query Performance:** Audit and verify compound indexes across core collections (`Task`, `Patron`, `Cataloging`, `Library`, `Attendance`) and ensure high-frequency queries execute efficiently without database lag.
  - **Build & Runtime Hardening:** Validate that `next build` passes cleanly with zero type errors, lint warnings, or hydration mismatches; introduce graceful client error boundary fallbacks across workspace modules to prevent blank-screen crashes in production.

### Phase 19: Circulation Analytics Studio, Multi-Period Borrowing Trends & Book Statistics Engine (New)

- **Borrowing Statistics Workspace Tab (`/dashboard/circulations`):**
  - Add a dedicated 5th tab ("Borrowing Statistics") to `/dashboard/circulations` alongside *Desk Terminal*, *Active Loans*, *Circulation History & Logs*, and *Holds Queue*.
  - **Unconstrained Flexible Time-Horizon Selector:**
    - Unit selector: **Weeks** or **Months** (with custom date range fallback).
    - Arbitrary duration count selector / input: 1, 2, 3, 4, 5, 6, 7, 8, 9, 12, etc., without rigid limits.
    - Quick-access presets (e.g. 1 Week, 2 Weeks, 1 Month, 3 Months, 6 Months, All-Time) paired with numeric and unit controls for custom timeframes.
  - **Comprehensive Borrowing Statistics & Intelligence:**
    - **KPI Summary Cards:** Total Loans Issued, Total Returns Processed, Timely Return Rate (% on-time), Active Overdue Rate, and Average Loan Duration.
    - **Borrowing Volume Trends:** Adaptive chronological trend stream (bucketed daily, weekly, or monthly according to the selected duration).
    - **Top Borrowed Books (Leaderboard):** Most popular monographs with Title, Author, Dewey Decimal classification, borrow count within selected window, and current available shelf copies.
    - **Patron Demographic Distribution:** Borrowing volume segmented by patron type (Students, Teachers, Staff, Guests) and student grade levels (Primary 1–6, JSS 1–3, SS 1–3).
    - **Dewey Decimal Subject Category Spread:** Circulation breakdown across Dewey classification classes (e.g. 500 Sciences, 800 Literature, 300 Social Sciences, 600 Technology).
    - **Gamification Return Performance:** Proportion of returns qualifying for +3 points (on-time), +1 point (1–2 days grace), or 0 points (overdue).
  - **Official Circulation Analytics Report Export Pipeline (PDF & PNG with Admin Signature):**
    - One-click export modal supporting both **Print-Ready A4 PDF** and **High-Resolution PNG** image formats.
    - Official Dzuels Educational Foundation executive letterhead, emblem, and motto.
    - Core metrics snapshot: Time Horizon, Total Loans Issued, Returns Processed, Timely Return Rate, Delinquency Rate, and Average Loan Duration.
    - Chronological activity trend distribution table and Top Borrowed Monographs leaderboard.
    - Official Executive Sign-off block: stylized vector ink signature, administrative verification seal (`DZUELS EDUCATIONAL FOUNDATION • LIBRARY ADMINISTRATION • VERIFIED & SIGNED`), admin name & title, generation timestamp, and official serial code (`DZF-RPT-CIRC-YYYY-XXXX`).
- **Flexible Circulation Analytics REST API (`GET /api/circulations/analytics`):**
  - REST endpoint accepting query parameters: `unit` (`weeks` | `months`), `amount` (numeric, e.g. 1–99), or optional `startDate` / `endDate`.
  - Optimized MongoDB aggregation pipelines querying `Library`, `Cataloging`, and `Patron` collections leveraging indexed date filters (`issueDate`, `returnDate`).
  - Dual-mode authentication protection (web cookie session and Android Bearer token).

### Phase 20: Cohort Attendance Engine, External Verification API & Laptop Pairing System (New)

- **Active Cohort Attendance Marking Engine (`/dashboard/cohorts`):**
  - **Single & Bulk Attendance:** Instructor check-in interface on the Student Roster supporting both 1-click individual student toggles and bulk barcode scanner entry for a specified date and week.
  - **Certificate Readiness Tracking:** Cohort attendance is strictly dedicated to training milestones and certificate qualification (`receivedCertificate`); it awards 0 leaderboard or patron gamification points.
- **External Cohort Attendance REST API (`POST /api/cohorts/[cohortType]/attendance`):**
  - **Multi-Platform Integration:** Dual-mode payload supporting single check-in (`{ "barcode": "20260012", "date": "..." }`) and bulk check-in (`{ "barcodes": ["20260012", "20260015", ...], "date": "..." }`).
  - **Key Verification & Staff Attribution:** Authenticated via secret API Key header (`X-DZF-API-Key: <key>` or `Authorization: Bearer <key>`). The system validates enrollment and attributes attendance to the configured staff identity (`markedBy: "API: <staff_name>"`).
- **External API Key Governance (`/dashboard/admin`):**
  - Centralized generation, copying, and regeneration of the secret External Attendance API Key stored in `SystemSetting`.
  - Configurable attributed staff name (e.g. *"Academy Instructor"* or custom name).
- **Student Roster Laptop Pairing & Allocation Engine (`/dashboard/cohorts`):**
  - **15 Physical Laptops:** Laptops numbered `1` through `15`.
  - **Strict Pair Capacity (Max 2 Students):** Enforces a hard limit of at most 2 students assigned to any single laptop (`0/2 Available`, `1/2 Paired`, `2/2 Full`).
  - **Student Roster Column:** A dedicated *"Assigned Laptop"* column displaying laptop badge (`💻 Laptop 3`), occupancy status, partner student name, and inline assignment/reassignment dropdown selector.

### Phase 21: Admin-Controlled Desktop Workstation Guard & Mobile/Tablet Access Governance (New)

- **Administrative Device Governance (`/dashboard/admin`):**
  - **Dynamic System Setting (`allowMobileWebAccess`):** Persisted in the `SystemSetting` schema, defaulting to `false` (desktop/laptop workstations only).
  - **Admin Control Card:** Super Administrator switch in `/dashboard/admin` providing immediate activation or restriction without server restart.
  - **Audit Logging:** Every state change records an immutable audit event (`SYSTEM_SETTINGS_UPDATE`) detailing timestamp and acting administrator identity.
- **Enforcement Scope & Route Boundaries:**
  - **Restricted Staff Routes:** All internal staff workspaces (`/dashboard/*`) and staff authentication (`/auth/*`).
  - **Exempt Public Routes:** Public leadership articles (`/transcomm/*`, `/transcomm`) and marketing landing page (`/`) remain fully responsive and readable on mobile and tablet devices.
  - **Exempt API Endpoints:** All REST API routes (`/api/*`) remain exempt from device checks so native Android companion apps, roving attendance scanners, and external integrations operate uninterrupted.
- **Device Classification & Detection Engine:**
  - **Target Restricted Devices:** Smartphones and tablets alike (iOS/iPadOS, Android phones and tablets, touch mobile browsers).
  - **Permitted Devices:** Traditional desktop and laptop computers (Windows, macOS, Linux, ChromeOS laptops).
  - **Detection Logic:** Server-side User-Agent header inspection combined with client-side viewport and touch capability guards to prevent layout breakage and bypasses.
- **Desktop Workstation Restriction Splash Screen:**
  - Branded, high-contrast DZF advisory view (*"Desktop Workstation Required"*).
  - Displays institutional notice: *"DZF-ILAS is an institutional desktop workstation. Mobile and tablet browser access to staff workspaces is currently restricted by the system administrator. Please access the platform from an authorized desktop or laptop computer."*
  - Includes quick navigation back to public TransComm articles.

### Phase 22: Unique Books Borrowed Metric & Student Reading Points Top 10 Analytics (New)

- **Distinct Books Borrowed Analytics (`/dashboard/circulations` -> Borrowing Statistics):**
  - Preserves **Loans Issued** (`totalCheckouts`) as the count of checkout transactions (how many times books were borrowed).
  - Adds **Unique Books Borrowed** (`uniqueBooksBorrowed`), deduplicated by `bookId || bookBarcode || bookTitle` across unified `Library` and `Cataloging.patronsCheckedOutHistory` checkouts within the selected time window.
  - Surfaces **Unique Books Borrowed** alongside **Loans Issued** in both the KPI summary cards and the `CirculationExportModal` (PDF/PNG executive report).
- **Top 10 Students by Borrowing & Summary Points (Modular Borrowing Statistics Section):**
  - Built as an independent, self-contained component hosted under `/dashboard/circulations` (Borrowing Statistics tab) with clean API/UI decoupling so it can be relocated to another page in the future without touching Leaderboard code.
  - **Strict Isolation:** Unrelated to and completely separate from `/dashboard/leaderboard` (`MonthlyActivity.activityScore` and attendance points are excluded).
  - **Student-Only Ranking:** Filters strictly to `Patron.patronType === 'student'`.
  - **Point Formula:** Ranks the top 10 students by `totalReadingPoints = borrowingPoints + summaryPoints`, where:
    - `borrowingPoints` sums `pointsAwarded` from returned loans (`Library` / `Cataloging` history) whose `returnDate` falls within the target range.
    - `summaryPoints` sums `pointsAwarded || points` from `BookSummary` records with `status: 'approved'` whose `reviewDate || reviewedAt || submissionDate` falls within the target range.
  - **Time Horizon Controls:** Supports both a dedicated **Calendar Year (Jan 1 - Dec 31)** selector (defaulting to current year, allowing historical years) and **Selected Period** mode synced with the Borrowing Statistics horizon.

### Phase 23: Annual & Up-to-Date Institutional Performance Statistics (Updated)

- **Annual & Up-to-Date Institutional Statistics Studio (`/dashboard/annual-stats` - Strictly `admin` Only):**
  - **Strict RBAC Boundary:** Sidebar link (`SYSTEM` section), SSR page route (`/dashboard/annual-stats`), and `GET /api/stats/annual` are strictly restricted to `user.role === 'admin'`.
  - **Dual Period Engine:** Switch seamlessly between any active calendar year (e.g., `2026`, `2025`, historical years) and live **Up-to-Date (Cumulative & YTD Performance)** snapshots stamped with the exact server cut-off timestamp and comparative prior-period deltas.
  - **All-Domain Institutional Rollups & Weekly Literacy Class View:** Aggregates raw database truth across Patrons, Weekly Literacy Classes & Cohort Attendance (`Week #`, `Session Date`, `Program / Cohort Batch`, `Present`, `Absent`, `Total Marked`, `Attendance %` across `Cohort.attendance` and `Attendance`), Library Catalog & Inventory, Book Circulation (`uniqueBooksBorrowed`, return timeliness, holds), Book Summaries, Top 10 Reading Students (Loans + Summaries), Cohorts & Certificates, Competitions, TransComm Knowledge Hub, Operational Calendar Events, and Staff Operations. Hides `Top 10 Attending Students (Literacy & Library)` in favor of the weekly literacy class structure.
  - **Boss-Ready Executive Summary vs. Full Report & Print Pipeline:** Interactive on-screen switcher and isolated-iframe A4 Print/PDF dialog supporting **Executive Summary Report** and **Full Comprehensive Report** with section filters and CSV export.

### Phase 24: Admin-Controlled Zero-Auth Public Planning Pages (`/public/[page]`) (Completed)

- **Shipped Core Foundation (Features 48–50):**
  - Weekly Literacy Class Breakdown on `/dashboard/annual-stats` (strictly `user.role === 'admin'`).
  - `PublicPageConfig` model, Admin-only Public Pages Governance Studio in `/dashboard/admin`, 25-collection PII-redacted stats engine (`src/lib/public/publicStatsService.ts`), and zero-auth `noindex, nofollow` mobile-accessible `/public/[page]` & `/public/legacy-cohorts` planning pages.
  - **Hard Privacy & PII Redaction Invariant (Non-Negotiable):** `/public/*` views strip all private/contact fields (passwords/hashes, phone numbers, guardian contacts/addresses, street/employer addresses, staff birthdates, API keys, and private task text) even when `showIndividualRecords` and hidden toggles are enabled.

### Phase 25: Zero-Auth Public Portal Consolidation, Cohort/Stats Streamlining & Full-App Staff UX Upgrade (New)

- **Unified `/public` Route Consolidation (`src/app/public/` — Feature 51):**
  - **Root Public Portal (`/public`, `src/app/public/page.tsx`):** Clean landing directory / flagship switcher linking enabled planning reports and public services without authentication.
  - **Configurable Planning Pages (`/public/[page]`):** Keep `/public/stats`, `/public/legacy-cohorts`, and Admin-created custom slug pages while reserving `transcomm`, `certificates`, and `competitions` in `RESERVED_SLUGS`.
  - **Migrated Unauthenticated Modules Under `/public/`:**
    - `/public/transcomm` and `/public/transcomm/[slug]` (migrated from `/transcomm*`, with permanent/308 redirects preserving old `/transcomm*` links and updating all internal links).
    - `/public/certificates/verify/[code]` (migrated from `/certificates/verify/[code]`, keeping redirect compatibility so previously printed certificates stay valid).
    - `/public/competitions/reading/result` (migrated from `/competitions/reading/result`, keeping redirect compatibility).
  - **Middleware, Mobile Access & SEO Isolation:** Whitelist `/public` and `/api/public/pages` (alongside existing public read endpoints) in `src/middleware.ts`; isolate `/public/transcomm*` from planning-page `noindex` wrappers via Next.js route groups so TransComm stays Google-indexed (`index, follow` in `src/app/robots.ts` and exempted from `X-Robots-Tag: noindex`) while `/public`, `/public/[page]`, `/public/certificates/*`, and `/public/competitions/*` enforce `noindex, nofollow`.
- **Merged Stats & Unified Cohort Calculation (Preserving Laptop Pairing — Feature 51):**
  - **Leave Laptop Pairing Untouched:** Physical laptop assignments (`assignedLaptop` `1-15`) and the 2-student pairing workspace in `/dashboard/cohorts` remain unchanged.
  - **Merge Duplicate Annual Cohort Tables:** Consolidate `attendance.cohortBatchBreakdown` and `cohortsAndCertificates.batchBreakdown` in `annualStatsService.ts`, `AnnualStatsClient.tsx`, and `AnnualStatsPrintDialog.tsx` into one unified Cohort Batch Summary table.
  - **Unified Cohort Attendance % & Trimmed Executive Telemetry:** Standardize Cohort Attendance % (`presentMarks / (presentMarks + absentMarks)`) across `/dashboard/cohorts`, `/dashboard/annual-stats`, and `/public/*`, align `weeklyLiteracySection` chips with rows, and remove noisy low-level DB plumbing counters (`libraryBranchDocsCount`, `legacyRegistrationsCollectionCount`, `presetsTotal`, `notificationsTotal`, `auditLogsTotal`, `dailyActionsUndone`, `tasksPrivate`, `monthlyActivityTotal`) from `/public/stats` top summary cards.
- **Zero-Polling Action & Focus Sync Architecture (Feature 52):**
  - **Zero Background Timers or Persistent SSE Streams:** Remove client `EventSource('/api/stream')` connections (plus `5s` reconnect loops and `dzf:realtime` -> `/api/public/stats` refetches) in `AppShell.tsx` and retire `/api/stream` streaming overhead, making the app serverless-friendly on Vercel. Remove every automatic `setInterval` loop across `AppShell.tsx` (`30s` `/api/notifications`), `AdminControlCenterClient.tsx` (`8s` tasks tab), `DailyActionsClient.tsx` (`10s` daily actions), `TasksWorkspaceClient.tsx` (`15s` tasks board), and `ResultClient.tsx` (`60s` automatic scoreboard countdown).
  - **Action, Manual & Cooled-Focus Sync Policy:** Components fetch once on mount, refresh immediately after local user mutations, provide explicit manual **Refresh** actions (and bell-open notification refreshes), and optionally re-sync when the browser window regains focus (`visibilitychange`/`focus`) behind a strict `60s` cooldown.
  - **Single Persistent Outer `AppShell`:** Remove redundant nested `<AppShell>` wrappers inside child `/dashboard/*` pages so client-side navigation keeps the outer shell mounted without re-fetching `/api/notifications`, `/api/admin/broadcast`, and `/api/public/stats` on every route change.
  - **Serverless Driver Tuning:** Increase Mongoose `heartbeatFrequencyMS` from `10000` ms to `30000` ms in `src/lib/db.ts` to reduce warm-container topology checks.

- **Full-App Security & Staff UX Upgrade (Feature 53):**
  - **Security & Critical Functional Bug Fixes:**
    - **TransComm XSS & Pagination:** HTML-escape user markdown before inline formatting in `RichArticleEditor` and public `ArticleReaderClient`; guard draft preview links (`!isActive` opens editor instead of 404 public route) and paginate editorial lists.
    - **Certificates Studio Cohort & Tab Fixes:** Populate cohort selection dynamically from live `CohortGroup`/`Cohort` batches instead of hardcoded keys (`PIONEER`, `DIGITAL_LITERACY`, `OFFICE_SUITE`, `CODING`), eliminate stale-state recipient fetches on source tab switch, block invalid batch submission in manual mode, support UI certificate revocation/reinstatement & pagination, and replace `window.confirm`.
    - **Broken Search, Overdues, Task Attribution, Redirects & Cohort Case-Sensitivity:** Fix `SubmitSummaryModal` patron/catalog lookups (`?query=` -> `?q=`) and clear stale lookup cards on edit; include overdue active loans in `Active Loans` (`/api/circulations/history?status=borrowed`), enable Patron Name search in circulation history, and pass real `renewalsCount` in `/api/circulations/lookup` for `ScannerTerminal`; pass `currentUser={user}` and `onOpenDiscussion` to Task modals/board inside `AdminControlCenterClient`, align `TaskFormDialog` non-leadership privacy helper text with persisted behavior, and require confirmation before deleting Kanban cards; fix mixed-case legacy cohort mutations (`outOfClass`, `Cohort` mutations in `src/lib/cohorts/service.ts`) leaving laptop pairing untouched; and standardize unauthenticated login redirects to `?redirect=/dashboard/...` while rejecting open-redirect URLs in `/auth/login`.
  - **Staff Shell, Global Quick Lookup & Feedback Upgrades:**
    - **Working `Ctrl + K` Global Quick Lookup:** Wire the header pill and `Ctrl + K` shortcut to search Patrons and Catalog Books from anywhere with 1-click actions (Open Profile, Loan Desk, Attendance), and fix dead Dashboard Home hero buttons (`router.push`) plus inline operational action counts and stats retry state.
    - **Workstation Touch Policy & Unified Feedback:** Refine desktop touch policy (`src/lib/device/detect.ts`) so touchscreen Windows laptops snapped to half-screen are not locked out, eliminate pre-mount dashboard flash on blocked tablets/phones, replace native browser `alert()`/`confirm()` and silent `console.error` catches with consistent Snackbar/MUI dialog feedback, mark notifications read when clicking toast "View", and use SPA navigation on desktop notifications.
  - **Desk, Inventory, Attendance & Engagement Polish:**
    - Prevent barcode scanner `Enter` keystrokes from prematurely submitting Book Acquire & Asset Inventory forms; support name/title search fallback inside Circulation `ScannerTerminal`; expose "Place Hold" UI in Holds/Catalog; add full Asset Inventory Edit/Status/Retire workflow with tailored asset label templates.
    - Add browser `BarcodeDetector` camera scanning (with explicit manual fallback UI) in `CameraScannerModal`, replace aggressive `window.focus` stealing with a clear scanner lock toggle, fix UTC date drift & 30-row live feed cap, and export full filtered CSV attendance datasets.
    - Fix Leaderboard card `accentColor` prop, dynamic month range selector, CSV quote/formula injection escaping (`=`, `+`, `-`, `@`), and `/api/admin/backup` truncation warning; apply active search/category filters to Calendar 12-Month Matrix and fix UTC/local day drift; refresh Reading Competition KPIs live after check-ins/edits and support completing `checked_out` entries; default Cohort Attendance modal to the latest cohort week, distinguish `Active` vs `Inactive` vs `Removed` statuses cleanly, add `CohortGroup` edit/end controls, and render Public Pages Create/Edit errors inline inside open modals.

## 4. Data - What are we storing?

All 15 core production entities plus Phase 5 and Phase 24 model extensions:
1. `User` (Staff accounts, hashed passwords, roles: admin, asst_admin, librarian, ict, cohort_lead, transcomm_author)
2. `Patron` (Barcode ID, passport photo URL, full name, patron type: student/teacher/staff/guest, class/grade, status, points, parentGuardian: { name, phone, relationship, address }, schoolInfo: { schoolName, classGrade })
3. `Cataloging` (Accession numbers, titles, authors, Dewey Decimal class, ISBN, total/available copies, shelf location)
4. `Library` (Circulation transactions: patronId, bookId, issueDate, dueDate, returnDate, renewalsCount, status, eventTitle (optional), pointsAwarded (0/1/3))
5. `Inventory` (Physical condition records, copy acquisition records, barcode labels)
6. `BookSummary` (PatronId, bookId, summaryText, keyLearnings, status, pointsAwarded)
7. `Attendance` (PatronId, patronBarcode, date, sessionType, cohortId, scanTimestamp)
8. `Cohort` & `CohortGroup` (Batch code, program title, startDate, endDate, student roster, assignedLaptop (1-15), active state, isRemoved)
9. `Competition` (Title, date, grade categories, rounds, criteria weights, patron scores, rankings)
10. `MonthlyActivity` (PatronId, monthYear, summaryPoints, attendancePoints, competitionPoints, circulationPoints, totalScore, rank)
11. `TranscommArticle` (Title, slug, content, excerpt, author, DRNICER value category, publishedAt)
12. `Requisition` (Staff resource requests, department, estimatedCost, approvalStatus)
13. `Task` (Staff operational tasks: priority, dueDate, assignedBy, assignedTo, targetGroup, status: `todo` | `inProgress` | `completed` | `archived`, isPrivate: boolean, archivedAt?: Date, inProgressAt?: Date, lastTodoRemindedAt?: Date, lastInProgressRemindedAt?: Date, comments: Array<{ commenter: { name: string, username: string }, commentDate: Date, commentText: string }>, likes)
14. `Event` (Calendar events, library workshops, target audience)
15. `SystemSetting` & `AuditLog` (Singleton governance settings including externalAttendanceApiKey, attributedStaffName, allowMobileWebAccess, & tamper-evident audit ledger)
16. `PublicPageConfig` (Admin-managed configuration for `/public/[page]`: `slug` (unique lowercase kebab-case), `title`, `subtitle?`, `enabled` (boolean), `isBuiltIn` (boolean), `defaultMode` (`'all_time' | 'year'`), `defaultYear?`, `allowVisitorPeriodSwitch` (boolean), `layoutMode` (`'summary' | 'full' | 'both'`), `sections` (Record of enabled section booleans), `hiddenRecordFlags` ({ `includeDeletedPatrons`, `includeInactivePatrons`, `includeRemovedCohortStudents`, `includeInactiveCohortStudents`, `includeLegacyCohorts`, `includeRevokedCertificates`, `includeArchivedTasks`, `includeUndoneDailyActions`, `includeLegacyItdRegistrations` }), `showAggregateStats` (boolean), `showIndividualRecords` (boolean), `updatedBy`, `createdAt`, `updatedAt`)

## 5. Tech Stack & Architecture

- **Web Framework:** Next.js 16 (App Router), React 19, TypeScript (strict mode)
- **Routing Strategy:** Consolidated zero-auth routes under `src/app/public/` (`/public`, `/public/[page]`, `/public/transcomm`, `/public/transcomm/[slug]`, `/public/certificates/verify/[code]`, `/public/competitions/reading/result`, with compatibility redirects from legacy top-level paths), landing `/`, auth (`/auth/login`, `/auth/register`), and Authenticated Staff Workspace (`/dashboard/*`)
- **SEO & Indexing:** Route groups, `src/middleware.ts`, and `src/app/robots.ts` preserve Google indexing (`index, follow`) strictly for `/public/transcomm` and `/public/transcomm/*` while enforcing `noindex, nofollow` across `/public`, `/public/[page]`, `/public/certificates/*`, `/public/competitions/*`, `/dashboard/*`, `/auth/*`, `/api/*`, and `/`
- **Loading State:** Next.js `loading.tsx` route skeletons using Material UI Skeleton components with brand shimmer
- **API Architecture:** RESTful Next.js Route Handlers (`src/app/api/...`) with standardized JSON envelopes and strict PII projections on public routes
- **Auth Strategy:** Dual authentication: HTTP-only cookies (`ils_token`) for browser + `Authorization: Bearer <token>` for Android (`PUBLIC_PATHS` exempts `/public/*`, `/public`, `/api/public/*`, `/api/transcomm/*`, `/api/certificates/verify/*`, `/api/competitions/results`, and auth endpoints)
- **UI & Styling:** Material UI (`@mui/material`), `@emotion/react`, `@emotion/styled`
- **Design Tokens:** DZF Semantic Palette (`#6f1111` Maroon, `#17324d` Navy, `#cca349` Gold)
- **Database:** MongoDB via Mongoose (with cached connection pooling, indexes, `heartbeatFrequencyMS: 30000`, and raw reads across all 25 collections including legacy `itdregistrations`)
- **Sync Model:** Zero-polling action, manual refresh, and 60s-cooled tab-focus sync without persistent browser SSE streams

## 6. UI/UX Direction

- **Homepage (`/`):** Full-width header and footer bands; main body canvas constrained to `max-width: 1200px`.
- **Skeleton Loaders:** Content skeletons matching exact card, table, and list geometries during asynchronous navigation.
- **Navigation:** Midnight Navy (`#0b1d2e`) sidebar, "Attendant" attendance navigation link, active item Gold indicators; single outer `AppShell` wrapper; global `Ctrl + K` Patron/Book Quick Lookup; `/dashboard/annual-stats` and Public Pages controls restricted strictly to `admin`.
- **Public Portal (`/public/*`):** Clean branded academic layout without staff sidebar, responsive across desktop and mobile, printable A4 report support, explicit data cut-off timestamp, trimmed/merged stats, and zero PII exposure.
- **Staff Speed & Safety:** Non-destructive MUI confirmation dialogs, unified Snackbar feedback, consistent `?redirect=/dashboard/...` auth deep-links, and scanner-safe forms across Acquisition, Circulation, Attendance, Inventory, Cohorts, Tasks, and Admin.
- **Patron Thumbnails:** 40px circular and rounded avatars displaying passport photos with initials fallback in authenticated table views.
- **Zero Mock Policy:** All metrics, tables, and lists query active and legacy production collections directly.
