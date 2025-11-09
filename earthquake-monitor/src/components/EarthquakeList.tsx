'use client';

import { useState, useEffect } from 'react';
import type { UnifiedEarthquakeEvent } from '@/lib/types';
import { EarthquakeListItem } from './EarthquakeListItem';
import { Loader, AlertTriangle } from 'lucide-react';

export const EarthquakeList = () => {
  const [events, setEvents] = useState<UnifiedEarthquakeEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await fetch('/api/earthquakes/history');
        if (!response.ok) {
          throw new Error('Failed to fetch earthquake data.');
        }
        const data: UnifiedEarthquakeEvent[] = await response.json();
        setEvents(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchEvents();
  }, []);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-gray-400">
        <Loader className="animate-spin h-8 w-8 mb-4" />
        <p>Loading latest earthquake data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-red-400 bg-red-900/20 rounded-lg">
        <AlertTriangle className="h-8 w-8 mb-4" />
        <p>Error loading data</p>
        <p className="text-sm text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="overflow-y-auto">
      <ul className="divide-y divide-gray-700/50">
        {events.map(event => (
          <EarthquakeListItem key={event.id} event={event} />
        ))}
      </ul>
    </div>
  );
};
