'use client';

import { UnifiedEarthquakeEvent } from '@/lib/types';
import dynamic from 'next/dynamic';
import { useMemo } from 'react';
import { Loader } from 'lucide-react';

interface DynamicMapProps {
  events: UnifiedEarthquakeEvent[];
  alertEvent: UnifiedEarthquakeEvent | null;
}

// This component acts as a wrapper that dynamically imports the actual map component.
// This is crucial because Leaflet directly manipulates the DOM and is not compatible with SSR.
export const DynamicMap = ({ events, alertEvent }: DynamicMapProps) => {
  const MapComponent = useMemo(
    () =>
      dynamic(() => import('@/components/Map').then((mod) => mod.Map), {
        ssr: false, // Ensure this component only renders on the client side
        loading: () => (
          <div className="flex h-full w-full items-center justify-center bg-gray-800">
            <div className="text-center">
              <Loader className="animate-spin h-8 w-8 mx-auto mb-2" />
              <p>Loading Map...</p>
            </div>
          </div>
        ),
      }),
    []
  );

  return <MapComponent events={events} alertEvent={alertEvent} />;
};
