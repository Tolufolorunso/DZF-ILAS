# Feature: PublicPageConfig Model, Strictly Admin-Only Public Pages Governance Studio & 100% App Stats Engine

**From build-plan:** feature 49
**Build attempt:** 1
**Branch:** feature/publicpageconfig-model-strictly-admin-only-public-pages-governance-studio-100-app-stats-engine
**Status:** verified

## Goal

Create the `PublicPageConfig` configuration layer, the 100% database transparency and PII-redacted stats/records engine across all 25 collections (including hidden, soft-deleted, inactive, removed cohort, revoked, undone, archived, and legacy `doherty-cohort-1`/`doherty-cohort-2`/`outOfClass`/`itdregistrations` records), and the strictly `admin`-only management studio in `/dashboard/admin` to control every public page under `/public/[page]`.

## In scope

- **Database Schema & Model (`src/models/PublicPageConfig.ts` & `src/models/index.ts`):**
  - Store `slug` (unique lowercase kebab-case), `title`, `subtitle`, `enabled`, `isBuiltIn`, `defaultMode` (`'all_time' | 'year'`), `defaultYear`, `allowVisitorPeriodSwitch`, `layoutMode` (`'summary' | 'full' | 'both'`), per-module `sections` toggles (`executiveKpis`, `patrons`, `hiddenPatrons`, `cohorts`, `removedCohortStudents`, `legacyCohorts`, `weeklyLiteracy`, `catalogAndInventory`, `circulation`, `summariesAndTopReaders`, `certificates`, `competitions`, `transcommAndEvents`, `staffAndGovernance`), `hiddenRecordFlags` (`includeDeletedPatrons`, `includeInactivePatrons`, `includeRemovedCohortStudents`, `includeInactiveCohortStudents`, `includeLegacyCohorts`, `includeRevokedCertificates`, `includeArchivedTasks`, `includeUndoneDailyActions`, `includeLegacyItdRegistrations`), `showAggregateStats`, `showIndividualRecords`, `updatedBy`, `createdAt`, `updatedAt`.
- **100% Database Stats & Strict PII-Stripping Service (`src/lib/public/publicStatsService.ts`):**
  - Seed built-in pages `'stats'` and `'legacy-cohorts'` automatically via `ensureDefaultPublicPages()`.
  - Admin CRUD helpers (`listPublicPageConfigs`, `getPublicPageConfigBySlug`, `createPublicPageConfig`, `updatePublicPageConfig`, `deletePublicPageConfig`) with audit logging (`SYSTEM_SETTINGS_UPDATE`).
  - Implement `getPublicPagePayload(slug, options?)` aggregating all 25 collections (including legacy `itdregistrations` and `registrations` counts, unregistered cohort batches, soft-deleted/inactive patrons, `isRemoved: true`/inactive cohort students, weekly literacy sessions, undone daily actions, archived/private task counts, catalog/inventory/holds/certificates/competitions/transcomm/events) strictly filtered by `config.sections`, `config.hiddenRecordFlags`, and `config.showIndividualRecords`.
  - **Hard PII Redaction Invariant:** Never query or serialize passwords/hashes, phone numbers (`Patron.phoneNumber`, `User.phone`), guardian contacts/addresses (`Patron.parentInfo`), street/employer addresses, staff birthdates, API keys, or private task titles/comments (`Task.isPrivate`). Only safe operational fields (name, barcode, grade/class, school name, active/deleted/removed status flags, attendance, loans, cohorts) are included when `showIndividualRecords` is enabled.
- **Strictly Admin-Only REST APIs (`src/app/api/admin/public-pages/route.ts` & `[slug]/route.ts`):**
  - Enforce `user.role === 'admin'` (`401` when unauthenticated, `403` for non-`admin` roles including `asst_admin`, `ima`, `country_manager`, and general staff).
  - Validate slugs, modes, layout options, and booleans strictly before persisting.
