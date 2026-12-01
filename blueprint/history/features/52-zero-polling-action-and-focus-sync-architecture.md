# Feature: Zero-Polling Action & Focus Sync Architecture

**From build-plan:** feature 52
**Build attempt:** 1
**Status:** verified
**Branch:** `feature/zero-polling-action-and-focus-sync-architecture`

## Goal

Eliminate all background polling timers and persistent SSE serverless streams so DZF-ILAS sends backend requests only on initial mount, immediately after user actions/mutations, on explicit manual refresh/notification-bell triggers, or when returning to an active browser tab (with a 60-second cooldown), while deduplicating nested `AppShell` mounts across `/dashboard/*` routes.

## In scope

- **Shared Cooled Visibility & Focus Sync Hook:**
  - Add a lightweight reusable client hook (`src/lib/sync/useVisibilityFocusSync.ts`) using native browser `focus` and `visibilitychange` events gated by `document.visibilityState === 'visible'` and a `60,000` ms minimum cooldown between triggers (`Date.now() - lastRunAt >= 60000`), cleaning up listeners on unmount without any `setInterval`.
- **Retire Persistent SSE & Shell Polling (`AppShell.tsx` & `/api/stream`):**
  - Remove `EventSource('/api/stream')`, its `5s` `retryTimer` reconnect loops, `window.dispatchEvent('dzf:realtime')` / `fetchNavStats` realtime listeners, and `setInterval(fetchNotifications, 30000)` from `src/components/layout/AppShell.tsx`.
  - Guard all `AppShell` initial mount fetches (`fetchBroadcast`, `fetchNotifications`, `fetchNavStats`) behind `!isInsideShell && Boolean(user)` so nested or unauthenticated instances never fire duplicate network calls.
  - Refresh `AppShell` notifications on bell open (`handleOpenNotifications`), add an explicit Refresh icon button inside the Notifications Popover header, and wire `useVisibilityFocusSync` (`60s` cooldown) to sync notifications and active broadcast banners when staff return to the tab.
  - Replace the long-lived `ReadableStream` + `20s` keepalive interval in `src/app/api/stream/route.ts` with an immediate `410 Gone` JSON response so any stale pre-deploy browser tab closes immediately without holding a serverless worker open.
- **Remove Redundant Nested `<AppShell>` Wrappers Under `/dashboard/*`:**
  - Remove inner `<AppShell>` wrappers from child components/pages rendered inside `src/app/dashboard/layout.tsx` (preserving outer padding/layout alignment):
    - `src/app/dashboard/DashboardClient.tsx`
    - `src/app/dashboard/admin/AdminControlCenterClient.tsx`
    - `src/app/dashboard/attendance/AttendanceClient.tsx`
    - `src/app/dashboard/calendar/CalendarWorkspaceClient.tsx`
    - `src/app/dashboard/certificates/CertificateStudioClient.tsx`
    - `src/app/dashboard/cohorts/CohortClient.tsx`
    - `src/app/dashboard/competitions/reading/ReadingCompetitionDesk.tsx`
    - `src/app/dashboard/inventory/page.tsx`
    - `src/app/dashboard/leaderboard/LeaderboardClient.tsx`
    - `src/app/dashboard/patrons/page.tsx`
    - `src/app/dashboard/summaries/SummaryClient.tsx`
    - `src/app/dashboard/tasks/TasksWorkspaceClient.tsx`
    - `src/app/dashboard/transcomm/ArticleFormClient.tsx`
    - `src/app/dashboard/transcomm/TranscommManageClient.tsx`
  - Keep outer `<AppShell>` in `src/app/dashboard/layout.tsx` and keep auth-conditional `<AppShell>` in `src/app/public/transcomm/` (which renders outside `/dashboard/layout.tsx`).
