# DZF-ILAS - Project Overview

<!-- blueprint:source-hash 8a5c7beeeaa5313b1119969277dc3970aeec71f76e36b52741d6e3595d5f62c6 -->

> Centralized internal staff workspace and REST API backend for the Dzuels Educational Foundation (DZF), managing academic library cataloging, patron identity, circulation, and academy engagement.

## Problem

DZF operates an academic library and digital academy in Nigeria (2,300+ monographs, 670+ patrons, active loans, literacy cohorts, and reading competitions). DZF-ILAS provides a unified Next.js web workspace and REST API backend across Phases 1-24 covering cataloging, patron identity, circulation, gamification, Google Sheets sync, competitions, certificates, operational calendars, Kanban task governance, real-time SSE + Web Push, admin governance, the Borrowing Statistics Studio with PDF/PNG exports, cohort attendance + external API, laptop pairing, desktop-only workstation guard, unique books borrowed & student reading points Top 10, admin-only annual & weekly literacy performance reports, and Admin-controlled zero-auth `/public/[page]` planning views.

## Users & Role Hierarchy

1. **IMA (`ima`):** Institutional Oversight & International Management; assigns tasks across all tiers.
2. **Country Manager (`country_manager`):** Executive national operations; assigns tasks to Admin and subordinate staff.
3. **Super Administrator (`admin`):** Activates accounts, inspects daily action streams, undos same-day actions until midnight, manages settings & overrides.
4. **Assistant Administrator (`asst_admin`):** Operations support, circulation locks, patron/catalog management.
5. **ICT Officer (`ict`):** Technical operations, scanners, settings, patron/catalog management.
6. **Librarian (`librarian`):** Cataloging, loan checkouts/returns/renewals, holds, webcam registration, thermal labels.
7. **Intern / Staff (`intern`, `facility`, `cohort_lead`, `transcomm_author`):** Floor tasks, attendance, cohort rosters, editorial articles.
8. **Patrons (Beneficiaries):** Students (Primary to Senior Secondary), Teachers, Staff, and Community Guests.

## Usage model

- **Scale & Performance:** 670+ registered patrons, 2,300+ catalog items, daily attendance batches, and competition leaderboards.
- **Reachability & Trust:** Authenticated staff platform (`/dashboard/*`) via JWT; public marketing, knowledge, and Admin-controlled planning routes (`/`, `/transcomm`, `/public/[page]`). Public `/public/[page]` routes require no authentication and strip all PII (phone numbers, guardian contacts, emails, addresses, passwords, API keys, private task text).
- **SEO & Search Indexing:** Only `/transcomm` and `/transcomm/*` are indexed (`index, follow`); `/public/*`, `/dashboard/*`, `/auth/*`, `/api/*`, and `/` are strictly `noindex, nofollow`.
- **Workstation & Device Policy:** Mobile/tablet browser access to `/dashboard/*` and `/auth/*` is blocked by default (`allowMobileWebAccess: false`), toggled via `/dashboard/admin`. `/transcomm/*`, `/public/*`, `/`, and `/api/*` remain open on all devices.
- **Public Page Governance:** Strictly `user.role === 'admin'` controls `/dashboard/annual-stats` and which `/public/[page]` pages, sections, and hidden-record flags (`isDeleted`, `isRemoved`, `active: false`, legacy cohorts) are visible.
- **Dual-Mode API:** Next.js web frontend (`ils_token` cookie) + Android mobile app (`Authorization: Bearer <token>`).
- **Hardware Integration:** USB/Bluetooth barcode scanners; 60mm x 40mm continuous thermal rolls on Xprinter XP-365B via isolated iframe print pipeline.
- **Task Governance:** Deletion/archiving restricted strictly to original creator (`assignedBy.username`); assignees scoped to active lanes; 30-day TTL purge on archived tasks.
- **Vercel Serverless Hosting:** Next.js App Router on Vercel with pooled Mongoose connections and error boundaries.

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
46. **Unique Books & Student Reading Top 10** - `uniqueBooksBorrowed` KPI alongside `totalCheckouts` (+ exports), plus modular Top 10 Students panel under Borrowing Statistics ranking strictly by borrowing + summary points across Jan-Dec Calendar Year or selected period (isolated from `/dashboard/leaderboard`).
47. **Annual & Up-to-Date Performance Stats** - Unified `/dashboard/annual-stats` studio (strictly `admin` only) and `GET /api/stats/annual` supporting calendar years and Up-to-Date performance across all domains, with Summary vs Full views, CSV export, and A4 PDF reports.
48. **Weekly Literacy Breakdown & Annual Refinement** - Hide `Top 10 Attending Students (Literacy & Library)` on `/dashboard/annual-stats` and display structured weekly literacy class attendance (`Week #`, `Date`, `Cohort Batch / Session`, `Present`, `Absent`, `Total`, `%`).
49. **PublicPageConfig, Admin Controls & 100% DB Stats** - `PublicPageConfig` schema (`stats`, `legacy-cohorts`, custom slugs), strictly `admin`-only studio in `/dashboard/admin`, and 25-collection aggregator exposing hidden/removed/deleted/legacy counts and PII-stripped operational rows.
50. **Zero-Auth Public Planning Pages (`/public/[page]`)** - Middleware-exempt, mobile-open, `noindex, nofollow` `/public/stats`, `/public/legacy-cohorts` (`doherty-cohort-1`, `doherty-cohort-2`, `outOfClass`, `itdregistrations`), and Admin custom pages.

