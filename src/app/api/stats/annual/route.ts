import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth/session';
import {
  AnnualPeriodMode,
  getAnnualStats,
} from '@/lib/stats/annualStatsService';

export const dynamic = 'force-dynamic';

/**
 * GET /api/stats/annual
 * Returns annual or live cumulative up-to-date institutional performance statistics across all DZF-ILAS modules.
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
        {
          success: false,
          error: 'Forbidden: Only administrators (admin) can access annual performance statistics.',
        },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const modeParam = searchParams.get('mode') || 'year';
    if (modeParam !== 'year' && modeParam !== 'uptodate') {
      return NextResponse.json(
        { success: false, error: 'Invalid mode. Expected "year" or "uptodate".' },
        { status: 400 }
      );
    }
    const mode: AnnualPeriodMode = modeParam;

    const currentYear = new Date().getFullYear();
    const yearRaw = searchParams.get('year');
    const year = yearRaw ? Number(yearRaw) : currentYear;

    if (!Number.isInteger(year) || year < 2020 || year > currentYear + 2) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid year parameter. Expected integer between 2020 and ${currentYear + 2}.`,
        },
        { status: 400 }
      );
    }

    const report = await getAnnualStats({ mode, year });

    return NextResponse.json({
      success: true,
      report,
    });
  } catch (error) {
    console.error('[ANNUAL_STATS_GET_ERROR]', error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : 'Failed to retrieve annual performance statistics.',
      },
      { status: 500 }
    );
  }
}
