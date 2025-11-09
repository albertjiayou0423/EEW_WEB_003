import type { UnifiedEarthquakeEvent } from '@/lib/types';
import { Clock, TrendingUp, ChevronsDown, MapPin } from 'lucide-react';

interface EarthquakeListItemProps {
  event: UnifiedEarthquakeEvent;
}

const formatTime = (isoString: string) => {
  const date = new Date(isoString);
  return date.toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-');
};

const getMagnitudeColor = (magnitude: number) => {
  if (magnitude >= 6.0) return 'border-red-500';
  if (magnitude >= 5.0) return 'border-yellow-500';
  if (magnitude >= 4.0) return 'border-cyan-400';
  return 'border-gray-600';
};

export const EarthquakeListItem = ({ event }: EarthquakeListItemProps) => {
  return (
    <li className={`relative flex flex-col p-4 border-b border-gray-800 hover:bg-gray-800/60 transition-colors duration-200 border-l-4 ${getMagnitudeColor(event.magnitude)}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <MapPin size={16} className="text-gray-400" />
          <span className="text-lg font-semibold text-gray-100">{event.location}</span>
        </div>
        <div className="text-right">
          <span
            className={`text-xl font-bold ${
              event.magnitude >= 6.0 ? 'text-red-400' :
              event.magnitude >= 5.0 ? 'text-yellow-400' :
              'text-cyan-400'
            }`}
          >
            {event.magnitude.toFixed(1)}
          </span>
          <span className="text-xs text-gray-500 block">{event.source}</span>
        </div>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-gray-400">
        <div className="flex items-center gap-2">
          <Clock size={14} />
          <span>{formatTime(event.time)}</span>
        </div>
        <div className="flex items-center gap-2">
          <ChevronsDown size={14} />
          <span>{event.depth} km</span>
        </div>
        {event.intensity && (
          <div className="flex items-center gap-2 col-span-2">
            <TrendingUp size={14} />
            <span>Max Intensity: {event.intensity}</span>
          </div>
        )}
      </div>
    </li>
  );
};
