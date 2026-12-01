# DZF-ILAS - Project Overview

<!-- blueprint:source-hash 6d98bfef5d355de44b3bc69829e2e909e8dd978919eaa6dc402c9a5cea4049c3 -->

> Centralized internal staff workspace and REST API backend for the Dzuels Educational Foundation (DZF), managing academic library cataloging, patron identity, circulation, digital literacy academy operations, and Admin-controlled public transparency views.

## Problem

DZF operates an academic library and digital academy in Nigeria (2,300+ monographs, 670+ patrons, active loans, literacy cohorts, and reading competitions). DZF-ILAS provides a unified Next.js web workspace and REST API backend across Phases 1-25 covering cataloging, patron identity, circulation, gamification, Google Sheets sync, competitions, certificates, operational calendars, Kanban task governance, real-time SSE + Web Push, admin governance, Borrowing Statistics with PDF/PNG exports, cohort attendance + external API, laptop pairing, desktop workstation guard, unique books borrowed & student reading points Top 10, admin-only annual & weekly literacy performance reports, zero-auth `/public/*` portal consolidation with unified cohort/public metrics, and full-app security and staff UX hardening.

## Users

1. **IMA (`ima`):** Institutional Oversight & International Management; assigns tasks across all tiers.
2. **Country Manager (`country_manager`):** Executive national operations; assigns tasks to Admin and subordinate staff.
3. **Super Administrator (`admin`):** Activates accounts, inspects daily action streams, executes same-day undo until midnight, manages settings, `/dashboard/annual-stats`, and `/public/*` configurations.
4. **Assistant Administrator (`asst_admin`):** Operations support, circulation locks, patron/catalog management.
5. **ICT Officer (`ict`):** Technical operations, scanners, settings, patron/catalog management.
6. **Librarian (`librarian`):** Cataloging, loan checkouts/returns/renewals, holds, webcam registration, thermal labels.
7. **Intern / Staff (`intern`, `facility`, `cohort_lead`, `transcomm_author`):** Floor tasks, attendance, cohort rosters, editorial articles.
8. **Patrons & Public Readers:** Beneficiaries (Students, Teachers, Staff, Guests) and zero-auth visitors viewing `/public/*`.

## Usage model

- **Scale & Performance:** 670+ registered patrons, 2,300+ catalog items, daily attendance batches, and competition leaderboards.
- **Reachability & Trust:** Authenticated staff platform (`/dashboard/*`) via JWT; consolidated unauthenticated routes inside `src/app/public/` (`/public`, `/public/[page]`, `/public/transcomm*`, `/public/certificates/verify/[code]`, `/public/competitions/reading/result`) plus `/` and `/auth/*`. Public planning payloads strictly strip all PII (passwords, phones, guardian contacts/addresses, emails, home/school addresses, birthdates, API keys, private task text).
- **SEO & Search Indexing:** Only `/public/transcomm` and `/public/transcomm/*` (plus redirected `/transcomm*` aliases) are search-indexed (`index, follow`); `/public`, `/public/[page]`, `/public/certificates/*`, `/public/competitions/*`, `/dashboard/*`, `/auth/*`, `/api/*`, and `/` enforce `noindex, nofollow`.
- **Workstation & Device Policy:** Mobile/tablet browser access to `/dashboard/*` and `/auth/*` is blocked by default (`allowMobileWebAccess: false`), toggled via `/dashboard/admin`. `/public/*`, `/`, and `/api/*` remain accessible on all devices; half-screen Windows touch laptops remain permitted.
- **Public Governance:** Strictly `user.role === 'admin'` controls `/dashboard/annual-stats` and `PublicPageConfig` records. Laptop pairing (`assignedLaptop` `1-15`) remains untouched inside `/dashboard/cohorts`.
- **Dual-Mode API & Hardware:** HTTP-only `ils_token` cookies + Android `Authorization: Bearer <token>`; USB/Bluetooth barcode scanners + Xprinter XP-365B 60mm x 40mm isolated iframe thermal labels.
- **Task Governance & Hosting:** Creator-only archiving/deletion with 30-day TTL purge; deployed on Vercel with pooled Mongoose connections (`heartbeatFrequencyMS: 30000`), single outer `AppShell`, zero background polling or browser SSE streams (`60s`-cooled tab-focus + manual/action sync), and `vercel.json` headers.

