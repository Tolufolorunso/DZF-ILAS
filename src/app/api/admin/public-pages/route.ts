import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth/session';
import {
  CreatePublicPageInput,
  PublicPageConflictError,
  PublicPageValidationError,
  createPublicPageConfig,
  listPublicPageConfigs,
  validatePublicPageInput,
} from '@/lib/public/publicStatsService';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/public-pages
 * Lists all PublicPageConfig entries (strictly admin role only).
 */
export async function GET(req: NextRequest) {
  try {
    const auth = await getSessionUser(req);
    if (!auth) {
      return NextResponse.json(
        { success: false, error: 'Authentication required.' },
        { status: 401 }
      );
    }

    if (auth.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Only Administrators (admin) can manage public pages.' },
        { status: 403 }
      );
    }

    const pages = await listPublicPageConfigs();
    return NextResponse.json({ success: true, pages });
  } catch (error) {
    console.error('[ADMIN_PUBLIC_PAGES_GET_ERROR]', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to list public page configurations.',
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/public-pages
 * Creates a custom PublicPageConfig under /public/[slug] (strictly admin role only).
 */
export async function POST(req: NextRequest) {
  try {
    const auth = await getSessionUser(req);
    if (!auth) {
      return NextResponse.json(
        { success: false, error: 'Authentication required.' },
        { status: 401 }
      );
    }

    if (auth.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Only Administrators (admin) can create public pages.' },
        { status: 403 }
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid JSON request body.' },
        { status: 400 }
      );
    }

    const validatedInput = validatePublicPageInput(rawBody, 'create') as CreatePublicPageInput;
    const page = await createPublicPageConfig(validatedInput, auth.username);

    return NextResponse.json({ success: true, page }, { status: 201 });
  } catch (error) {
    if (error instanceof PublicPageConflictError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 409 });
    }
    if (error instanceof PublicPageValidationError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }
    console.error('[ADMIN_PUBLIC_PAGES_POST_ERROR]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create public page.' },
      { status: 500 }
    );
  }
}
