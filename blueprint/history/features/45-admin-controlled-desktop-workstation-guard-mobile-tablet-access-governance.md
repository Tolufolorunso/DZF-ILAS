# Feature 45: Admin-Controlled Desktop Workstation Guard & Mobile/Tablet Access Governance

**From build-plan:** feature 45  
**Build attempt:** 1  
**Branch:** feature/admin-controlled-desktop-workstation-guard-mobile-tablet-access-governance  
**Status:** verified

## Goal

Implement a dynamic, administrator-controlled workstation device guard that restricts internal staff workspaces (`/dashboard/*`) and authentication routes (`/auth/*`) from mobile phones and tablets by default, while keeping public knowledge-sharing routes (`/transcomm/*`), landing page (`/`), and REST API endpoints (`/api/*`) accessible across all devices.

## In scope

- **SystemSetting Schema & DTO Extension:** Add `allowMobileWebAccess: boolean` (default: `false`) to `src/models/SystemSetting.ts` and `ISystemSettingsDTO` in `src/lib/admin/types.ts`.
- **Admin Service Methods:** Add `updateMobileAccessPolicy` to `src/lib/admin/service.ts` with tamper-evident audit logging (`SYSTEM_SETTINGS_UPDATE`).
- **Admin REST API Route:** Create `src/app/api/admin/settings/mobile-access/route.ts` with `GET` and `PATCH` methods protected by administrator RBAC.
- **Administrative Governance Card:** Build `src/components/admin/MobileWebAccessGovernanceCard.tsx` and integrate it into `/dashboard/admin` under Tab 3 ("Controls & Governance") showing live status badge (`DESKTOP WORKSTATIONS ONLY` vs. `MOBILE & TABLET ACCESS PERMITTED`), device warning context, and toggle switch with confirmation dialog.
- **Device Detection Engine:** Implement `src/lib/device/detect.ts` checking server-side User-Agent headers (identifying smartphones and tablets: iOS/iPadOS, Android phones/tablets, BlackBerry, Windows Mobile, touch tablets) and responsive client-side viewport/touch detection.
- **Branded "Desktop Workstation Required" Splash Screen:** Create `src/components/common/DesktopWorkstationSplash.tsx` with DZF Maroon/Navy/Gold styling, workstation monitor icon, institutional explanation, link to public TransComm articles, and a retry/refresh button.
- **Route Enforcement Integration:** Integrate workstation device verification into staff workspaces (`src/app/dashboard/layout.tsx`) and authentication routes (`src/app/auth/layout.tsx`).
- **Exemptions:** Guarantee complete accessibility for public routes (`/`, `/transcomm/*`) and all backend REST APIs (`/api/*`).

## Out of scope

- Blocking native mobile app API traffic (`/api/*`).
- Blocking public readers on mobile browsers (`/transcomm/*`, `/`).
- Hardcoded IP address whitelisting or geofencing.

## Build loop

- Step review cadence: `feature` (one consolidated review packet after all steps).
- Checkpoint commits: `disabled`.

## Build steps

