import { NextResponse } from 'next/server';

// This ensures the route is re-evaluated on every request.
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const response = await fetch('https://api.wolfx.jp/ntp.json', {
      // We don't want to cache the time, so we revalidate on every request.
      next: { revalidate: 0 }
    });

    if (!response.ok) {
      throw new Error(`Upstream API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    console.error(`[API/TIME] Error fetching time data:`, errorMessage);

    return new NextResponse(
      JSON.stringify({ error: 'Failed to fetch time data from upstream API.', details: errorMessage }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
