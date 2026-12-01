import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * GET /api/stream
 * Retired SSE endpoint. Returns 410 Gone immediately so any stale browser tabs
 * from earlier deployments stop streaming without holding serverless workers open.
 */
export async function GET() {
  return NextResponse.json(
    {
      success: false,
      error: 'Realtime SSE stream retired; use action, manual, or focus refresh.',
    },
    { status: 410 }
  );
}