## Features

1. **Design System & UI** - Brand theme tokens (Maroon, Navy, Gold), layout shells, inputs, badges, tables.
2. **Domain Data Models & DB** - Cached MongoDB connection and Mongoose schemas with validation and compound indexes.
3. **Dual-Mode Auth & REST API** - JWT sessions supporting web cookies and mobile bearer tokens with role guards.
4. **Patron Lifecycle & 60x40 Labels** - Webcam capture, Cloudinary upload, 8-digit barcodes, thermal labels.
5. **Cataloging & Inventory** - Dewey Decimal acquisition, author/publisher indexing, copy labels, catalog search.
6. **Circulation Engine** - Barcode loan checkout, check-in, renewals, holds, overdue calculation, audit ledgers.
7. **Book Summaries & Gamification** - Patron summary submission, librarian moderation, +2 to +10 points.
8. **Barcode Attendance Scanner** - Fast barcode attendance logging for library visitors and academy classes.
9. **Monthly Activity & Leaderboards** - Monthly score aggregation, tier badges, podium views, leaderboard feed.
10. **Cohort Academy & Google Sheets** - Cohort rosters and automated two-way Google Sheets sync.
11. **Reading Competition Scoring** - Grade-category setup, judge scoring API, real-time public leaderboard.
12. **Certificate Studio** - Vector literacy and competition certificates with signatures and PDF/PNG export.
13. **TransComm Knowledge Hub** - Editorial publishing for DRNICER values and public reading routes.
14. **Admin Control Center** - Circulation locks/overrides, requisitions, audit logs, public stats API.
15. **Global Shell & Skeletons** - Full-width layout, high-contrast instructions, favicon, public TransComm, MUI Skeletons.
16. **Dashboard Route Reorganization** - Consolidated `/dashboard/*` workspaces with 307 redirects and updated nav.
17. **Dynamic Patron Registration** - Passport thumbnails, student school/parent conditional fields, strict RBAC.
18. **Circulation Caps & Incentives** - 4-book monthly student limit, competition tagging, timely return points.
19. **Catalog Acquisition Studio** - Dewey Decimal selector, live barcode copy preview, safe updates/deletion.
20. **School Directory & Safeguards** - 22 Ijero Ekiti schools dropdown, typed confirmation guards, column sorting.
21. **Xprinter XP-365B Studio** - Zero-margin 60x40mm thermal layout and date-range bulk continuous roll printing.
22. **Staff Tasks Kanban Board** - Role hierarchy (`IMA -> Country Manager -> Admin -> Staff`), active assignees, Kanban.
23. **Foundation Calendar (PDF)** - 12-month calendar matrix, PDF milestone extraction, bell notifications.
24. **Staff Self-Registration & RBAC** - Inactive self-registration, admin activation queue, role navigation access.
25. **Isolated POS Thermal Print** - Headless iframe print pipeline for Xprinter XP-365B clean roll previews.
26. **Calendar CSV Engine** - CSV milestone extraction, review table, dedicated `/dashboard/calendar` workspace.
27. **Rebranding & Route Privacy** - Rebrand to DZF-ILAS, `noindex` internal routes, staff birthdates, data cleanup.
28. **Navigation & Modal Fixes** - Sidebar ordering, notification deep-links to `/dashboard/tasks`, modal scroll fixes.
29. **Staff Task Workspace & Groups** - Dedicated `/dashboard/tasks`, private self-tasks, `group:all` broadcast delegation.
30. **Circulation Modals & Promotion** - Return/renew dialogs, 5-day default loan, annual Aug 31 student grade promotion.
31. **Daily Action Stream & Undo** - Live audit console (`/dashboard/admin/daily-actions`) with midnight undo cutoff.
32. **Self-Tasks & Patron Overrides** - Self-task creation, bidirectional Kanban moves/alerts, Patron 360 DB overrides.
33. **Task Archiving & Reminders** - 30-day TTL archives, private/public scoping, hourly/48-hr reminders.
34. **Task Messages & Threading** - Chronological task discussion comments, author badges, automated notifications.
35. **SSE Streaming & Web Push** - Live `/api/stream` SSE bus, instant chat updates, toast chimes, Browser Push API.
36. **Shell Metrics & Literacy Track** - Dynamic DB sidebar badges, 1-click Literacy attendance, 12 annual presets.
37. **TransComm Composer Upgrade** - Rich formatting toolbar, auto-continuing lists, split-pane preview.
38. **Admin Presets & Data Export** - Self-service presets, JSON/CSV backups, broadcast banners, data recalculation.
39. **Task Creator Governance** - Creator-only archive/delete UI+API enforcement, assignee lane scoping, 30-day TTL purge.
40. **Vercel Production Readiness** - `vercel.json` headers/caching, pooled DB guards, index audit, error boundaries.
41. **Borrowing Statistics Studio** - 5th tab on `/dashboard/circulations`, flexible time horizon, KPIs, trends, Dewey/demographics.
42. **Borrowing Report Exports** - Print-ready A4 PDF and PNG exports with DZF letterhead, tables, and admin signature.
43. **Cohort Attendance & Secret API** - In-app attendance marking and `POST /api/cohorts/[cohortType]/attendance` API key auth.
44. **Cohort Laptop Pairing Engine** - 15-laptop roster allocation with strict 2-student capacity and partner badges.
45. **Desktop Workstation Guard** - `allowMobileWebAccess` (default `false`), `/dashboard/admin` card, `/dashboard/*` & `/auth/*` guard, splash screen.
46. **Unique Books & Student Reading Top 10** - `uniqueBooksBorrowed` KPI alongside `totalCheckouts` (+ exports), plus modular Top 10 Students panel under Borrowing Statistics ranking strictly by borrowing + summary points.
47. **Annual & Up-to-Date Performance Stats** - Unified `/dashboard/annual-stats` studio (strictly `admin` only) and `GET /api/stats/annual` supporting calendar years and Up-to-Date mode, with Summary vs Full views, CSV export, and A4 PDF reports.
48. **Weekly Literacy Breakdown & Annual Refinement** - Hide `Top 10 Attending Students (Literacy & Library)` on `/dashboard/annual-stats` and display structured weekly literacy class attendance (`Week #`, `Date`, `Cohort Batch / Session`, `Present`, `Absent`, `Total`, `%`).
49. **PublicPageConfig, Admin Controls & 100% DB Stats** - `PublicPageConfig` schema (`stats`, `legacy-cohorts`, custom slugs), strictly `admin`-only studio in `/dashboard/admin`, and 25-collection PII-redacted aggregator.
50. **Zero-Auth Public Planning Pages (`/public/[page]`)** - Middleware-exempt, mobile-open, `noindex, nofollow` `/public/stats`, `/public/legacy-cohorts`, and Admin custom pages.
51. **Public Portal Consolidation (`/public/*`) & Cohort/Stats Streamlining** - Move `/transcomm*`, `/certificates/verify/[code]`, and `/competitions/reading/result` plus `/public/` landing inside `src/app/public/` with compatibility redirects and SEO isolation for TransComm; leave laptop pairing untouched; merge duplicate Annual Stats cohort tables; unify Cohort Attendance % across Cohorts/Annual/Public; and trim internal DB plumbing counters from `/public/stats`.
52. **Zero-Polling Action & Focus Sync Architecture** - Remove `/api/stream` `EventSource` connections, `5s` retries, `dzf:realtime` -> `/api/public/stats` refetches, and all `setInterval` loops (`30s` notifications, `15s` Task Board, `8s` Admin tasks, `10s` Daily Actions, `60s` Competition countdown); enforce mount, post-mutation, manual Refresh/bell, and `60s`-cooled tab-focus sync; remove redundant nested `<AppShell>` wrappers; and tune `heartbeatFrequencyMS` to `30000` in `src/lib/db.ts`.
53. **Full-App Bug Fixes, Security Hardening & Staff Workspace Ergonomics** - Eliminate TransComm Markdown XSS, bind Certificates Studio dynamically to real `CohortGroup`/`Cohort` batches + fix tab stale fetches, fix `SubmitSummaryModal` `?q=`, include overdue loans in `Active Loans` + name search + `renewalsCount`, fix Task Admin `currentUser`/delete confirmations, fix mixed-case `outOfClass` cohort mutations, standardize `?redirect=` & open-redirect checks, wire `Ctrl + K` Quick Lookup & Dashboard Hero navigation, fix half-screen touch detection, unify Toasts/confirmations + mark-read navigation, and polish Acquire/Inventory/Attendance/Leaderboard/Calendar/Competitions/Cohorts/PublicPages UX.

