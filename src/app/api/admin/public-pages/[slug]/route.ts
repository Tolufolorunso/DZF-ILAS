import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth/session';
import {
  PublicPageValidationError,
  UpdatePublicPageInput,
  deletePublicPageConfig,
  getPublicPageConfigBySlug,
  updatePublicPageConfig,
  validatePublicPageInput,
} from '@/lib/public/publicStatsService';

export const dynamic = 'force-dynamic';

interface RouteParams {
  params: Promise<{ slug: string }>;
}

/**
 * GET /api/admin/public-pages/[slug]
 * Retrieves one PublicPageConfig (strictly admin only).
 */
export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const auth = await getSessionUser(req);
    if (!auth) {
      return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
    }
    if (auth.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Only Administrators (admin) can view page settings.' },
        { status: 403 }
      );
    }

    const { slug } = await params;
    const page = await getPublicPageConfigBySlug(slug);
    if (!page) {
      return NextResponse.json({ success: false, error: `Public page "${slug}" not found.` }, { status: 404 });
    }

    return NextResponse.json({ success: true, page });
  } catch (error) {
    console.error('[ADMIN_PUBLIC_PAGE_GET_ERROR]', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to fetch public page config.' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/admin/public-pages/[slug]
 * Updates a PublicPageConfig (strictly admin only).
 */
export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const auth = await getSessionUser(req);
    if (!auth) {
      return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
    }
    if (auth.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Only Administrators (admin) can update public pages.' },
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

    const { slug } = await params;
    const validatedUpdates = validatePublicPageInput(rawBody, 'update') as UpdatePublicPageInput;
    const updated = await updatePublicPageConfig(slug, validatedUpdates, auth.username);

    if (!updated) {
      return NextResponse.json({ success: false, error: `Public page "${slug}" not found.` }, { status: 404 });
    }

    return NextResponse.json({ success: true, page: updated });
  } catch (error) {
    if (error instanceof PublicPageValidationError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }
    console.error('[ADMIN_PUBLIC_PAGE_PATCH_ERROR]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update public page config.' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/public-pages/[slug]
 * Deletes a custom PublicPageConfig (strictly admin only). Built-in pages cannot be deleted.
 */
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const auth = await getSessionUser(req);
    if (!auth) {
      return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
    }
    if (auth.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Only Administrators (admin) can delete public pages.' },
        { status: 403 }
      );
    }

    const { slug } = await params;
    const deleted = await deletePublicPageConfig(slug, auth.username);
    if (!deleted) {
      return NextResponse.json({ success: false, error: `Public page "${slug}" not found.` }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: `Deleted "/public/${slug}".` });
  } catch (error) {
    if (error instanceof PublicPageValidationError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }
    console.error('[ADMIN_PUBLIC_PAGE_DELETE_ERROR]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete public page.' },
      { status: 500 }
    );
  }
}
