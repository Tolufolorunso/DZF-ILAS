# Feature: Weekly Literacy Class Breakdown & Annual Stats Attendance Refinement

**From build-plan:** feature 48
**Build attempt:** 1
**Branch:** feature/weekly-literacy-class-breakdown-and-annual-stats-attendance-refinement
**Status:** verified

## Goal

Update `/dashboard/annual-stats` (and its Summary/Full PDF & CSV exports) to hide the **Top 10 Attending Students (Literacy & Library)** table and replace it with a clear **Weekly Literacy Class Breakdown** showing how weekly literacy classes look (`Week #`, `Session Date`, `Cohort Batch / Session Name`, `Present`, `Absent`, `Total Marked`, `Attendance %`), while preserving strict `user.role === 'admin'` access control.

## In scope

- **Backend Weekly Literacy Class Aggregation (`src/lib/stats/annualStatsService.ts`):**
  - Add `attendance.weeklySummary` (`totalSessions`, `totalPresentMarks`, `totalAbsentMarks`, `averagePresentPerSession`, `averageAttendanceRate`, `peakSession`) and `attendance.weeklyClasses` (`WeeklyLiteracyClassRow[]`) to `AnnualStatsReportDTO`.
  - Aggregate embedded `Cohort.attendance` records grouped by `(cohortType, week, YYYY-MM-DD)` using `CohortGroup` display names, plus scanner `Attendance` sessions (`literacy`, `cohort`, `reading_club`, `book_discussion`, `workshop`) grouped by `(className, classType, YYYY-MM-DD)`, sorted chronologically (`date` asc, `weekNumber` asc).
- **Dashboard UI Update (`src/app/dashboard/annual-stats/AnnualStatsClient.tsx`):**
  - Remove the **Top 10 Attending Students (Literacy & Library)** panel in the Summary Literacy section and replace it with **Weekly Literacy Class Breakdown** (weekly summary callouts + `Week`, `Date`, `Program / Cohort`, `Present`, `Absent`, `Total`, `Rate %` table).
  - Add an interactive **Weekly Literacy Class Schedule** filter (filter by cohort batch/program) in Full Report mode and export weekly rows cleanly in CSV (`escapeCsvCell`).
  - Keep `byStudentClassGrade` and the Full Report searchable `Student Attendance Breakdown` ledger intact.
- **Printable Report Dialog Update (`src/components/stats/AnnualStatsPrintDialog.tsx`):**
  - Remove `Top 10 Attending Students (Literacy & Library)` from generated Summary/Full print output and replace it with **Weekly Literacy Class Breakdown** (latest/representative weekly rows in Summary; full weekly schedule up to 120 rows in Full Report) with `escapeHtml()` escaping on every dynamic string.
- **Included Plan Refresh:** Include approved Phase 24 updates in `blueprint/project-plan.md`, `blueprint/build-plan.md`, and `blueprint/context/project-overview.md` updated before Continuous Mode started.

## Out of scope

- Removing `topReadingStudents` (`Top 10 Reading & Summary Students`, which tracks book borrowing + summary points).
- Modifying `/dashboard/annual-stats` strict `user.role === 'admin'` RBAC guard.
- Implementing `/public/[page]` or `PublicPageConfig` (belongs to Features 49 and 50).

## Build loop

- Continuous Mode (`workflow.stepReview` prompts suppressed; self-review per step, final Verify pass, continuous gates, and local squash-merge per feature).

## Build steps

- [x] **Step 1: Aggregate Weekly Literacy Class Schedule in `annualStatsService.ts`**
  - Add `WeeklyLiteracyClassRow` and `weeklySummary` / `weeklyClasses` to `AnnualStatsReportDTO` and compute weekly metrics from `Cohort.attendance` and `Attendance`.
  - **Done when:** `npx tsc --noEmit` passes and live MongoDB check confirms `weeklyClasses` count (`63`+ historical cohort sessions + `2025` literacy sessions) with accurate present/absent/rate calculations.

- [x] **Step 2: Replace Top 10 Attending Students with Weekly Literacy Breakdown in UI, Print Dialog & CSV**
  - Update `AnnualStatsClient.tsx` and `AnnualStatsPrintDialog.tsx` to hide `Top 10 Attending Students (Literacy & Library)` and display `Weekly Literacy Class Breakdown` cleanly across Summary, Full, Print, and CSV views.
  - **Done when:** `npx tsc --noEmit`, targeted `npx eslint`, and `npm run build` pass with zero errors and zero warnings.

## Files / areas

- `src/lib/stats/annualStatsService.ts`
- `src/app/dashboard/annual-stats/AnnualStatsClient.tsx`
- `src/components/stats/AnnualStatsPrintDialog.tsx`
- `blueprint/project-plan.md`, `blueprint/build-plan.md`, `blueprint/context/project-overview.md` (plan/overview refresh included with first continuous feature)

## Data / contracts

- Extends `GET /api/stats/annual` `report.attendance` payload (additive backwards-compatible fields `weeklySummary` and `weeklyClasses`) while maintaining `401` unauthenticated and `403` non-`admin` enforcement.

## Testing

- No repo unit test runner is declared in `AGENTS.md`.
- Run `npx tsc --noEmit`, targeted `npx eslint`, live MongoDB check (`verify-weekly-48.ts`), and `npm run build`.

## Notes for the AI

- Strictly avoid em dashes (`U+2014`) in UI text, print HTML, and docs.
- Escape all program/cohort names inside print HTML (`escapeHtml`) and CSV (`escapeCsvCell`).


<!-- blueprint:completion {"schemaVersion":1,"specBytes":4958,"specSha256":"f71e3f012b9cf1b8d70270b5612920fcfac7de45a8a5e14459de2a5b483aa998","branch":"refs/heads/feature/weekly-literacy-class-breakdown-and-annual-stats-attendance-refinement","head":"23316634a2bb0927d8258f4a6a37009a16cd7957","baseRef":"refs/heads/main","baseCommit":"23316634a2bb0927d8258f4a6a37009a16cd7957","sourceTree":"e292f99fbfb76b3943cf92f42297bf3d4713c00c","absentOptional":[]} -->
