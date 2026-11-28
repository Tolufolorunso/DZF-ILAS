# Feature: Annual and Up-to-Date Performance Statistics Studio

**From build-plan:** feature 47
**Build attempt:** 1
**Branch:** feature/annual-and-up-to-date-performance-statistics-studio
**Status:** verified

## Goal

Deliver a comprehensive annual and live cumulative ("Up to Date") institutional statistics and performance reporting studio at `/dashboard/annual-stats` so staff and foundation leadership (`IMA`, `Country Manager`, `Admin`, `Staff`) can review, export, and print clean **Executive Summary** or **Full Comprehensive** reports across every operational domain in DZF-ILAS (patrons, literacy class and facility attendance, catalog and inventory, book circulation, book summaries, Top 10 Reading Students, cohorts and certificates, reading competitions, TransComm and operational calendar events, and staff operations).

## In scope

- **Backend Aggregation Engine (`src/lib/stats/annualStatsService.ts`) & API (`GET /api/stats/annual`):**
  - Dual period modes: `mode=year&year=<YYYY>` (calendar year Jan 1 - Dec 31, defaulting to current year e.g. `2026`, with dynamic `availableYears` discovery across all collections) and `mode=uptodate` (all-time cumulative performance through current timestamp `asOfDate`, paired with current year-to-date highlights and prior-year comparison deltas).
  - Strict source-of-truth queries across all operational Mongoose collections:
    - **Patrons (`Patron`):** registrations in period (`registeredDate` fallback `createdAt`), cumulative total up to cutoff (`isDeleted: { $ne: true }`), active vs inactive, `patronType` split (`student`, `teacher`, `staff`, `guest`), gender split, Top Schools & Top Classes.
    - **Literacy & Facility Attendance (`Attendance` + `Cohort.attendance`):** check-ins in period (`classDate` UTC-normalized), unique attending patrons, total points awarded, breakdown by `classType` (`literacy`, `library`, `cohort`, `reading_club`, `book_discussion`, `workshop`, `other`) and `className`, Jan-Dec monthly trend (for calendar years), plus `Cohort.attendance` academy check-in sessions marked `attended: true`.
    - **Library Catalog & Inventory (`Cataloging` + `Inventory`):** monographs added in period + cumulative catalog titles & copies (`copiesTotal`, `copiesAvailable`), top Dewey classifications, plus Asset Inventory acquired in period (`acquisitionDate` fallback `createdAt`) and status/condition totals.
    - **Book Circulation (`Library` + `Cataloging.patronsCheckedOutHistory` + `Hold`):** loan queries filtered by `{ bookBarcode: { $exists: true, $ne: '' } }` (excluding library branch metadata record), merged & deduplicated with `Cataloging.patronsCheckedOutHistory`, returning total checkouts, `uniqueBooksBorrowed`, unique borrowing patrons, returns processed, on-time vs grace vs overdue/active/lost breakdown, average loan duration, return points awarded, active/fulfilled holds, Jan-Dec monthly circulation trend, and Top 10 Borrowed Books.
    - **Book Summaries & Top 10 Reading Students (`BookSummary` + `getTopReadingStudents`):** submitted, approved, pending, rejected counts, approval rate, points awarded, plus `getTopReadingStudents({ mode, year, startDate, endDate, limit: 10 })`.
    - **Cohorts & Certificates (`Cohort` + `CohortGroup` + `Certificate`):** cohort batches active/created in period, student enrollments in period & cumulative (`isRemoved: { $ne: true }` vs removed), cohort certification count, active laptop allocations (`assignedLaptop`), plus non-revoked Certificates issued (`issueDate`) by `templateType`.
    - **Reading Competitions (`Competition`):** entries in period (`checkoutDate` fallback `createdAt`), breakdown by `competitionType`, `category` (`P1-3`, `P4-6`, `JSS1-3`, `SS1-3`), status, teacher-verified count, and average grade.
    - **TransComm Hub & Operational Calendar (`TranscommArticle` + `Event`):** articles published in period + cumulative views and DRNICER/category breakdown; calendar events in period (`eventDate`) grouped by category.
    - **Staff & Admin Operations (`Task` + `Requisition` + `User`):** aggregated counts only (never private task titles/descriptions): tasks created/completed (`status: 'completed'`), high-priority completion count, requisitions submitted/fulfilled & total estimated cost, active staff count & new staff onboarded in period.
  - **Performance Rates & Growth Deltas:** Computes On-Time Return Rate, Collection Turnover Ratio, Summary Approval Rate, Cohort Retention & Certification Rates, Competition Verification Rate, Task Completion Rate, Requisition Fulfillment Rate, and Patron Engagement Rate, alongside comparison deltas vs prior year.