- **Eliminate Remaining Client `setInterval` Timers & Tune MongoDB Heartbeat:**
  - `src/app/dashboard/tasks/TasksWorkspaceClient.tsx`: Remove `setInterval(fetchRemoteTasks, 15000)` and the `dzf:realtime` window listener; replace the `"Live Sync Active"` chip with an explicit manual **Refresh** button (with loading/disabled feedback) and wire `useVisibilityFocusSync` (`60s` cooldown, disabled while task modals/drawers are open).
  - `src/app/dashboard/admin/AdminControlCenterClient.tsx`: Remove `setInterval(..., 8000)` on `tabIndex === 3` (Operational Tasks tab); add an explicit **Refresh Tasks** action button and wire `useVisibilityFocusSync` (`60s` cooldown while `tabIndex === 3` and no task modal is open).
  - `src/components/admin/DailyActionsClient.tsx`: Remove `setInterval(..., 10000)` and the `Auto-Refresh (10s)` Switch toggle; retain mount/filter fetches, post-undo refresh, the manual **Refresh** button, and `useVisibilityFocusSync` (`60s` cooldown when `isSelectedDayToday`).
  - `src/app/public/(portal)/competitions/reading/result/ResultClient.tsx`: Remove the `1000` ms `setInterval` countdown, `autoRefresh` Play/Pause toggle, and `"Auto-Refresh: every Xs"` copy; keep SSR load, category-tab fetch, existing manual **Refresh Now** button, and `useVisibilityFocusSync` (`60s` cooldown).
  - `src/lib/db.ts`: Increase `heartbeatFrequencyMS` from `10000` to `30000` ms.

## Out of scope

- Full-app bug fixes, security hardening, and operational desk UX items queued in **Feature 53** (TransComm XSS escaping, `Ctrl + K` Quick Lookup, Certificates dynamic cohorts, `SubmitSummaryModal` `?q=`, `BarcodeDetector`, toast/confirm dialog unification, etc.).
- Changing MongoDB schema collections, REST response envelopes, or deleting `src/lib/realtime/eventBus.ts` call sites inside `src/lib/admin/service.ts` / `src/app/api/admin/tasks/[id]/route.ts`.

## Build loop

- Normal reviewed flow (`workflow.stepReview: "feature"`, `workflow.checkpointCommits: "disabled"` in `blueprint/config.json`).
- Quality gates in `blueprint/config.json`: `manual` for `audit`, `independentReview`, `check`, and `tryGuide`.

## Build steps

- [x] **Step 1: Add Cooled Focus-Sync Hook, Retire SSE & Shell Polling, and Deduplicate Nested `<AppShell>` Wrappers**
  - Create `src/lib/sync/useVisibilityFocusSync.ts` enforcing a strict `60,000` ms cooldown on `focus` and `visibilitychange` (only when `document.visibilityState === 'visible'`) with zero timers and clean listener teardown.
  - Update `src/components/layout/AppShell.tsx` to remove `EventSource('/api/stream')`, `5s` retries, `dzf:realtime` / `fetchNavStats` realtime listeners, and `setInterval(fetchNotifications, 30000)`; gate mount fetches by `!isInsideShell && Boolean(user)`; add a manual Refresh button inside the Notifications Popover; and attach `useVisibilityFocusSync` for notifications and active broadcasts.
  - Update `src/app/api/stream/route.ts` to return `410 Gone` immediately with zero open stream or `setInterval`, and remove redundant nested `<AppShell>` wrappers from the 14 `/dashboard/*` child pages/clients while preserving page spacing.
  - **Done when:** `npx tsc --noEmit` and targeted `npx eslint` pass, zero `EventSource` or `setInterval` calls remain in `AppShell.tsx` or `api/stream/route.ts`, and `/dashboard/*` child views render cleanly inside the single layout `AppShell`.

- [x] **Step 2: Remove Remaining Feature `setInterval` Timers, Add Manual/Focus Sync & Tune `db.ts`**
  - Update `src/app/dashboard/tasks/TasksWorkspaceClient.tsx` (`15s` timer + `dzf:realtime` removed; manual Refresh button + `60s`-cooled focus sync added), `src/app/dashboard/admin/AdminControlCenterClient.tsx` (`8s` timer removed; Refresh Tasks button + `60s`-cooled focus sync when `tabIndex === 3`), `src/components/admin/DailyActionsClient.tsx` (`10s` timer + Auto-Refresh Switch removed; existing Refresh button + `60s`-cooled focus sync for today), and `src/app/public/(portal)/competitions/reading/result/ResultClient.tsx` (`1s` countdown timer + Pause/Resume Auto-Refresh toggle removed; existing Refresh Now button + `60s`-cooled focus sync).
  - Update `heartbeatFrequencyMS` from `10000` to `30000` in `src/lib/db.ts`.
  - Confirm via repo-wide search across `src/` that zero `setInterval` or `EventSource` client polling loops remain anywhere in the codebase.
  - **Done when:** `npx next typegen`, `npx tsc --noEmit`, targeted `npx eslint`, and `npm run build` pass cleanly with zero `setInterval` or `EventSource` occurrences in `src/`.

