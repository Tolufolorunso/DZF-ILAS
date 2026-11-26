# Feature: Unique Books Borrowed KPI & Top 10 Students by Borrowing and Summary Points

**From build-plan:** feature 46
**Build attempt:** 1
**Branch:** feature/unique-books-borrowed-kpi-top-10-students-by-borrowing-and-summary-points
**Status:** verified

## Goal

Enhance `/dashboard/circulations` (Borrowing Statistics tab and executive report exports) to distinguish total checkout volume ("Loans Issued") from the count of distinct cataloged titles borrowed ("Unique Books Borrowed"), and provide a standalone, modular **Top 10 Students by Borrowing & Summary Points** analytics panel supporting both Calendar Year (Jan-Dec) and active period filtering, completely independent of `/dashboard/leaderboard`.

## In scope

- **Distinct Books Borrowed Metric (`uniqueBooksBorrowed`):**
  - Extend `GET /api/circulations/analytics` (`src/app/api/circulations/analytics/route.ts`) to compute `summary.uniqueBooksBorrowed` by counting distinct cataloged books (`bookId || bookBarcode || bookTitle`) present in `checkoutsInPeriod` while keeping `summary.totalCheckouts` ("Loans Issued") intact.
  - Update `CirculationAnalyticsData` and `BorrowingStatisticsStudio` (`src/components/circulations/BorrowingStatisticsStudio.tsx`) to display a dedicated **Unique Books Borrowed** `DZFStatCard` alongside the unchanged **Loans Issued** KPI card (arranged cleanly in a 6-card KPI grid).
  - Update `CirculationReportVectorDocument` (`src/components/circulations/CirculationReportVectorDocument.tsx`) so A4 PDF, PNG, and SVG executive exports include the **UNIQUE BOOKS** KPI card alongside **LOANS ISSUED**.
- **Top 10 Students Reading & Summary Points Backend (`src/lib/circulations/topReadingStudents.ts` & `GET /api/circulations/top-reading-students`):**
  - Implement server-side aggregation returning the top 10 students (`Patron.patronType === 'student'`, active/non-deleted) ranked strictly by combined book borrowing return points (`Library` returns + deduplicated `Cataloging.patronsCheckedOutHistory` returns inside the window) and approved book summary points (`BookSummary` with `status: 'approved'` reviewed/submitted inside the window).
  - Support `mode: 'calendar_year' | 'period'`:
    - `calendar_year`: full Jan 1 00:00:00 through Dec 31 23:59:59.999 of the requested `year` (default current year; bounded valid integers `2000-2100`).
    - `period`: explicit `startDate` / `endDate` window matching the Borrowing Statistics filter (defaulting to current 1-month or all-time bounds).
  - Return student identity (name, barcode, classGrade, schoolName), `borrowingPoints`, `summaryPoints`, `totalPoints` (`borrowingPoints + summaryPoints`), `booksReturnedCount`, `uniqueBooksCount`, `summariesApprovedCount`, and available calendar years for selection.
  - Enforce authentication via `getSessionUser(req)` (401 JSON when unauthenticated) and strict input validation (400 JSON for invalid `year`, `mode`, or dates).
- **Modular UI Card (`src/components/circulations/TopReadingStudentsCard.tsx`):**
  - Self-contained client component rendered at the bottom of `BorrowingStatisticsStudio` under `/dashboard/circulations` (Borrowing Statistics tab), decoupled so it can be moved to another screen cleanly without touching Leaderboard code.
  - Provides mode toggle between **Calendar Year (Jan-Dec)** (with Year dropdown) and **Match Borrowing Period** (synced with the active `BorrowingStatisticsStudio` horizon), Refresh trigger, Podium/Rank highlights (`#1`-`#10`), loading state, error/retry Alert, and empty state (`DZFEmptyState`).

## Out of scope

- Modifying `/dashboard/leaderboard`, `MonthlyActivity` scoring formulas, or `recalculateMonthlyRanks`.
- Counting attendance points, competition scores, or weighted `activityScore` toward the Top 10 Student Reading ranking.
- Moving the card out of `/dashboard/circulations` right now (built modularly so a future move is trivial).
- Multi-page PDF/SVG export expansion solely for the Top 10 table unless already compact on A4.

## Build loop

- Step review cadence: `feature` (one consolidated review packet after all steps).
- Checkpoint commits: `disabled`.

## Build steps