- **Navigation (`src/components/layout/AppShell.tsx`):**
  - Add `annual-stats` (`Annual & Performance Stats`) to `workspaceItems` for both `isLeadershipScoped` (`ima`, `country_manager`) and general staff, mapping to `/dashboard/annual-stats` and highlighting properly via `resolvedNavId`.
- **Dashboard UI (`src/app/dashboard/annual-stats/page.tsx` & `AnnualStatsClient.tsx`):**
  - Inherits authentication and Desktop Workstation Guard from `src/app/dashboard/layout.tsx`.
  - Controls: Period Selector (`Up to Date (All-Time + YTD)` + every available year such as `2026`, `2025`, `2024`, `2023`), Report View Switcher (**Executive Summary** vs **Full Report**), Print / PDF Report trigger, CSV Summary Export button, and Refresh button.
  - Visual presentation with DZF MUI theme (`navy`, `maroon`, `gold`), KPI cards, performance progress meters, interactive section breakdowns, Jan-Dec monthly trend matrix bars, and Top 10 Reading Students table.
- **Boss-Ready Print / PDF & CSV Pipeline (`src/components/stats/AnnualStatsPrintDialog.tsx`):**
  - Isolated hidden `<iframe>` A4 print renderer using `escapeHtml()` for all dynamic strings.
  - Supports **Executive Summary Report** (concise 1-2 page leadership brief with performance scorecard, headline KPIs, highlights, and Top 10 Reading Students) OR **Full Comprehensive Report** (all sections + Jan-Dec monthly breakdown + detailed tables), plus per-section checkboxes and zero-activity section toggle.
  - Includes official DZF letterhead, generation timestamp, cutoff date (`asOfDate`), report mode badge, and executive sign-off block (`Prepared By`).

## Out of scope

- Email/WhatsApp auto-sending workflows (staff download PDF via browser Print-to-PDF or CSV to share with leadership).
- Modifying `MonthlyActivity` recalculation logic or `/dashboard/leaderboard`.
- Exposing private staff task titles or patron sensitive guardian contact numbers inside public APIs or report tables.

## Build loop

- `workflow.stepReview: "feature"`, `workflow.checkpointCommits: "disabled"` (build all small steps cleanly on the feature branch, verify each with targeted checks, run final verification and audit gates before one work-level commit via `/complete`).

## Build steps

- [x] **Step 1: Annual & Up-to-Date Stats Backend Service & REST Endpoint**
  - Implement `src/lib/stats/annualStatsService.ts` with strict TypeScript DTOs, calendar year and `uptodate` cumulative bounds, prior-period delta computations, raw collection aggregations (with `Library.bookBarcode` filter, `Cataloging.patronsCheckedOutHistory` deduplication, `Inventory` date fallback, and `Cohort.attendance` support), institutional performance scorecards, and `getAnnualStats(options)`.
  - Implement authenticated `GET /api/stats/annual` supporting `?mode=year|uptodate&year=YYYY`.
  - **Done when:** TypeScript compiles cleanly (`npx tsc --noEmit`), and a read-only verification script against live MongoDB validates `mode=year&year=2026`, `mode=year&year=2025`, and `mode=uptodate` JSON responses without runtime errors.