- **Strictly Admin-Only Governance UI (`src/components/admin/PublicPagesGovernanceCard.tsx` & `AdminControlCenterClient.tsx`):**
  - Render Tab 8 (`Public Pages Control`) inside `/dashboard/admin` strictly when `user.role === 'admin'`.
  - Support creating custom slug pages, toggling `enabled` status live, editing sections, hidden-record flags, period defaults, and `showAggregateStats` / `showIndividualRecords` checkboxes, copying `/public/<slug>` links, and deleting non-built-in custom pages.

## Out of scope

- Rendering the zero-auth `/public/[page]` frontend pages and whitelisting `/public` in `src/middleware.ts` (delivered cleanly in Feature 50 right after Feature 49 merges).

## Build loop

- Continuous Mode (`workflow.stepReview` prompts disabled).
- `qualityGates.continuous.independentReview` is `when-sensitive` (applies cleanly after final verification before `/complete`).

## Build steps

- [x] **Step 1: Create `PublicPageConfig` Mongoose Model and Export**
  - Create `src/models/PublicPageConfig.ts` and export it in `src/models/index.ts`.
  - **Done when:** `npx tsc --noEmit` compiles cleanly with typed `IPublicPageConfig`, `IPublicPageSections`, and `IPublicPageHiddenFlags`.

- [x] **Step 2: Build `publicStatsService.ts` (CRUD, Seeded Built-ins, 25-Collection Aggregator & PII Redaction)**
  - Implement `src/lib/public/publicStatsService.ts` supporting Admin config CRUD, default built-ins (`stats`, `legacy-cohorts`), complete 25-collection coverage, config-driven visibility filtering, weekly literacy classes, and strict PII field exclusion.
  - **Done when:** `npx tsc --noEmit` passes and a live MongoDB verification script proves `'stats'` and `'legacy-cohorts'` seed cleanly, hidden records toggle accurately, and zero phone/email/address/password fields exist in serialized output.

- [x] **Step 3: Implement Strictly Admin-Only Public Pages APIs & Admin Control Studio UI**
  - Create `src/app/api/admin/public-pages/route.ts` and `src/app/api/admin/public-pages/[slug]/route.ts` enforcing `user.role === 'admin'`.
  - Build `src/components/admin/PublicPagesGovernanceCard.tsx`, export in `src/components/admin/index.ts`, and mount as a strictly `admin`-only tab in `src/app/dashboard/admin/AdminControlCenterClient.tsx`.
  - **Done when:** `npx tsc --noEmit`, targeted `npx eslint`, and `npm run build` succeed with zero errors or warnings.

## Files / areas

- `src/models/PublicPageConfig.ts` (new)
- `src/models/index.ts` (modified)
- `src/lib/public/publicStatsService.ts` (new)
- `src/lib/circulations/topReadingStudents.ts` (modified - strict dotted DB subdocument projection)
- `src/app/api/admin/public-pages/route.ts` (new)
- `src/app/api/admin/public-pages/[slug]/route.ts` (new)
- `src/components/admin/PublicPagesGovernanceCard.tsx` (new)
- `src/components/admin/index.ts` (modified)
- `src/app/dashboard/admin/AdminControlCenterClient.tsx` (modified)

## Data / contracts

- `GET /api/admin/public-pages` -> `{ success: true, pages: PublicPageConfigDTO[] }` (`401`/`403` for non-`admin`)
- `POST /api/admin/public-pages` -> creates custom page (`409` on duplicate slug, `400` on invalid slug/title)
- `PATCH /api/admin/public-pages/[slug]` -> updates sections, hidden flags, granularity, enabled toggle
- `DELETE /api/admin/public-pages/[slug]` -> deletes custom page (`400` if `isBuiltIn`)

## Testing