## Data model

### User
- `_id` (ObjectId), `username` (unique lowercase), `name`, `password` (bcrypt)
- `role` (`'ima' | 'country_manager' | 'admin' | 'asst_admin' | 'ict' | 'librarian' | 'intern' | 'cohort_lead' | 'transcomm_author' | 'facility'`)
- `phone?`, `birthMonth?` (1-12), `birthDay?` (1-31), `active` (boolean), `createdAt` / `updatedAt`

### Patron
- `_id` (ObjectId), `barcode` (8-digit `YYYY####`, unique), `passportPhoto` (Cloudinary URL)
- `firstname`, `surname`, `middlename`, `patronType` (`'student' | 'teacher' | 'staff' | 'guest'`), `gender` (`'male' | 'female'`), `phone?`
- `studentSchoolInfo` ({ schoolName, currentClass, schoolAddress }), `parentInfo` ({ parentName, parentPhoneNumber (req), relationshipToPatron, parentEmail }), `employerInfo`
- `points` (number), `active` (boolean), `isDeleted` (boolean), `createdAt` / `updatedAt`

### Cataloging (Monograph)
- `_id` (ObjectId), `title` ({ mainTitle, subtitle }), `author` ({ mainAuthor, additionalAuthors }), `publicationInfo` ({ publisher, place, year })
- `classification` (Dewey Decimal), `barcode` (unique), `shelfLocation`, `copiesTotal`, `copiesAvailable`, `ISBN?`, `patronsCheckedOutHistory` (array)

