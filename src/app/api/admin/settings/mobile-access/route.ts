import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth/session';
import { isAdmin } from '@/lib/auth/rbac';
import { getSystemSettings, updateMobileAccessPolicy } from '@/lib/admin/service';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/settings/mobile-access
 * Retrieves current institutional mobile & tablet access policy.
 * Restricted to administrators.
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user || !isAdmin(user.role)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Administrator privileges required.' },
        { status: 403 }
      );
    }

    const settings = await getSystemSettings();
    return NextResponse.json({
      success: true,
      allowMobileWebAccess: settings.allowMobileWebAccess,
    });
  } catch (error) {
    console.error('[ADMIN_GET_MOBILE_ACCESS_ERROR]', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to retrieve mobile access policy',
      },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/admin/settings/mobile-access
 * Updates the institutional mobile & tablet access policy.
 * Restricted to primary administrators.
 */
export async function PATCH(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user || !isAdmin(user.role)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Administrator privileges required.' },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const { allowMobileWebAccess } = body;

    if (typeof allowMobileWebAccess !== 'boolean') {
      return NextResponse.json(
        { success: false, error: 'Invalid payload: allowMobileWebAccess must be a boolean.' },
        { status: 400 }
      );
    }

    const ipAddress =
      req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
      req.headers.get('x-real-ip') ||
      undefined;

    const result = await updateMobileAccessPolicy({
      allowMobileWebAccess,
      performedBy: user.username,
      performedByRole: user.role,
      ipAddress,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error('[ADMIN_PATCH_MOBILE_ACCESS_ERROR]', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update mobile access policy',
      },
      { status: 500 }
    );
  }
}
