# Fix: Literacy and Student Attendance Breakdown in Annual Stats

**Type:** Fix
**Status:** verified
**Branch:** fix/literacy-and-student-attendance-breakdown-in-annual-stats

## The problem

`/dashboard/annual-stats` and its printable reports currently surface only an aggregate attendance headline number in Summary view and a basic `classType` count table in Full view. They do not break down **Literacy Attendance** cleanly across scanner literacy classes and Cohort Academy literacy sessions (`Cohort.attendance`), nor do they provide a **Student Attendance Breakdown** showing individual student attendance counts, class/grade totals, cohort batch attendance rates, and program attendance history in the UI, CSV export, or Summary/Full PDF prints.

## The fix

Extend `AnnualStatsReportDTO` in `src/lib/stats/annualStatsService.ts`, `AnnualStatsClient.tsx`, and `AnnualStatsPrintDialog.tsx` to aggregate and render complete Literacy Attendance and Student Attendance Breakdown metrics:
- Aggregate per-student attendance across both `Attendance` (`literacy`, `library`, `cohort`, `reading_club`, `book_discussion`, `workshop`, `other`) and `Cohort.attendance` (`attended: true/false`), joined with `Patron` identity/school/class metadata.
- Add `attendance.literacySummary`, `attendance.cohortBatchBreakdown`, `attendance.byStudentClassGrade`, and `attendance.studentBreakdown` (top 250 attending students + total unique attending students).
- Render a dedicated **Literacy Class & Student Attendance Breakdown** section in **Summary** view (and Summary PDF), and add a searchable, filterable **Student Attendance Breakdown** table plus per-session, per-cohort-batch, and per-grade tables in **Full** view, **Full** PDF print, and **CSV** export.

## Build steps

- [x] **Step 1: Extend Attendance Aggregations in `annualStatsService.ts`**
  - Add `literacySummary`, `cohortBatchBreakdown`, `byStudentClassGrade`, and `studentBreakdown` to `AnnualStatsReportDTO` and compute them from `Attendance`, `Cohort`, `CohortGroup`, and `Patron`.
  - **Done when:** `npx tsc --noEmit` passes and live MongoDB check confirms student attendance breakdown for `2025` (including `Attendance` literacy scans), `2024`/`2023` (cohort attendance marks), `2026`, and `uptodate`.

- [x] **Step 2: Surface Literacy & Student Attendance in UI, Print Dialog & CSV Export**
  - Update `AnnualStatsClient.tsx` (Summary + Full views + CSV export) and `AnnualStatsPrintDialog.tsx` (Summary + Full A4 PDF sections) to display literacy session breakdown, cohort batch attendance, student grade breakdown, and per-student attendance ledger with clean HTML/CSV escaping.
  - **Done when:** `npx tsc --noEmit`, targeted `npx eslint`, and `npm run build` succeed with zero errors or warnings.

## Verify

- Run `npx tsc --noEmit`, `npx eslint`, live MongoDB check script, and `npm run build`.
- Confirm `/dashboard/annual-stats` shows Literacy Attendance & Student Attendance Breakdown in both Summary and Full views and inside `AnnualStatsPrintDialog`.


<!-- blueprint:completion {"schemaVersion":1,"specBytes":3028,"specSha256":"24a2e16e53174dc1f471a3db26b4b56ad30a1e18068771f1e692ff5b7dbd4d24","branch":"refs/heads/fix/literacy-and-student-attendance-breakdown-in-annual-stats","head":"f4e944eb899a09163871eb16ac8b24c201cf40a4","baseRef":"refs/heads/main","baseCommit":"f4e944eb899a09163871eb16ac8b24c201cf40a4","sourceTree":"9089fd6a61c89897ecb1f1fd85cccc7ad584e342","absentOptional":[]} -->