## Files / areas

- `src/lib/sync/useVisibilityFocusSync.ts` (new shared focus/visibility cooldown hook)
- `src/components/layout/AppShell.tsx`
- `src/app/api/stream/route.ts`
- `src/app/dashboard/DashboardClient.tsx`, `admin/AdminControlCenterClient.tsx`, `attendance/AttendanceClient.tsx`, `calendar/CalendarWorkspaceClient.tsx`, `certificates/CertificateStudioClient.tsx`, `cohorts/CohortClient.tsx`, `competitions/reading/ReadingCompetitionDesk.tsx`, `inventory/page.tsx`, `leaderboard/LeaderboardClient.tsx`, `patrons/page.tsx`, `summaries/SummaryClient.tsx`, `tasks/TasksWorkspaceClient.tsx`, `transcomm/ArticleFormClient.tsx`, `transcomm/TranscommManageClient.tsx`
- `src/components/admin/DailyActionsClient.tsx`
- `src/app/public/(portal)/competitions/reading/result/ResultClient.tsx`
- `src/lib/db.ts`

## Data / contracts

- `useVisibilityFocusSync(callback, { enabled?: boolean, cooldownMs?: number })`: default `cooldownMs = 60000`, triggers only on `focus` or `visibilitychange` when `document.visibilityState === 'visible'` and elapsed time since last sync execution `>= cooldownMs`.
- `GET /api/stream`: returns HTTP `410` (`{ success: false, error: 'Realtime stream retired; use action or focus refresh' }`) with zero persistent stream or timer.
- `src/lib/db.ts`: `heartbeatFrequencyMS: 30000` (existing `maxPoolSize: 10`, timeouts, and singleton cache preserved).

## Testing

- No automated unit or browser test runner is currently configured in `AGENTS.md`.
- Verify via `npx next typegen`, `npx tsc --noEmit`, targeted `npx eslint` (`0` errors/warnings on touched files), `npm run build` (`exit 0`), and a repo-wide search confirming `0` `setInterval` / `EventSource` calls remain in `src/`.
- Manual verification path: load `/dashboard` and switch across `/dashboard/tasks`, `/dashboard/cohorts`, and `/dashboard/admin` with DevTools Network open; confirm zero `/api/stream` requests, zero periodic requests while idle, immediate refresh on explicit **Refresh** / bell click or mutation, and single throttled sync when switching tabs after >= 60s.

## Notes for the AI

- Keep `AppShellContext` check inside `AppShell.tsx` as defense-in-depth, AND ensure all `useEffect` hooks early-return when `isInsideShell || !user` so no unauthenticated `/public/transcomm` mount fires staff shell fetches.
- Verify spacing/padding (`p: { xs: 2, md: ... }`) on every page where `<AppShell>` is removed so outer padding stays consistent with `DashboardLayout`'s `<AppShell>`.
- Note baseline `npm run lint` across untouched `src/` currently has 1 pre-existing error (`src/app/global-error.tsx:106`) and 3 pre-existing warnings; verify all Feature 52 touched files pass targeted `npx eslint` with 0 errors and 0 warnings.
- Zero em dashes (`U+2014`) in UI labels, helper text, comments, or responses.


<!-- blueprint:completion {"schemaVersion":1,"specBytes":10628,"specSha256":"fa3a3354cf458ff66a3665e9d3178ea84dc86e78ed3d0c1026c5b07c9cf0c281","branch":"refs/heads/feature/zero-polling-action-and-focus-sync-architecture","head":"ad5ce789f7d1a82714cc5152c768cb4728d0c897","baseRef":"refs/heads/main","baseCommit":"ad5ce789f7d1a82714cc5152c768cb4728d0c897","sourceTree":"57f63a9e7a24fb3b9a3137510ddf1a1bf8e2160c","absentOptional":[]} -->