- [x] 1. **Extend SystemSetting model and Admin Service** - Add `allowMobileWebAccess: boolean` (default: `false`) to `src/models/SystemSetting.ts` and `ISystemSettingsDTO` in `src/lib/admin/types.ts`. Add `updateMobileAccessPolicy` to `src/lib/admin/service.ts` with audit logging. Done when `npx tsc --noEmit` passes with updated interfaces and service types.
- [x] 2. **Implement Admin Mobile Access API Route** - Create `src/app/api/admin/settings/mobile-access/route.ts` with `GET` and `PATCH` methods protected by administrator RBAC. Done when endpoint returns current policy and updates state with audit log verification.
- [x] 3. **Build Admin Mobile Web Access Governance Card** - Create `src/components/admin/MobileWebAccessGovernanceCard.tsx` and integrate it into `/dashboard/admin` Tab 3 (Controls & Governance) with dynamic state badge, toggle action, and notification feedback. Done when `/dashboard/admin` renders the card and switching the toggle updates backend settings and UI.
- [x] 4. **Create Device Detection Utility & Branded Workstation Splash Screen** - Implement `src/lib/device/detect.ts` (smartphones and tablets detection) and `src/components/common/DesktopWorkstationSplash.tsx` with DZF academic styling, institutional workstation notice, and link to `/transcomm`. Done when splash screen renders cleanly with no console errors or layout shift.
- [x] 5. **Enforce Desktop-Only Guard on Staff and Auth Layouts** - Integrate workstation device verification into `src/app/dashboard/layout.tsx` and `src/app/auth/layout.tsx`. If `allowMobileWebAccess` is false and a mobile/tablet device is detected, render the splash screen instead of staff workspace/auth forms. Done when desktop computers access normally, mobile/tablet simulations are intercepted, and public `/transcomm` and `/api/*` remain untouched.
- [x] 6. **Full Verification Pass** - Run `npx tsc --noEmit` and `npm run build` to ensure clean TypeScript types and zero production build regressions across all routes.

## Files / areas

- `src/models/SystemSetting.ts` - Add `allowMobileWebAccess` field.
- `src/lib/admin/types.ts` - Update `ISystemSettingsDTO`.
- `src/lib/admin/service.ts` - Add `updateMobileAccessPolicy`.
- `src/app/api/admin/settings/mobile-access/route.ts` - REST API handler for mobile access governance.
- `src/components/admin/MobileWebAccessGovernanceCard.tsx` - Admin control card.
- `src/components/admin/index.ts` - Export new card.
- `src/app/dashboard/admin/AdminControlCenterClient.tsx` - Render card under Tab 3.
- `src/lib/device/detect.ts` - Server & client device detection utility.
- `src/components/common/DesktopWorkstationSplash.tsx` - Branded workstation restriction screen.
- `src/app/dashboard/layout.tsx` - Staff workspace layout device guard.
- `src/app/auth/layout.tsx` - Auth layout device guard.

## Data / contracts

- **Database Property:** `SystemSetting.allowMobileWebAccess: boolean` (default `false`).
- **REST API:**
  - `GET /api/admin/settings/mobile-access` -> `{ success: true, allowMobileWebAccess: boolean }`
  - `PATCH /api/admin/settings/mobile-access` with `{ allowMobileWebAccess: boolean }` -> `{ success: true, allowMobileWebAccess: boolean }`
- **Audit Log Event:**
  - `actionType: 'system_settings_update'`
  - `targetEntity: 'SystemSetting'`
  - `targetId: 'default'`
  - `reversiblePayload: { allowMobileWebAccess: boolean, previousState: boolean, updatedBy: string }`

## Testing

- Unit/Logic checks: `npx tsc --noEmit` to verify type safety across models, DTOs, service methods, and components.
- Build check: `npm run build` verifying clean production compilation.
- Behavioral checks:
  1. Desktop browser access to `/dashboard` and `/auth/login`: loads normally.
  2. Mobile/Tablet User-Agent access to `/dashboard` and `/auth/login` when restricted: renders `DesktopWorkstationSplash`.
  3. Mobile/Tablet access to `/transcomm`: displays public articles normally.
  4. Mobile/Tablet access to `/api/*`: returns JSON normally.
  5. Admin toggling switch in `/dashboard/admin`: updates policy immediately and logs audit event.

## Notes for the AI

- Server Components: Use standard `headers()` from `next/headers` inside React Server Components (`layout.tsx`).
- Client-side Viewport Guard: In addition to User-Agent header, client-side viewport detection ensures small touch screens and responsive emulators are consistently guarded.
- Exemption invariant: `/api/*` endpoints and `/transcomm/*` must remain accessible on all devices.
- Zero AI attribution in Git commits.