## Data model

### User
- `_id` (ObjectId), `username` (unique lowercase string), `name`, `password` (bcrypt)
- `role` (`'ima' | 'country_manager' | 'admin' | 'asst_admin' | 'ict' | 'librarian' | 'intern' | 'cohort_lead' | 'transcomm_author' | 'facility'`)
- `phone?`, `birthMonth?` (1-12), `birthDay?` (1-31), `active` (boolean), `createdAt` / `updatedAt`

### Patron
- `_id` (ObjectId), `barcode` (8-digit `YYYY####`, unique), `passportPhoto` (Cloudinary URL)
- `firstname`, `surname`, `middlename`, `patronType` (`'student' | 'teacher' | 'staff' | 'guest'`), `gender` (`'male' | 'female'`), `phone?`
- `studentSchoolInfo` ({ schoolName, currentClass, schoolAddress }), `parentInfo` ({ parentName, parentPhoneNumber (req), relationshipToPatron, parentEmail }), `employerInfo`
- `points` (number), `active` (boolean), `isDeleted` (boolean, soft-delete flag exposed only when Admin enables hidden records on `/public/*`), `createdAt` / `updatedAt`

### Cataloging (Monograph)
- `_id` (ObjectId), `title` ({ mainTitle, subtitle }), `author` ({ mainAuthor, additionalAuthors }), `publicationInfo` ({ publisher, place, year })
- `classification` (Dewey Decimal), `barcode` (unique), `shelfLocation`, `copiesTotal`, `copiesAvailable`, `ISBN?`, `patronsCheckedOutHistory` (array)

### Library (Circulation Loan)
- `_id` (ObjectId), `patronId` (ref Patron), `bookId` (ref Cataloging), `patronBarcode`, `bookBarcode`, `bookTitle?`
- `issueDate`, `dueDate` (default 5 days), `returnDate?`, `status` (`'borrowed' | 'returned' | 'overdue' | 'lost'`)
- `eventTitle?`, `pointsAwarded` (0/1/3), `renewalsCount`, `createdAt` / `updatedAt`

### BookSummary
- `_id` (ObjectId), `patronId` (ref Patron), `patronBarcode`, `patronName`, `bookId` (ref Cataloging), `bookTitle`, `bookBarcode`
- `summary`, `rating` (1-5), `submissionDate`, `reviewDate?`, `reviewedAt?`, `status` (`'pending' | 'approved' | 'rejected'`)
- `points` (number), `pointsAwarded?` (number), `feedback?`, `createdAt` / `updatedAt`

### Task
- `_id` (ObjectId), `title`, `description?`, `dueDate?`, `priority` (`'low' | 'medium' | 'high'`), `status` (`'todo' | 'inProgress' | 'completed' | 'archived'`)
- `assignedBy`, `assignedTo`, `targetGroup?`, `assignedByRole?`, `assignedToRole?`, `isSelfAssigned`, `isPrivate`
- `archivedAt?` (30-day TTL), `inProgressAt?`, `comments` (`Array<{ commenter, commentDate, commentText }>`)

### DailyAction / Event / Notification / FoundationPreset / SystemSetting
- **DailyAction:** `_id`, `actionType`, `performedBy`, `performedByRole`, `targetEntity`, `targetId`, `reversiblePayload`, `isUndone`, `undoneAt?`, `undoneBy?`, `dayTimestamp` (`YYYY-MM-DD`)
- **Event:** `_id`, `eventName`, `startDate`, `endDate?`, `academicYear`, `participants?`, `focalPerson?`, `alertsSent` ({ stage30, stage14, stage7 })
- **Notification:** `_id`, `recipientUsername`, `senderUsername`, `type`, `title`, `message`, `link?`, `read`
- **FoundationPreset:** `_id`, `category` (`'annual_event' | 'school' | 'cohort_track'`), `name`, `targetMonth?`, `description?`
- **SystemSetting:** `_id` (`'default'`), `externalAttendanceApiKey?`, `externalAttendanceKeyRevokedAt?`, `attributedStaffName?`, `allowMobileWebAccess` (default: `false`)

