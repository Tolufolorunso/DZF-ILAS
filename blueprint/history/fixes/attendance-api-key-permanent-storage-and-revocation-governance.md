# Fix: Attendance API Key Permanent Storage and Revocation Governance

**Type:** Fix
**Status:** verified
**Branch:** fix/attendance-api-key-permanent-storage-and-revocation-governance

## The problem

The external Attendance API Key used for marking student cohort attendance from third-party platforms and barcode scanners is currently uninitialized by default (`null`) in the database until an administrator manually clicks "Generate Key". Furthermore, while admins can rotate/regenerate the key, there is no explicit way for an administrator to revoke/deactivate the key without issuing a new one. The business rule requires that the API key is stored permanently in MongoDB and remains valid indefinitely unless an administrator explicitly revokes it.

## The fix

1. **Backend Service (`src/lib/admin/service.ts`):**
   - Implement `revokeAttendanceApiKey`: Clears `externalAttendanceApiKey` (sets to `null` or empty string), updates `externalAttendanceKeyGeneratedAt` or stamps `externalAttendanceKeyRevokedAt`, records the action in `AuditLog` (`REVOKE_EXTERNAL_ATTENDANCE_API_KEY`), and logs a reversible `DailyAction` entry.
   - Update `getSystemSettings` or `getOrInitializeAttendanceApiKey`: If `externalAttendanceApiKey` is null/empty and has not been explicitly revoked, auto-initialize an active key so it is stored permanently in MongoDB and immediately available for use.

2. **Admin API Endpoint (`src/app/api/admin/settings/attendance-key/route.ts`):**
   - Add support for `action === 'revoke'` in the `POST` handler, restricted to administrators.

3. **Admin Governance UI (`src/components/admin/AttendanceApiKeyGovernanceCard.tsx`):**
   - Add a red **Revoke Key** button with a warning confirmation dialog ("Revoking this key will immediately cut off external attendance marking until a new key is generated.").
   - Display clear status badges: `KEY ACTIVE` (green) vs `KEY REVOKED / INACTIVE` (danger red) with clean empty state and "Generate New Key" action.
   - When revoked, hide or blank the key display and disable the copy button.

4. **External Cohort Attendance API Auth (`src/app/api/cohorts/[cohortType]/attendance/route.ts`):**
   - Enhance authentication failure handling to return a clear, explicit error message when a key was revoked: `"External Attendance API Key has been revoked. Please contact an administrator."`

## Build steps

- [x] 1. **Backend Revocation & Persistent Auto-Initialization Logic:**
  - Add `revokeAttendanceApiKey` to `src/lib/admin/service.ts`.
  - Update `POST /api/admin/settings/attendance-key/route.ts` to support `action: 'revoke'`.
  - Ensure the API key persists permanently in `SystemSetting` and auto-initializes if missing.
  - *Done when:* `npx tsc --noEmit` passes and `POST /api/admin/settings/attendance-key` with `action: "revoke"` successfully clears the key and logs the audit event.

- [x] 2. **Admin Governance UI & Revocation Dialog:**
  - Update `AttendanceApiKeyGovernanceCard.tsx` in `/dashboard/admin` with Revoke action, confirmation dialog, and revoked state rendering.
  - Update `CohortApiKeyInfoModal.tsx` in `/dashboard/cohorts` to display revoked/inactive status when key is not active.
  - *Done when:* Admins can revoke and regenerate the key from the UI with real-time visual feedback and confirmation.

- [x] 3. **Verification & Production Build:**
  - Run `npx tsc --noEmit` and `npm run build`.
  - Verify that external attendance API rejects requests when key is revoked.
  - *Done when:* Build succeeds with code 0.

## Verify

- `npx tsc --noEmit` passed with 0 errors.
- `npm run build` compiled all 44 routes cleanly with code 0.