### Library (Circulation Loan)
- `_id` (ObjectId), `patronId` (ref Patron), `bookId` (ref Cataloging), `patronBarcode`, `bookBarcode`, `bookTitle?`
- `issueDate`, `dueDate` (default 5 days), `returnDate?`, `status` (`'borrowed' | 'returned' | 'overdue' | 'lost'`)
- `eventTitle?`, `pointsAwarded` (0/1/3), `renewalsCount`, `createdAt` / `updatedAt`

### BookSummary & Cohort / CohortGroup
- **BookSummary:** `patronId`, `patronBarcode`, `bookId`, `bookBarcode`, `bookTitle`, `summary`, `rating` (1-5), `status` (`'pending' | 'approved' | 'rejected'`), `points`, `pointsAwarded?`, `submissionDate`, `reviewDate?`
- **Cohort:** `barcode`, `firstname`, `surname`, `schoolClass`, `cohortType`, `active`, `isRemoved`, `removedAt?`, `receivedCertificate`, `assignedLaptop` (`1-15 | null`), `attendance` (`Array<{ week, date, attended, markedBy }>`)
- **CohortGroup:** `cohortType` (unique), `displayName`, `description?`, `active`, `spreadsheetId?`

### Task, DailyAction, Event, Notification, FoundationPreset & SystemSetting
- **Task:** `title`, `description?`, `dueDate?`, `priority`, `status` (`'todo' | 'inProgress' | 'completed' | 'archived'`), `assignedBy`, `assignedTo`, `targetGroup?`, `isSelfAssigned`, `isPrivate`, `archivedAt?` (30-day TTL), `comments`
- **DailyAction / Event / Notification / FoundationPreset / SystemSetting:** Same-day reversible action log (`midnight` cutoff), 30/14/7-day Event alerts, action/focus-synced Notifications, annual/school/track presets, singleton `SystemSetting` (`externalAttendanceApiKey`, `attributedStaffName`, `allowMobileWebAccess`).

