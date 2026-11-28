# Findings

> **Generated file.** The findings ledger: review findings raised by `/audit`
> against the work in progress, each with a durable ID, severity (P0-P3), and
> status. `/implement` marks repaired findings `fixed`, a later `/audit` pass
> moves them to `closed`, and `/complete` refuses to merge while any P0 or P1
> finding is `open` or `fixed`, then archives resolved findings with the work
> and resets this file.

### F-07 [P2] open - Create, edit, and delete dialog errors render behind open modal overlay

**File:** src/components/admin/PublicPagesGovernanceCard.tsx:540-626
**Found:** 2026-11-28 by /audit (scope: current; lens: quality)
**Why it matters:** `handleCreateSubmit` (lines 540-544), `handleEditSubmit` (lines 593-597), and `handleConfirmDelete` (lines 622-626) report failed `fetch` responses (`400`, `409`, `500`) via `setFeedback(...)`, which renders only inside the parent `<Card>` at lines 726-734 behind the active MUI `<Dialog>` backdrop. When an admin enters an invalid slug (such as a trailing hyphen produced by the sanitizer at line 213, a reserved slug, or a duplicate slug), the dialog remains open with no visible error inside the modal.
**Suggested fix:** Store a modal-scoped error string (cleared on dialog open/close and submit) and render an `<Alert severity="error">` inside `<DialogContent>` of the Create, Edit, and Delete dialogs (`lines 928, 969, 1008`).
**Resolution:**

### F-08 [P2] fixed - Non-atomic ensureDefaultPublicPages seeding risks duplicate-key errors under concurrent cold starts

**File:** src/lib/public/publicStatsService.ts:628-690
**Found:** 2026-11-28 by /audit (scope: current; lens: performance)
**Why it matters:** `ensureDefaultPublicPages()` executes sequential `findOne` checks followed by `PublicPageConfig.create()` on every config read/write and `getPublicPagePayload()` call. Under concurrent cold-start requests (such as parallel unauthenticated `/public/[page]` traffic once exposed in Feature 50) before `'stats'` or `'legacy-cohorts'` exist, simultaneous calls can race into `create()` and fail with an unhandled MongoDB `E11000` duplicate-key error on `slug`.
**Suggested fix:** Replace the `findOne` plus `create` pairs with atomic `PublicPageConfig.updateOne({ slug }, { $setOnInsert: { ... } }, { upsert: true })` and short-circuit repeated seeding checks once confirmed in a warm process.
**Resolution:** Replaced check-then-insert seeding in `ensureDefaultPublicPages()` (`src/lib/public/publicStatsService.ts`) with atomic `PublicPageConfig.updateOne({ slug }, { $setOnInsert: ... }, { upsert: true })` calls and memoized `defaultPagesSeedPromise` across warm requests.

### F-09 [P3] fixed - Unreachable nested branch in cohortsSection and unbounded visitor year parameter

**File:** src/lib/public/publicStatsService.ts:1435-1441
**Found:** 2026-11-28 by /audit (scope: current; lens: quality)
**Why it matters:** Inside `if (c.isRemoved && ...)` at lines 1435-1441, `if (!c.isRemoved) continue;` (line 1436) is unreachable and the nested `continue` checks repeat the enclosing condition. Separately, `getPublicPagePayload()` (`lines 860-863`) accepts any integer `options.year` when `allowVisitorPeriodSwitch` is enabled without clamping to `[2020, currentYear + 2]`, so extreme visitor-supplied integers could produce invalid `Date` bounds.
**Suggested fix:** Simplify lines 1435-1441 into a single flat guard and clamp or validate `options.year` against `[2020, currentYear + 2]`.
**Resolution:** Flattened the `c.isRemoved` guard in `cohortsSection` and bounded both `config.defaultYear` fallback and `options.year` to `[2020, currentYear + 2]` inside `getPublicPagePayload()`.
