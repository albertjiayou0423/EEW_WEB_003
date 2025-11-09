import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  let ip = searchParams.get('ip');

  // If no IP is provided in the query, try to get it from the request headers.
  if (!ip) {
    // Read the 'x-forwarded-for' header, which is standard for proxies.
    // Fallback to an empty string if it doesn't exist.
    ip = request.headers.get('x-forwarded-for') ?? '';
  }

  const upstreamUrl = ip
    ? `https://api.wolfx.jp/geoip.php?ip=${ip}`
    : 'https://api.wolfx.jp/geoip.php';

  try {
    const response = await fetch(upstreamUrl, {
      // GeoIP data doesn't change often for a given IP,
      // but we can revalidate frequently to be safe.
      next: { revalidate: 3600 } // Cache for 1 hour
    });

    if (!response.ok) {
      throw new Error(`Upstream API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    console.error(`[API/GEOIP] Error fetching GeoIP data for IP "${ip}":`, errorMessage);

    return new NextResponse(
      JSON.stringify({ error: 'Failed to fetch GeoIP data from upstream API.', details: errorMessage }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
