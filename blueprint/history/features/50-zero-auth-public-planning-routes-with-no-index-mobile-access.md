# Feature: Zero-Auth Public Planning Routes with No-Index & Mobile Access

**From build-plan:** feature 50
**Build attempt:** 1
**Status:** verified
**Branch:** `feature/zero-auth-public-planning-routes-with-no-index-mobile-access`

## Goal

Expose Admin-configured zero-authentication planning pages at `/public/[page]` (including built-in `/public/stats`, dedicated `/public/legacy-cohorts`, and any custom slug created in `/dashboard/admin`) plus a public read API (`GET /api/public/pages/[slug]`) that works seamlessly on mobile, tablet, and desktop while blocking search-engine indexing (`noindex, nofollow`) and strictly preserving PII redaction.

## In scope

- **Middleware & Public Read API (`src/middleware.ts`, `src/app/api/public/pages/[slug]/route.ts`, `src/lib/public/publicStatsService.ts`):**
  - Whitelist `/public` and `/api/public/pages` in `PUBLIC_PATHS` inside `src/middleware.ts`, and attach `X-Robots-Tag: noindex, nofollow` response headers on `/public` and `/api/public/pages` routes.
  - Implement `GET /api/public/pages/[slug]` accepting optional `mode` (`all_time` | `year`) and `year` (`2020..currentYear+2`) query parameters: validate inputs (`400` on invalid `mode` or `year`), invoke `getPublicPagePayload(slug, options)`, return `404` when the slug is missing/invalid or `enabled === false`, and return `200` with `{ success: true, payload }` and `Cache-Control: no-store` when active.
  - Harden `ensureDefaultPublicPages()` in `src/lib/public/publicStatsService.ts` with atomic `$setOnInsert` upserts (`updateOne(..., { upsert: true })`) and process-level warm caching so concurrent cold-start visitors cannot trigger `E11000` duplicate-key errors, and clamp/validate `options.year` to `[2020, currentYear + 2]`.
- **No-Index, Mobile-Open Public Layout & App Router Pages (`src/app/public/`):**
  - Create `src/app/public/layout.tsx` enforcing `robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false, noimageindex: true } }` (leaving `src/app/robots.ts` restricted to `/transcomm` only), rendering a clean standalone academic header/footer shell without the staff AppShell sidebar and without `DesktopWorkstationGuard` so phones, tablets, and desktops have full access.
  - Create `src/app/public/loading.tsx` (MUI Skeleton screen matching card/table geometry), `src/app/public/page.tsx` (redirecting `/public` to `/public/stats`), `src/app/public/[page]/not-found.tsx` (clean branded unavailable/disabled notice), and SSR `src/app/public/[page]/page.tsx` loading initial payload via `getPublicPagePayload(page, searchParams)` and calling `notFound()` when disabled or absent.
- **Public Planning & Legacy Cohorts Interactive Client (`src/components/public/PublicPageClient.tsx` & modular section views):**
  - Render dynamic DZF-branded header with `config.title`, `config.subtitle`, `meta.periodLabel`, server cut-off timestamp (`meta.asOfDate`), layout mode controls (`config.layoutMode`: `summary` | `full` | `both`), period switcher (`All-Time` vs `Year` dropdown when `config.allowVisitorPeriodSwitch` is `true`, fetching `GET /api/public/pages/[slug]`), and clean print button (`window.print()` with `@media print` styling).
  - Render domain sections strictly when present in `payload` (honoring `config.sections`, `config.hiddenRecordFlags`, `config.showAggregateStats`, and `config.showIndividualRecords`):
    - **100% App Executive KPIs (`wholeAppTotals`):** 25-collection overview cards including raw/active/inactive/deleted patrons, cohort active/inactive/removed counts, legacy `itdregistrations`/`registrations`, catalog, circulation, holds, attendance, summaries, certificates/revoked, competitions, TransComm, events, tasks/archived/private, requisitions, daily actions/undone, audit logs, presets, notifications, and staff counts.
    - **Patrons & Hidden Patrons (`patronsSection`):** Breakdown aggregates + searchable non-PII tables for active patrons and soft-deleted/inactive patrons (`isDeleted`, `active`) with truncation notice (`rowsTruncated` / `hiddenRowsTruncated`).
    - **Legacy & Active Cohorts (`cohortsSection`):** Dedicated highlight view for `/public/legacy-cohorts` and cohort-enabled pages showing batch cards (`doherty-cohort-1`, `doherty-cohort-2`, `outOfClass`, plus registered groups) and searchable non-PII tables for active cohort students, removed/inactive cohort learners (`isRemoved`, `active`, `removedAt`), legacy batch rosters, and legacy `itdregistrations` rows with truncation notices.
    - **Weekly Literacy Schedule (`weeklyLiteracySection`):** Summary KPIs, scanner breakdown, and filterable weekly class table (`Week #`, `Date`, `Program / Cohort`, `Source`, `Present`, `Absent`, `Total`, `%`) with truncation notice.
    - **Remaining Domain Modules:** Catalog & Inventory, Circulation & Top Borrowed Books, Book Summaries & Top 10 Reading Students, Certificates & Competitions, TransComm & Events, and redacted Staff & Governance counts.

