import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const response = await fetch('https://api.wolfx.jp/weather_rank.json', {
      // Cache the weather data for 10 minutes (600 seconds)
      next: { revalidate: 600 }
    });

    if (!response.ok) {
      throw new Error(`Upstream API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    console.error(`[API/WEATHER] Error fetching weather rank data:`, errorMessage);

    return new NextResponse(
      JSON.stringify({ error: 'Failed to fetch weather rank data from upstream API.', details: errorMessage }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