- Verify `npx tsc --noEmit`, targeted `npx eslint`, live MongoDB script testing `getPublicPagePayload('stats')`, `getPublicPagePayload('legacy-cohorts')`, disabled-page `null` behavior, and recursive key check confirming zero `phone`/`phoneNumber`/`email`/`parentInfo`/`password` leaks, plus `npm run build`.

## Notes for the AI

- Keep server projections strict (`select(...)`) at DB level AND strip before returning DTOs so no accidental PII leak can happen.
- No em dashes (`U+2014`) in UI copy, comments, or docs.


<!-- blueprint:completion {"schemaVersion":1,"specBytes":7351,"specSha256":"ba360f074e248c9e8036e6b3358f3cb073e669f86bde736978b740e49895a2cf","branch":"refs/heads/feature/publicpageconfig-model-strictly-admin-only-public-pages-governance-studio-100-app-stats-engine","head":"f43c4f2fbb4ab20826a66c594cb4283e431dd220","baseRef":"refs/heads/main","baseCommit":"d02538c47bd767fc524c2a76b219eb191f79bedf","sourceTree":"6e1069ac5a5fe2b696d893e3356c0169d3e824bf","absentOptional":[]} -->

## Findings

### 49/F-01 [P1] closed - Mongoose subdocument spread corrupts sections and hiddenRecordFlags on create, update, and DTO mapping

**File:** src/lib/public/publicStatsService.ts:418-437
**Found:** 2026-11-28 by /audit independent current (scope: current; lens: quality)
**Why it matters:** `mapConfigDoc` (lines 375-382) and `updatePublicPageConfig` (lines 550-563) spread hydrated Mongoose subdocuments (`...(doc.sections || {})`, `...existing.sections`, `...(doc.hiddenRecordFlags || {})`, `...existing.hiddenRecordFlags`) onto plain objects. In `mongoose@9.10.4`, schema booleans on a subdocument live on getters/`_doc` rather than own enumerable keys, while own enumerable keys are `$__parent`, `$basePath`, `$__`, and `_doc`. Consequently, partial `PATCH` updates silently reset other saved `false` flags back to `true` in MongoDB, and `POST`/`PATCH` responses serialize all section/hidden flags as `true` plus 4 truthy Mongoose internal objects (causing `PublicPagesGovernanceCard.tsx` lines 761-768 to display `18/14 sections, 13/9 hidden flags` and corrupt saved toggles on the next UI edit).
**Suggested fix:** Extract plain objects via `.toObject()` (or pick only known keys from `DEFAULT_SECTIONS` / `DEFAULT_HIDDEN_FLAGS`) inside both `mapConfigDoc` and `updatePublicPageConfig` before object spreading.
**Resolution:** Closed on 2026-11-28 by /audit (scope: current). Re-examined `pickBooleanFlags` (`src/lib/public/publicStatsService.ts:418-437`) and call sites in `mapConfigDoc` (`612-613`), `createPublicPageConfig` (`734-735`), and `updatePublicPageConfig` (`789-796`); verified `.toObject()` unwrapping and strict allowlisted key copying with zero subdocument spreads remaining.

### 49/F-02 [P1] closed - getPublicPagePayload ignores showAggregateStats and executiveKpis and conflates sibling section toggles