- [x] 1. **Add `uniqueBooksBorrowed` to Analytics API, KPI Grid & Report Export** - Update `src/app/api/circulations/analytics/route.ts` to compute `uniqueBooksBorrowed` across `checkoutsInPeriod`; update `CirculationAnalyticsData`, the 6-card KPI row in `BorrowingStatisticsStudio.tsx` (keeping "Loans Issued" intact and adding "Unique Books Borrowed"), and the 6-card KPI header row in `CirculationReportVectorDocument.tsx`. Done when `npx tsc --noEmit` passes and both values are distinct when a book is borrowed multiple times.
- [x] 2. **Build Top 10 Students Reading & Summary Points Service & REST Endpoint** - Create `src/lib/circulations/topReadingStudents.ts` and `src/app/api/circulations/top-reading-students/route.ts` aggregating `Library` + deduplicated `Cataloging` return points and approved `BookSummary` points filtered strictly to `patronType === 'student'`, supporting both `calendar_year` (Jan-Dec) and `period` modes with auth & validation guards. Done when `npx tsc --noEmit` passes and endpoint tests/checks verify valid/invalid parameters and ranking math.
- [x] 3. **Create Modular `TopReadingStudentsCard` & Integrate into Borrowing Statistics Tab** - Build `src/components/circulations/TopReadingStudentsCard.tsx` (with Calendar Year selector, Match Selected Period toggle, point breakdown columns, loading/error/empty states) and mount it cleanly inside `src/components/circulations/BorrowingStatisticsStudio.tsx` (and export via `src/components/index.ts` if appropriate). Done when `/dashboard/circulations` Borrowing Statistics renders the card cleanly and switching modes/years fetches the updated Top 10.
- [x] 4. **Full Verification Pass & Lint Check on Touched Files** - Run `npx eslint` on all touched/created files, `npx tsc --noEmit`, and `npm run build`, verifying zero errors in modified files and clean production compilation across all routes.

## Files / areas

- `src/app/api/circulations/analytics/route.ts` - Compute and return `summary.uniqueBooksBorrowed`.
- `src/components/circulations/BorrowingStatisticsStudio.tsx` - Display `Unique Books Borrowed` KPI alongside `Loans Issued` and render `TopReadingStudentsCard`.
- `src/components/circulations/CirculationReportVectorDocument.tsx` - Include `Unique Books Borrowed` card in PDF/PNG/SVG report layout.
- `src/lib/circulations/topReadingStudents.ts` - Modular service aggregating student borrowing + summary points for Jan-Dec or custom periods.
- `src/app/api/circulations/top-reading-students/route.ts` - Staff-authenticated GET endpoint with validation.
- `src/components/circulations/TopReadingStudentsCard.tsx` - Standalone, easily relocatable Top 10 Students component.

## Data / contracts

- **`GET /api/circulations/analytics` Response Addition:**
  - `data.summary.totalCheckouts: number` (existing checkout count - Loans Issued)
  - `data.summary.uniqueBooksBorrowed: number` (new distinct book count in period)
- **`GET /api/circulations/top-reading-students` Query Contract:**
  - `mode`: `'calendar_year' | 'period'` (default `'calendar_year'`)
  - `year`: integer `2000..2100` (used when `mode === 'calendar_year'`, defaults to current year)
  - `startDate`, `endDate`: ISO strings (used when `mode === 'period'`)
  - `limit`: optional integer `1..50` (default `10`)
- **`GET /api/circulations/top-reading-students` Response Contract:**
  - `200`: `{ success: true, data: { mode, year, fromDate, toDate, availableYears: number[], totalStudentsWithPoints: number, students: TopReadingStudentDTO[] } }`
  - `400`: `{ success: false, error: string }` (invalid year/dates/mode)
  - `401`: `{ success: false, error: string }` (unauthenticated)
- **`TopReadingStudentDTO`:**
  - `{ rank: number, patronId: string, patronBarcode: string, fullName: string, classGrade: string, schoolName: string, borrowingPoints: number, summaryPoints: number, totalPoints: number, booksReturnedCount: number, uniqueBooksCount: number, summariesApprovedCount: number }`

## Testing

- TypeScript check: `npx tsc --noEmit` across the repository.
- Targeted ESLint: `npx eslint` on all touched/created files.
- Production build: `npm run build` confirming App Router route compilation.
- Logic/runtime verification (node / `npx tsx --env-file=.env` or script check):
  - Verify `uniqueBooksBorrowed` deduplication vs `totalCheckouts` count.
  - Verify `getTopReadingStudents` filters strictly to students, sums only borrowing return points + approved summary points (excluding attendance points), respects Jan-Dec calendar year vs arbitrary date windows, and handles zero-activity periods cleanly.

## Notes for the AI

- Keep `TopReadingStudentsCard.tsx` strictly self-contained (accepting only optional `periodWindow` props for optional sync with `BorrowingStatisticsStudio`) so relocating it to another page later takes one import move.
- Deduplicate `Library` and `Cataloging.patronsCheckedOutHistory` using the same proximity rule as `analytics/route.ts` so historical migrated loans never double-count points.
- Preserve existing `Loans Issued` KPI label and count (`totalCheckouts`) unchanged as explicitly requested.
- Avoid em dashes (`U+2014`) in code comments and documentation per `coding-standards.md`.


<!-- blueprint:completion {"schemaVersion":1,"specBytes":9347,"specSha256":"39defd0f9ffaec301278d837ffaf4764e540c391a67b8912f40d271aa6f3dc96","branch":"refs/heads/feature/unique-books-borrowed-kpi-top-10-students-by-borrowing-and-summary-points","head":"aab733ccafa5bc93df3cd8e636c670aae2a769fb","baseRef":"refs/heads/main","baseCommit":"aab733ccafa5bc93df3cd8e636c670aae2a769fb","sourceTree":"28ff3e9a3346e6939f16a764c1e15de10158656d","absentOptional":[]} -->
