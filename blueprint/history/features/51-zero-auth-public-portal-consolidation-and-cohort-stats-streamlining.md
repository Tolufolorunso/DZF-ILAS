# Feature: Zero-Auth Public Portal Consolidation and Cohort Stats Streamlining

**From build-plan:** feature 51
**Build attempt:** 1
**Branch:** feature/zero-auth-public-portal-consolidation-and-cohort-stats-streamlining
**Status:** verified

## Goal

Consolidate all unauthenticated public-facing pages under `src/app/public/` (`/public`, `/public/[page]`, `/public/transcomm*`, `/public/certificates/verify/[code]`, `/public/competitions/reading/result`) with backward-compatible redirects and route-group SEO isolation, while streamlining noisy cohort/system stats (leaving laptop pairing untouched), merging duplicate Annual Stats cohort tables, and unifying the Cohort Attendance % formula across Cohorts, Annual Stats, and Public Stats.

## In scope

- **Route Consolidation Under `src/app/public/`:**
  - Introduce route group `src/app/public/(portal)/` housing the Planning Portal layout (`noindex, nofollow`), zero-auth `/public` portal directory (`src/app/public/(portal)/page.tsx` listing live enabled pages + public tools), `/public/[page]` (`stats`, `legacy-cohorts`, custom admin pages), `/public/certificates/verify/[code]`, and `/public/competitions/reading/result`.
  - Migrate `/transcomm` and `/transcomm/[slug]` into sibling `src/app/public/transcomm/` (preserving `robots: { index: true, follow: true }` and its dedicated header without inheriting `(portal)/layout.tsx`'s Planning chrome or `noindex`).
  - Add clean redirects in `next.config.ts` from `/transcomm`, `/transcomm/:slug` (ordered safely after `/transcomm/manage` -> `/dashboard/transcomm`), `/certificates/verify/:path*`, and `/competitions/reading/result` to `/public/...`.
  - Update internal links and redirects across `AppShell.tsx`, `PublicPlanningLayout`, `public/error.tsx`, `KnowledgeHubClient.tsx`, `ArticleReaderClient.tsx`, `ArticleCard.tsx`, `TranscommPublicHeader.tsx`, `TranscommManageClient.tsx`, `ArticleFormClient.tsx`, `dashboard/transcomm/**`, `CertificateStudioClient.tsx`, `ReadingCompetitionDesk.tsx`, `ResultClient.tsx`, `DesktopWorkstationSplash.tsx`, and `MobileWebAccessGovernanceCard.tsx`.
  - Update `src/middleware.ts` (`PUBLIC_PATHS` and `X-Robots-Tag` exemption for `/public/transcomm*`), `src/app/robots.ts` (allowing `/public/transcomm` and `/public/transcomm/` plus legacy `/transcomm` alias), and `RESERVED_SLUGS` in `src/lib/public/publicStatsService.ts` (reserving `transcomm`, `certificates`, `competitions`).
- **Cohort & Public Stats Streamlining (Laptop Pairing Untouched):**
  - Merge `attendance.cohortBatchBreakdown` and `cohortsAndCertificates.batchBreakdown` in `src/lib/stats/annualStatsService.ts`, `src/app/dashboard/annual-stats/AnnualStatsClient.tsx`, and `src/components/stats/AnnualStatsPrintDialog.tsx` into one unified Cohort Batch Summary table.
  - Standardize Cohort Attendance % (`presentMarks / (presentMarks + absentMarks)`) in `src/lib/cohorts/service.ts` (`calculateCohortStats`, `getCohortsOverviewData`) to match `annualStatsService.ts` and `publicStatsService.ts`.
  - Trim internal DB plumbing counters (`libraryBranchDocsCount`, `legacyRegistrationsCollectionCount`, `presetsTotal`, `notificationsTotal`, `auditLogsTotal`, `dailyActionsUndone`, `tasksPrivate`, `monthlyActivityTotal`) from `PublicWholeAppTotals` and executive snapshot tiles in `PublicPageClient.tsx`.
  - Reconcile `weeklyLiteracySection` chips and rows in `src/lib/public/publicStatsService.ts` and `src/components/public/PublicCohortsAndLiteracySections.tsx` so summary metrics match displayed literacy sessions consistently.

## Out of scope

- Modifying or removing Cohort Laptop Pairing (`assignedLaptop` `1-15`, 2-student capacity, or `/dashboard/cohorts` laptop grid).
- Full-app bug fixes and staff workspace ergonomics queued in Feature 52 (TransComm XSS escaping, `Ctrl + K` search, `SubmitSummaryModal` `?q=`, Certificates dynamic Cohort dropdown, etc.).
- Replacing `DashboardClient.tsx` / `AppShell.tsx` / `GET /api/public/stats` internal staff stats endpoint.

## Build loop

- Normal reviewed flow (`workflow.stepReview: "feature"`, `workflow.checkpointCommits: "disabled"`).
- Note: Changes touch `src/middleware.ts` and public route exposure (`qualityGates.regular.independentReview: "when-sensitive"` applies before `/complete`).

## Build steps

- [x] **Step 1: Isolate Public SEO Route Groups & Consolidate Unauthenticated Pages Under `src/app/public/`**
  - Refactor `src/app/public/(portal)/` (`layout.tsx`, `page.tsx` public directory, `[page]/`, `loading.tsx`, `error.tsx`) and relocate `transcomm`, `certificates/verify/[code]`, and `competitions/reading/result` under `src/app/public/`.
  - Configure `next.config.ts` legacy redirects (preserving `/transcomm/manage`), update `src/middleware.ts` (`X-Robots-Tag` exemption on `/public/transcomm*`), `src/app/robots.ts`, all internal `<Link>`/`redirect()` references, and `RESERVED_SLUGS` in `src/lib/public/publicStatsService.ts`.
  - **Done when:** `npx tsc --noEmit` passes, old routes cleanly redirect to `/public/...`, `/public/transcomm*` renders without Planning header or `noindex`, and `RESERVED_SLUGS` rejects `transcomm`, `certificates`, and `competitions`.

- [x] **Step 2: Unify Cohort Attendance % Formula & Merge Duplicate Annual Stats Cohort Tables**
  - Standardize `calculateCohortStats` and `getCohortsOverviewData` in `src/lib/cohorts/service.ts` to compute `presentMarks / (presentMarks + absentMarks)` without altering laptop pairing (`assignedLaptop`).
  - Merge `attendance.cohortBatchBreakdown` and `cohortsAndCertificates.batchBreakdown` in `src/lib/stats/annualStatsService.ts`, `src/app/dashboard/annual-stats/AnnualStatsClient.tsx`, and `src/components/stats/AnnualStatsPrintDialog.tsx` into one unified Cohort Batch Summary table.
  - **Done when:** `npx tsc --noEmit` passes and Cohort Attendance % and single-table Cohort summaries match across Cohorts, Annual Stats UI, and A4 Print views.

- [x] **Step 3: Trim Internal DB Plumbing Counters & Reconcile Weekly Literacy Breakdown on `/public/stats`**
  - Remove internal plumbing counters (`libraryBranchDocsCount`, `legacyRegistrationsCollectionCount`, `presetsTotal`, `notificationsTotal`, `auditLogsTotal`, `dailyActionsUndone`, `tasksPrivate`, `monthlyActivityTotal`) from `PublicWholeAppTotals` in `src/lib/public/publicStatsService.ts` and update `PublicPageClient.tsx` executive snapshot tiles.
  - Reconcile `weeklyLiteracySection` in `src/lib/public/publicStatsService.ts` and `PublicCohortsAndLiteracySections.tsx` so summary chips match literacy session rows (excluding `library` facility scans from literacy chips/totals).
  - **Done when:** `npx tsc --noEmit`, targeted `npx eslint`, and `npm run build` succeed cleanly with zero errors or warnings.

## Files / areas

- `src/app/public/**` (route group `(portal)/`, `transcomm/**`, `certificates/verify/[code]/`, `competitions/reading/result/`)
- `src/app/transcomm/**`, `src/app/certificates/verify/**`, `src/app/competitions/reading/result/**` (removed/redirected via `next.config.ts`)
- `next.config.ts`, `src/middleware.ts`, `src/app/robots.ts`
- `src/components/transcomm/**`, `src/components/common/DesktopWorkstationSplash.tsx`, `src/components/admin/MobileWebAccessGovernanceCard.tsx`, `src/components/layout/AppShell.tsx`
- `src/app/dashboard/transcomm/**`, `src/app/dashboard/certificates/CertificateStudioClient.tsx`, `src/app/dashboard/competitions/reading/ReadingCompetitionDesk.tsx`
- `src/lib/cohorts/service.ts`
- `src/lib/stats/annualStatsService.ts`, `src/app/dashboard/annual-stats/AnnualStatsClient.tsx`, `src/components/stats/AnnualStatsPrintDialog.tsx`
- `src/lib/public/publicStatsService.ts`, `src/components/public/PublicPageClient.tsx`, `src/components/public/PublicCohortsAndLiteracySections.tsx`

## Data / contracts

- `src/app/public/(portal)/layout.tsx`: `robots: { index: false, follow: false }` (Planning portal chrome).
- `src/app/public/transcomm/layout.tsx`: `robots: { index: true, follow: true }` (TransComm chrome).
- `RESERVED_SLUGS` in `src/lib/public/publicStatsService.ts`: includes `'api'`, `'admin'`, `'login'`, `'auth'`, `'dashboard'`, `'public'`, `'transcomm'`, `'certificates'`, `'competitions'`.
- `annualStatsService.ts` keeps `batchBreakdown` unified (leaving `laptopsAssignedCumulative` intact).

## Testing

- Verify `npx tsc --noEmit` (baseline verified passing prior to edits), targeted `npx eslint`, `npm run build` confirming all `/public/*` routes compile cleanly, and verify live MongoDB stats / cohort calculations via a temporary read-only script against `.env`.
- Note: Project currently has no configured automated unit or browser test runner (`AGENTS.md`).

## Notes for the AI

- Keep `assignedLaptop` and `/dashboard/cohorts` 15-laptop pairing untouched.
- Commit already-updated planning files (`blueprint/project-plan.md`, `blueprint/build-plan.md`, `blueprint/context/project-overview.md`) cleanly with Feature 51 or keep changes strictly scoped without touching unrelated LF/CRLF files.
- Zero em dashes (`U+2014`) in UI copy, print templates, or docs.


<!-- blueprint:completion {"schemaVersion":1,"specBytes":9065,"specSha256":"98be0f1b5abde23ba65cd7f36f223e7fded6de8c621b2479bd96ba6c7bef3ca4","branch":"refs/heads/feature/zero-auth-public-portal-consolidation-and-cohort-stats-streamlining","head":"07092b5ed6c0341211a116e7bd8736f9537f42b1","baseRef":"refs/heads/main","baseCommit":"07092b5ed6c0341211a116e7bd8736f9537f42b1","sourceTree":"2142221e0058898dc9a4958e79b9b892b49cd584","absentOptional":[]} -->