**File:** src/lib/public/publicStatsService.ts:881-883
**Found:** 2026-11-28 by /audit independent current (scope: current; lens: security)
**Why it matters:** `config.showAggregateStats` is never checked in `getPublicPagePayload()` (lines 605-1630), so disabling "Show Aggregate Counts & Charts" still computes and returns `wholeAppTotals` and every section's aggregate counts. `wholeAppTotals` is also populated unconditionally when `config.sections.executiveKpis` is `false`. Additionally, `patrons` vs `hiddenPatrons`, `cohorts` vs `removedCohortStudents` vs `legacyCohorts`, and `certificates` vs `competitions` share combined `||` guards that populate and return all sibling arrays/aggregates even when an admin disables one (for example, `hiddenPatrons: false` with `patrons: true` still returns up to 500 deleted/inactive patron rows in `patronsSection.hiddenRows`).
**Suggested fix:** Gate `wholeAppTotals` behind `config.showAggregateStats && config.sections.executiveKpis`, omit aggregate stats/breakdowns when `showAggregateStats` is `false`, and gate `rows` vs `hiddenRows`, `studentRows` vs `removedStudentRows` vs `legacyBatchStudentRows`/`legacyItdRows`, and certificate vs competition fields strictly on their individual section flags.
**Resolution:** Closed on 2026-11-28 by /audit (scope: current). Confirmed `wholeAppTotals` is gated by `needExecKpis` (`needAgg && config.sections.executiveKpis`, lines `883, 1230`), section `aggregates` are omitted when `showAggregateStats` is `false`, and sibling sections (`patronsSection`, `cohortsSection`, `certificatesAndCompetitionsSection`) independently filter rows and sub-objects.

### 49/F-03 [P2] closed - Public payload exposes admin updatedBy username and DB queries over-select subdocuments containing PII

**File:** src/lib/public/publicStatsService.ts:622-626
**Found:** 2026-11-28 by /audit independent current (scope: current; lens: security)
**Why it matters:** `getPublicPagePayload()` embeds `PublicPageConfigDTO` (line 908), which includes `updatedBy` (the admin login username from lines 385, 500, 564), exposing an internal admin username to future unauthenticated `/public/[page]` consumers. In addition, `publicStatsService.ts` line 676 selects the full `patronsCheckedOutHistory` subdocument array (which carries `contactNumber` and `fullname` in `Cataloging.ts:87-89`) and line 692 selects full `attendance` (carrying `markedBy`), while `src/lib/circulations/topReadingStudents.ts:102,284` selects full `patronsCheckedOutHistory` and full `studentSchoolInfo` (`schoolPhoneNumber`, `schoolEmail`, `schoolAddress`, `headOfSchool`). While none of those PII fields are serialized in the returned DTOs today, loading them into server memory weakens the strict DB-level projection boundary required by the spec.
**Suggested fix:** Omit `updatedBy` (or redact to boolean/timestamp) in the public config view returned by `getPublicPagePayload()`, and narrow `.select(...)` to dotted subfields (`patronsCheckedOutHistory.checkedOutAt patronsCheckedOutHistory.dueDate patronsCheckedOutHistory.returnedAt`, `attendance.date attendance.week attendance.attended`, `studentSchoolInfo.schoolName studentSchoolInfo.currentClass`).
**Resolution:** Closed on 2026-11-28 by /audit (scope: current). Confirmed `toPublicSafeConfig` (`src/lib/public/publicStatsService.ts:622-626`) strips `updatedBy` from `getPublicPagePayload().config`, and verified strict dotted `.select(...)` projections in `src/lib/public/publicStatsService.ts:944-1024` and `src/lib/circulations/topReadingStudents.ts:102,284`.

### 49/F-04 [P2] closed - Admin public-pages API routes silently coerce invalid inputs and lack malformed JSON / DB error status handling

**File:** src/app/api/admin/public-pages/route.ts:70-96
**Found:** 2026-11-28 by /audit independent current (scope: current; lens: quality)
**Why it matters:** Both `POST /api/admin/public-pages` and `PATCH /api/admin/public-pages/[slug]` (`route.ts:65,106`) call `await req.json()` without guarding `SyntaxError` or `null`/non-object JSON bodies (returning HTTP 500 on malformed JSON or `null`). In `POST`, invalid `defaultMode`, `layoutMode`, `defaultYear`, or non-boolean/array `sections` and `hiddenRecordFlags` values (`typeof [] === 'object'`) are silently coerced to defaults instead of returning HTTP 400, and `createPublicPageConfig` (`publicStatsService.ts:472`) normalizes arbitrary characters via `toSlug` rather than rejecting invalid slugs. In `PATCH`, the `catch` block returns HTTP 400 unconditionally even for internal 500 database errors.
**Suggested fix:** Parse JSON safely (400 on malformed/non-object body), validate enum values, year bounds (`2020..currentYear+2`), slug regex (`/^[a-z0-9]+(?:-[a-z0-9]+)*$/`), and boolean maps strictly before calling the service, and preserve 500 status for unexpected errors in `PATCH`.
**Resolution:** Closed on 2026-11-28 by /audit (scope: current). Verified `validatePublicPageInput` and `assertStrictSlug` (`src/lib/public/publicStatsService.ts:439-598`) plus safe `req.json()` `400`/`409`/`500` handling in `src/app/api/admin/public-pages/route.ts:70-96` and `src/app/api/admin/public-pages/[slug]/route.ts:68-96`.