### PublicPageConfig (Public Portal Governance)
- `slug` (unique lowercase kebab-case; reserves `api`, `admin`, `login`, `auth`, `dashboard`, `public`, `transcomm`, `certificates`, `competitions`), `title`, `subtitle?`, `enabled`, `isBuiltIn`
- `defaultMode` (`'all_time' | 'year'`), `defaultYear`, `allowVisitorPeriodSwitch`, `layoutMode` (`'summary' | 'full' | 'both'`), `sections`, `hiddenRecordFlags`, `showAggregateStats`, `showIndividualRecords`, `updatedBy`

## Tech stack

- **Next.js 16 (App Router) + React 19 + TypeScript (strict):** SSR layouts, dynamic Route Handlers, route-group SEO isolation, strict contracts.
- **Material UI (`@mui/material`, `@mui/material-nextjs`) + Emotion:** Custom academic SaaS component system.
- **MongoDB & Mongoose:** Pooled singleton connections (`heartbeatFrequencyMS: 30000`), compound indexes, 30-day TTL archive index.
- **Integrations & Media:** Cloudinary, Google Sheets API v4, JsBarcode, Xprinter XP-365B iframe thermal print, zero-polling action/focus sync (`60s` cooldown), Browser Web Push & `BarcodeDetector` API.

## Monetization

Not applicable. 100% internal non-profit platform for the Dzuels Educational Foundation.

## UI/UX

- **Design Language:** Modern Academic SaaS; Midnight Navy (`#0b1d2e`), Scholastic Navy (`#17324d`), Brand Maroon (`#6f1111`), Academic Gold (`#cca349`), WCAG AA compliant.
- **Core Routes:**
  - `/` - Public welcome board & live stats
  - `/public` - Zero-auth Public Portal directory
  - `/public/[page]` (`/public/stats`, `/public/legacy-cohorts`, custom admin pages) - Zero-auth, `noindex`, mobile-accessible planning stats & PII-stripped tables controlled strictly by `admin`
  - `/public/transcomm` & `/public/transcomm/[slug]` - Public DRNICER leadership hub (search-indexed, mobile-accessible; `/transcomm*` redirects here)
  - `/public/certificates/verify/[code]` & `/public/competitions/reading/result` - Zero-auth certificate verification & live competition scoreboard (`/certificates/verify/*` and `/competitions/reading/result` redirect here)
  - `/auth/login` & `/auth/register` - Staff sign-in & registration (desktop-guarded)
  - `/dashboard`, `/dashboard/tasks`, `/dashboard/catalog`, `/dashboard/patrons`, `/dashboard/circulations`, `/dashboard/attendance`, `/dashboard/leaderboard`, `/dashboard/annual-stats`, `/dashboard/calendar`, `/dashboard/inventory`, `/dashboard/cohorts`, `/dashboard/competitions`, `/dashboard/certificates`, `/dashboard/transcomm`, `/dashboard/admin`, `/dashboard/admin/daily-actions`

## Deployment

- **Hosting Target:** Vercel (`vercel.json` security headers & static caching).
- **Build & Start:** `npm run build` / `npm run start`
- **Health Check:** `/api/health/db`
- **Env Vars:** `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `GOOGLE_CLIENT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `GOOGLE_SHEET_ID`.
