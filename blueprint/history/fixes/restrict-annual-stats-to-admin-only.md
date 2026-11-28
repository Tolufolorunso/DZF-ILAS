# Fix: Restrict Annual Stats to Admin Only

**Type:** Fix
**Status:** verified
**Branch:** fix/restrict-annual-stats-to-admin-only

## The problem

`/dashboard/annual-stats`, `/api/stats/annual`, and the `Annual & Performance Stats` navigation item in `AppShell.tsx` are currently visible and accessible to all authenticated staff roles instead of strictly `admin` (`user.role === 'admin'`).

## The fix

Restrict visibility and access to `/dashboard/annual-stats` and `/api/stats/annual` strictly to `role === 'admin'`:
- Move `annual-stats` in `src/components/layout/AppShell.tsx` out of `workspaceItems` and into `systemItems` guarded strictly by `userRole === 'admin'`.
- Enforce `user.role === 'admin'` in `src/app/dashboard/annual-stats/page.tsx` before calling `getAnnualStats()`, rendering the DZF `Access Restricted` screen when a non-`admin` staff member visits the URL directly.
- Enforce `auth.role === 'admin'` in `GET /api/stats/annual` (`src/app/api/stats/annual/route.ts`), returning HTTP `403` for non-`admin` users.

## Build steps

- [x] **Step 1: Restrict `AppShell`, `/dashboard/annual-stats`, and `/api/stats/annual` strictly to `admin`**
  - Update `src/components/layout/AppShell.tsx`, `src/app/dashboard/annual-stats/page.tsx`, and `src/app/api/stats/annual/route.ts` to enforce `role === 'admin'`.
  - **Done when:** `npx tsc --noEmit`, targeted `npx eslint`, and `npm run build` succeed cleanly and non-`admin` roles are blocked on UI nav, SSR route, and REST API.

## Verify

- Run `npx tsc --noEmit`, `npx eslint`, and `npm run build`.
- Inspect `AppShell.tsx`, `src/app/dashboard/annual-stats/page.tsx`, and `src/app/api/stats/annual/route.ts` to verify strict `admin` enforcement across all three layers.


<!-- blueprint:completion {"schemaVersion":1,"specBytes":1736,"specSha256":"b82957a0d899996e9de3b1de12bcdba8a87ad564e2ad4416fb626edb570cb3f6","branch":"refs/heads/fix/restrict-annual-stats-to-admin-only","head":"f88716e4fd1037f16c9a3f88b964f0b8fd89a956","baseRef":"refs/heads/main","baseCommit":"f88716e4fd1037f16c9a3f88b964f0b8fd89a956","sourceTree":"e0632eb6c8839e33070b2348fe6ed27f7f28cfcf","absentOptional":[]} -->