### 49/F-05 [P2] closed - Unconditional full-collection loads, O(N*M) loan deduplication, and silent row truncation in getPublicPagePayload

**File:** src/lib/public/publicStatsService.ts:885-906
**Found:** 2026-11-28 by /audit independent current (scope: current; lens: performance)
**Why it matters:** `getPublicPagePayload()` loads full `.find({}).lean()` result sets across operational collections even when those sections are disabled (such as `legacy-cohorts`), duplicates `Library`/`Cataloging`/`BookSummary`/`Patron` queries when calling `getTopReadingStudents()`, and performs a nested `O(N_hist * N_loans)` `.some()` scan over `loanDedup` (lines 874-878). Row tables are also silently sliced (`rows.slice(0, 300)`, `hiddenRows.slice(0, 500)`, `studentRows.slice(0, 500)`, etc. at lines 1037-1038, 1212-1215) without returning truncation metadata when live counts exceed the cap (670+ patrons).
**Suggested fix:** Use `countDocuments` for disabled sections, index `loanDedup` in a `Map<string, number[]>` by `bookBarcode`, and surface `rowsTruncated` / `totalRowsAvailable` flags when capping serialized arrays.
**Resolution:** Closed on 2026-11-28 by /audit (scope: current). Confirmed conditional query flags (`lines 885-906`), `loanDedupMap` indexing by `bookBarcode` (`lines 1145-1204`), and `total*Available` / `*Truncated` metadata across `patronsSection`, `cohortsSection`, and `weeklyLiteracySection`.

### 49/F-06 [P3] closed - Duplicate schema index on slug, year-mode mismatch in staffAndGovernanceSection, and nested button inside anchor

**File:** src/models/PublicPageConfig.ts:96-103
**Found:** 2026-11-28 by /audit independent current (scope: current; lens: quality)
**Why it matters:** `PublicPageConfigSchema` declares both `unique: true` and `index: true` on `slug` (`src/models/PublicPageConfig.ts:99,103`), creating a duplicate Mongoose index definition. Additionally, `staffAndGovernanceSection` (`src/lib/public/publicStatsService.ts:1573-1627`) ignores `effectiveMode === 'year'` / `toDate` cutoff unlike other sections, and `src/components/admin/PublicPagesGovernanceCard.tsx:877-886` nests `<IconButton>` (`<button>`) inside `<a>`.
**Suggested fix:** Remove `index: true` on `slug` where `unique: true` already creates the index, apply `toDate`/`fromDate` consistency if desired in `staffAndGovernanceSection`, and replace `<a ...><IconButton>` with `<IconButton component="a" href=... target="_blank" rel="noopener noreferrer">`.
**Resolution:** Closed on 2026-11-28 by /audit (scope: current). Verified single `unique: true` index on `slug` in `src/models/PublicPageConfig.ts:96-103`, year-window filtering in `staffAndGovernanceSection` (`src/lib/public/publicStatsService.ts:1011-1015,2009-2094`), and `<IconButton component="a" ...>` in `src/components/admin/PublicPagesGovernanceCard.tsx:877-885`.