### PublicPageConfig (Public Transparency Governance)
- `_id` (ObjectId), `slug` (unique lowercase kebab-case), `title`, `subtitle?`, `enabled` (boolean), `isBuiltIn` (boolean)
- `defaultMode` (`'all_time' | 'year'`), `defaultYear?` (number), `allowVisitorPeriodSwitch` (boolean), `layoutMode` (`'summary' | 'full' | 'both'`)
- `sections` (Record of enabled module toggles), `showAggregateStats` (boolean), `showIndividualRecords` (boolean)
- `hiddenRecordFlags`: `{ includeDeletedPatrons, includeInactivePatrons, includeRemovedCohortStudents, includeInactiveCohortStudents, includeLegacyCohorts, includeRevokedCertificates, includeArchivedTasks, includeUndoneDailyActions, includeLegacyItdRegistrations }`
- `updatedBy` (admin username), `createdAt` / `updatedAt`

## Tech Stack & Architecture

- **Next.js 16 (App Router) + React 19 + TypeScript (strict):** SSR layouts, dynamic Route Handlers, strict contracts.
- **Material UI (`@mui/material`, `@mui/material-nextjs`) + Emotion:** Custom academic SaaS component system.
- **MongoDB & Mongoose:** Pooled singleton connections, compound indexes, 30-day TTL archive index.
- **Integrations & Media:** Cloudinary (photos/covers), Google Sheets API v4 (cohort backups), JsBarcode (SVG barcodes), Xprinter XP-365B iframe thermal print, Server-Sent Events (`/api/stream`), Browser Web Push API.

## Monetization

Not applicable. 100% internal non-profit platform for the Dzuels Educational Foundation.

## UI/UX

- **Design Language:** Modern Academic SaaS; Midnight Navy (`#0b1d2e`), Scholastic Navy (`#17324d`), Brand Maroon (`#6f1111`), Academic Gold (`#cca349`), WCAG AA compliant.
- **Core Routes:**
  - `/` - Public welcome board & live stats
  - `/transcomm` & `/transcomm/[slug]` - Public DRNICER leadership hub (search-indexed, mobile-accessible)
  - `/public/[page]` (`/public/stats`, `/public/legacy-cohorts`, custom admin pages) - Zero-auth, `noindex`, mobile-accessible planning stats & PII-stripped hidden/legacy record views controlled strictly by `admin`
  - `/auth/login` & `/auth/register` - Staff sign-in & registration (desktop-guarded)
  - `/dashboard` - Dynamic counters, stats, upcoming milestones
  - `/dashboard/tasks` - Kanban board, instant chat, archive drawer, creator-only controls
  - `/dashboard/catalog` & `/dashboard/catalog/acquire` - Monograph inventory & acquisition
  - `/dashboard/patrons` & `/dashboard/patrons/register` - Patron directory, registration, thermal bulk print
  - `/dashboard/circulations` - Desk Terminal, Loans, History, Holds, and **Borrowing Statistics Studio** (with Unique Books Borrowed KPI, Top 10 Reading/Summary Students panel, and PDF/PNG exports)
  - `/dashboard/attendance` - Barcode scanner ("Attendant") & 1-click Literacy attendance
  - `/dashboard/leaderboard` - Monthly activity leaderboard & podium
  - `/dashboard/annual-stats` - Admin-only annual & Up-to-Date performance stats studio, weekly literacy breakdown, Executive Summary & Full A4 PDF/CSV reports
  - `/dashboard/calendar` - Operational calendar matrix & agenda
  - `/dashboard/inventory` - Asset inventory logs
  - `/dashboard/cohorts` - Digital literacy cohorts, rosters, Google Sheets sync, laptop allocation
  - `/dashboard/competitions` - Live competition judging & broadcast results
  - `/dashboard/certificates` - Vector certificate studio & export pipeline
  - `/dashboard/transcomm` & `/dashboard/transcomm/new` - Editorial manager & composer
  - `/dashboard/admin` & `/dashboard/admin/daily-actions` - Staff governance, overrides, audit ledger, Mobile Web Access switch, attendance API keys, daily action undo console

## Deployment

- **Hosting Target:** Vercel (`vercel.json` security headers & static caching).
- **Build & Start:** `npm run build` / `npm run start`
- **Health Check:** `/api/health/db`
- **Env Vars:** `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `GOOGLE_CLIENT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `GOOGLE_SHEET_ID`.