## Out of scope

- Any public write/mutation endpoints, CSV/Excel exports of individual rows, or authentication bypasses into `/dashboard/*`.
- Modifying `/api/public/stats` (already used by the homepage and Android app) or `src/components/admin/PublicPagesGovernanceCard.tsx` (`F-07` admin dialog alert polish can be handled separately if needed).
- Allowing search engines to index `/public/*` (`src/app/robots.ts` must continue allowing only `/transcomm` and `/transcomm/`).

## Build loop

Build one small step at a time. Follow `workflow.stepReview` in `blueprint/config.json`: `feature` produces one review packet after all steps (`checkpointCommits` is `disabled`). `/complete` makes the final feature commit.

## Build steps

- [x] **Step 1 - Middleware Whitelist, Public Read API & Cold-Start Hardening**
  - Whitelist `/public` and `/api/public/pages` in `src/middleware.ts` (`PUBLIC_PATHS`) and set `X-Robots-Tag: noindex, nofollow` on those paths.
  - Create `src/app/api/public/pages/[slug]/route.ts` (`GET`) with strict `mode`/`year` validation (`400`), `404` for missing or disabled pages, and `200` JSON envelope (`{ success: true, payload }`).
  - Update `ensureDefaultPublicPages()` in `src/lib/public/publicStatsService.ts` to use atomic `$setOnInsert` upserts with warm-process memoization (`F-08`) and clamp/validate `options.year` inside `getPublicPagePayload()` (`F-09`).
  - *Done when:* `npx tsc --noEmit` passes and `GET /api/public/pages/stats` and `GET /api/public/pages/legacy-cohorts` return `200` without auth, invalid `mode`/`year` returns `400`, unknown/disabled slugs return `404`, and `findings.md` marks `F-08` and `F-09` `fixed` (if resolved).

- [x] **Step 2 - No-Index Mobile-Open Layout, Skeleton Loader & SSR `/public/[page]` Route**
  - Create `src/app/public/layout.tsx` (`robots: { index: false, follow: false, nocache: true }`, standalone shell without AppShell or `DesktopWorkstationGuard`), `src/app/public/loading.tsx` (MUI Skeleton), `src/app/public/page.tsx` (redirects to `/public/stats`), and `src/app/public/[page]/not-found.tsx`.
  - Create `src/app/public/[page]/page.tsx` (`dynamic = 'force-dynamic'`) reading `page` param and `mode`/`year` searchParams, calling `getPublicPagePayload()`, returning `notFound()` when `null`, and rendering the initial payload cleanly.
  - *Done when:* `npx tsc --noEmit` and `npm run build` succeed, `/public/stats` and `/public/legacy-cohorts` SSR without auth and include `<meta name="robots" content="noindex, nofollow">` without `DesktopWorkstationGuard`, and `src/app/robots.ts` remains unchanged.