- [x] **Step 2: AppShell Navigation & Annual Performance Stats Dashboard UI**
  - Update `src/components/layout/AppShell.tsx` to add the `annual-stats` nav item (`Annual Reports`) for both leadership and staff views.
  - Implement `src/app/dashboard/annual-stats/page.tsx` (SSR initial load for `2026` or current year) and `src/app/dashboard/annual-stats/AnnualStatsClient.tsx` with period switcher (`Up to Date` + individual years), **Executive Summary** vs **Full Report** toggle, performance scorecard cards, all 10 domain sections, monthly Jan-Dec breakdown bars, Top 10 Reading Students table, and safe CSV export.
  - **Done when:** `/dashboard/annual-stats` renders cleanly with `npx tsc --noEmit` and ESLint passing zero errors/warnings on new/modified files.

- [x] **Step 3: Boss-Ready Printable Summary & Full A4 Report Dialog**
  - Implement `src/components/stats/AnnualStatsPrintDialog.tsx` using the isolated hidden `<iframe>` A4 print pattern with `escapeHtml()` escaping on every dynamic string, **Executive Summary** vs **Full Comprehensive** print mode selector, section toggles, empty-section filter, DZF institutional letterhead, performance scorecard, monthly table, and sign-off block, wired into `AnnualStatsClient.tsx`.
  - **Done when:** Final `npm run lint`, `npx tsc --noEmit`, and `npm run build` succeed cleanly, and generated print HTML cleanly separates Summary and Full outputs without unescaped strings.

## Files / areas

- `src/lib/stats/annualStatsService.ts` (new)
- `src/app/api/stats/annual/route.ts` (new)
- `src/app/dashboard/annual-stats/page.tsx` (new)
- `src/app/dashboard/annual-stats/AnnualStatsClient.tsx` (new)
- `src/components/stats/AnnualStatsPrintDialog.tsx` (new)
- `src/components/layout/AppShell.tsx` (modified)
- `src/app/dashboard/annual-stats/loading.tsx` (new skeleton matching existing `dashboard/*/loading.tsx` pattern)

## Data / contracts

- `GET /api/stats/annual?mode=year|uptodate&year=2026`
  - Auth: `getSessionUser(req)` required (`401` if unauthenticated).
  - Query validation: `mode` defaults to `'year'` (`'year' | 'uptodate'`); `year` validates integer between `2020` and `currentYear + 2` (`400` on invalid value).
  - Response: `{ success: true, report: AnnualStatsReportDTO }`.

## Testing

- No project-wide unit test runner is declared in `AGENTS.md`.
- Verify Step 1 with a read-only MongoDB execution script checking `getAnnualStats({ mode: 'year', year: 2026 })`, `2025`, and `uptodate` metrics against known DB counts.
- Verify UI, navigation, CSV export, and A4 iframe print generation with `npx eslint` on changed files, `npx tsc --noEmit`, and `npm run build`.

## Notes for the AI

- Keep `coding-standards.md` strict rules in mind: zero `any` types, MUI `sx` only (no Tailwind), no em dashes (`U+2014`) in UI copy/comments/reports, avoid React Compiler `react-hooks/preserve-manual-memoization` lint errors (destructure/extract primitive dependencies cleanly rather than `[report?.foo]`).
- When reading `Attendance.classDate`, match UTC calendar bounds (`Date.UTC(year, 0, 1)` to `Date.UTC(year, 11, 31, 23, 59, 59, 999)`) because `normalizeClassDate` normalizes `classDate` to UTC midnight.
- Avoid staging unrelated CRLF-noisy files from Feature 45 in `git status`.


<!-- blueprint:completion {"schemaVersion":1,"specBytes":10953,"specSha256":"05af549b1ab8ec86395b9dbf8a7fd572192dc43953af17f827d1061f5c5bfe2c","branch":"refs/heads/feature/annual-and-up-to-date-performance-statistics-studio","head":"3d334754accd81fc11e3288bad9db63274a5e516","baseRef":"refs/heads/main","baseCommit":"3d334754accd81fc11e3288bad9db63274a5e516","sourceTree":"8f62c870a0377376432db3616d187ad90096ca81","absentOptional":[]} -->
