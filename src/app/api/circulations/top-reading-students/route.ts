import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth/session';
import {
  getTopReadingStudents,
  TopReadingStudentsMode,
} from '@/lib/circulations/topReadingStudents';

export const dynamic = 'force-dynamic';

/**
 * GET /api/circulations/top-reading-students
 * Ranks top students by accumulated book borrowing return points + approved book summary points.
 * Isolated from MonthlyActivity / Leaderboard scoring.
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

    const { searchParams } = new URL(req.url);
    const modeParam = searchParams.get('mode') || 'calendar_year';

    if (modeParam !== 'calendar_year' && modeParam !== 'period') {
      return NextResponse.json(
        { success: false, error: 'Invalid mode. Must be "calendar_year" or "period".' },
        { status: 400 }
      );
    }

    const mode: TopReadingStudentsMode = modeParam;
    const yearRaw = searchParams.get('year');
    const year = yearRaw ? Number(yearRaw) : new Date().getFullYear();

    if (!Number.isInteger(year) || year < 2000 || year > 2100) {
      return NextResponse.json(
        { success: false, error: 'Invalid year parameter. Expected integer between 2000 and 2100.' },
        { status: 400 }
      );
    }

    const limitRaw = searchParams.get('limit');
    const limit = limitRaw ? Number(limitRaw) : 10;
    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
      return NextResponse.json(
        { success: false, error: 'Invalid limit parameter. Must be an integer between 1 and 50.' },
        { status: 400 }
      );
    }

    let startDate: Date | undefined;
    let endDate: Date | undefined;

    if (mode === 'period') {
      const startParam = searchParams.get('startDate');
      const endParam = searchParams.get('endDate');

      if (startParam) {
        startDate = new Date(startParam);
        if (isNaN(startDate.getTime())) {
          return NextResponse.json(
            { success: false, error: 'Invalid startDate parameter.' },
            { status: 400 }
          );
        }
      }

      if (endParam) {
        endDate = new Date(endParam);
        if (isNaN(endDate.getTime())) {
          return NextResponse.json(
            { success: false, error: 'Invalid endDate parameter.' },
            { status: 400 }
          );
        }
      }

      if (startDate && endDate && startDate > endDate) {
        return NextResponse.json(
          { success: false, error: 'startDate cannot be later than endDate.' },
          { status: 400 }
        );
      }
    }

    const data = await getTopReadingStudents({
      mode,
      year,
      startDate,
      endDate,
      limit,
    });

    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error) {
    console.error('Error in GET /api/circulations/top-reading-students:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error while computing top reading students.',
      },
      { status: 500 }
    );
  }
}