- [x] **Step 3 - Responsive Public Planning & Legacy Cohorts Studio UI (`PublicPageClient.tsx`)**
  - Build `src/components/public/PublicPageClient.tsx` (and clean domain subcomponents under `src/components/public/` as needed) supporting mobile + desktop responsive grids, Summary/Full/Both layout mode rendering, visitor period switching (when allowed), search/filter controls across non-PII patron/cohort/legacy/weekly tables, explicit truncation banners (`total*Available` vs shown), empty states, loading/error states on period switch, and clean print layout (`@media print`).
  - Verify zero PII keys (`phone`, `phoneNumber`, `email`, `parentInfo`, `password`, `updatedBy`, `markedBy`) exist in serialized `/api/public/pages/[slug]` payloads and zero em dashes (`U+2014`) appear in UI text.
  - *Done when:* `npx tsc --noEmit`, targeted `npx eslint` on all touched files, and `npm run build` pass with zero errors or warnings, and live HTTP/UI verification confirms `/public/stats`, `/public/legacy-cohorts`, a disabled page (`404`), mobile viewport layout, and period switching work without auth.

## Files / areas

- `src/middleware.ts` (modified - `PUBLIC_PATHS` + `X-Robots-Tag`)
- `src/lib/public/publicStatsService.ts` (modified - atomic `ensureDefaultPublicPages` upsert + `options.year` bounds)
- `src/app/api/public/pages/[slug]/route.ts` (new)
- `src/app/public/layout.tsx` (new)
- `src/app/public/loading.tsx` (new)
- `src/app/public/page.tsx` (new)
- `src/app/public/[page]/page.tsx` (new)
- `src/app/public/[page]/not-found.tsx` (new)
- `src/components/public/PublicPageClient.tsx` (new, plus focused section helpers if split)

## Data / contracts

- `GET /api/public/pages/[slug]?mode=all_time|year&year=YYYY` (zero-auth, `PUBLIC_PATHS`):
  - `200`: `{ success: true, payload: PublicPagePayloadDTO }` (`Cache-Control: no-store`, `X-Robots-Tag: noindex, nofollow`)
  - `400`: `{ success: false, error: string }` (invalid `mode` or non-integer/out-of-range `year` outside `2020..currentYear+2`)
  - `404`: `{ success: false, error: string }` (slug missing, invalid slug format, or `config.enabled === false`)
  - `500`: `{ success: false, error: string }` (unexpected server/DB failure without stack traces)
- **Privacy & Redaction Invariant:** Never bypass `getPublicPagePayload()`; never query or expose `phoneNumber`, `phone`, `email`, `parentInfo`, `employerInfo`, `address`, `password`, `updatedBy`, `markedBy`, or private task text; render all dynamic text through standard React JSX (no `dangerouslySetInnerHTML`).
- **SEO & Device Policy Invariant:** `/public/*` is `noindex, nofollow` in both metadata and `robots.ts` disallow, and must remain open on mobile/tablet browsers (never wrapped in `DesktopWorkstationGuard`).

## Testing

- No automated unit or browser test runner is configured in `AGENTS.md` or `package.json`.
- Verify each step with `npx tsc --noEmit`, targeted `npx eslint`, and `npm run build` (Step 2/3), plus live HTTP checks (`GET /public/stats`, `GET /public/legacy-cohorts`, `GET /api/public/pages/stats`, disabled slug -> `404`, invalid query -> `400`, zero PII key scan) and responsive mobile/desktop inspection during `/check` or manual verification.

## Notes for the AI

- Keep `src/app/robots.ts` strictly allowing only `/transcomm` and `/transcomm/`.
- Keep the public shell lightweight and readable on 375px mobile screens as well as desktop and A4 print (`overflowX: 'auto'` on wide tables).
- Avoid em dashes (`U+2014`) in UI copy, comments, and docs.


<!-- blueprint:completion {"schemaVersion":1,"specBytes":11079,"specSha256":"2abae5490fcb86c6a9e3d04b9d5c8a79a551c81de3493464fdb3d602342e1b59","branch":"refs/heads/feature/zero-auth-public-planning-routes-with-no-index-mobile-access","head":"c8cc5ba92d48dcb3e0699dbd3fb6151013d4d5f2","baseRef":"refs/heads/main","baseCommit":"c8cc5ba92d48dcb3e0699dbd3fb6151013d4d5f2","sourceTree":"37765aeb50059275ad9456c2f561c6f386750d37","absentOptional":[]} -->
