import { NextRequest, NextResponse } from 'next/server';
import { getPublicPagePayload } from '@/lib/public/publicStatsService';
import type { PublicPageDefaultMode } from '@/models/PublicPageConfig';

export const dynamic = 'force-dynamic';

interface RouteParams {
  params: Promise<{ slug: string }>;
}

const NOINDEX_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
};

/**
 * GET /api/public/pages/[slug]
 * Zero-authentication public planning statistics endpoint governed by PublicPageConfig.
 */
export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const { slug } = await params;
    const { searchParams } = new URL(req.url);

    const modeRaw = searchParams.get('mode');
    let mode: PublicPageDefaultMode | undefined;
    if (modeRaw !== null && modeRaw !== '') {
      if (modeRaw !== 'all_time' && modeRaw !== 'year') {
        return NextResponse.json(
          { success: false, error: 'Invalid mode parameter. Expected "all_time" or "year".' },
          { status: 400, headers: NOINDEX_HEADERS }
        );
      }
      mode = modeRaw;
    }

    const yearRaw = searchParams.get('year');
    let year: number | undefined;
    if (yearRaw !== null && yearRaw !== '') {
      const maxYear = new Date().getFullYear() + 2;
      if (!/^\d{4}$/.test(yearRaw)) {
        return NextResponse.json(
          { success: false, error: `Invalid year parameter. Expected an integer between 2020 and ${maxYear}.` },
          { status: 400, headers: NOINDEX_HEADERS }
        );
      }
      const parsedYear = Number(yearRaw);
      if (!Number.isInteger(parsedYear) || parsedYear < 2020 || parsedYear > maxYear) {
        return NextResponse.json(
          { success: false, error: `Invalid year parameter. Expected an integer between 2020 and ${maxYear}.` },
          { status: 400, headers: NOINDEX_HEADERS }
        );
      }
      year = parsedYear;
    }

    const payload = await getPublicPagePayload(slug, { mode, year });
    if (!payload) {
      return NextResponse.json(
        { success: false, error: 'Public page not found or currently disabled.' },
        { status: 404, headers: NOINDEX_HEADERS }
      );
    }

    return NextResponse.json(
      { success: true, payload },
      { status: 200, headers: NOINDEX_HEADERS }
    );
  } catch (error) {
    console.error('[PUBLIC_PAGE_GET_ERROR]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to load public page statistics.' },
      { status: 500, headers: NOINDEX_HEADERS }
    );
  }
}
