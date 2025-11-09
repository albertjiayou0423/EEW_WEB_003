import { NextResponse } from 'next/server';
import type { UnifiedEarthquakeEvent } from '@/lib/types';
import { isJmaEq, isCencEq } from '@/lib/types';

const safeParseFloat = (value: unknown, defaultValue: number = 0): number => {
    if (typeof value === 'string' || typeof value === 'number') {
        const parsed = parseFloat(String(value));
        return isNaN(parsed) ? defaultValue : parsed;
    }
    return defaultValue;
};

const normalizeDate = (dateString: string, timezone: '+08:00' | '+09:00'): string => {
    try {
        // A more robust date parsing
        const cleanedString = dateString.replace(/\//g, '-');
        const dateTimeParts = cleanedString.split(' ');
        const date = new Date(`${dateTimeParts[0]}T${dateTimeParts[1]}${timezone}`);
        return date.toISOString();
    } catch {
        console.error(`Failed to parse date: ${dateString} with timezone ${timezone}`);
        return new Date(0).toISOString();
    }
};

export async function GET() {
  try {
    const [jmaResponse, cencResponse] = await Promise.all([
      fetch('https://api.wolfx.jp/jma_eqlist.json', { next: { revalidate: 60 } }),
      fetch('https://api.wolfx.jp/cenc_eqlist.json', { next: { revalidate: 60 } }),
    ]);

    if (!jmaResponse.ok || !cencResponse.ok) {
      throw new Error('Failed to fetch data from one or more upstream APIs.');
    }

    const jmaData = await jmaResponse.json();
    const cencData = await cencResponse.json();
    const unifiedEvents: UnifiedEarthquakeEvent[] = [];

    if (Array.isArray(jmaData)) {
      jmaData.filter(isJmaEq).forEach(item => {
        if (typeof item.time === 'string' && typeof item.location === 'string') {
          unifiedEvents.push({
            id: `jma-${String(item.md5 || item.No)}`,
            source: 'JMA',
            time: normalizeDate(item.time, '+09:00'),
            location: item.location,
            magnitude: safeParseFloat(item.magnitude),
            depth: safeParseFloat(item.depth),
            latitude: safeParseFloat(item.latitude),
            longitude: safeParseFloat(item.longitude),
            intensity: typeof item.shindo === 'string' ? item.shindo : undefined,
          });
        }
      });
    }

    if (Array.isArray(cencData)) {
        cencData.filter(isCencEq).forEach(item => {
        if (typeof item.time === 'string' && typeof item.location === 'string') {
          unifiedEvents.push({
            id: `cenc-${String(item.md5 || item.No)}`,
            source: 'CENC',
            time: normalizeDate(item.time, '+08:00'),
            location: item.location,
            magnitude: safeParseFloat(item.magnitude),
            depth: safeParseFloat(item.depth),
            latitude: safeParseFloat(item.latitude),
            longitude: safeParseFloat(item.longitude),
            intensity: typeof item.intensity === 'string' ? item.intensity : undefined,
          });
        }
      });
    }

    unifiedEvents.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

    return NextResponse.json(unifiedEvents);

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    console.error('[API/HISTORY] Error fetching earthquake history:', errorMessage);
    return new NextResponse(
        JSON.stringify({ error: 'Failed to fetch or process earthquake history.', details: errorMessage }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
