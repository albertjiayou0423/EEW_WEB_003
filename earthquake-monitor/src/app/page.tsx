'use client';

import { useState, useEffect, useCallback } from 'react';
import { EarthquakeList } from '@/components/EarthquakeList';
import { WeatherRank } from '@/components/WeatherRank';
import { DynamicMap } from '@/components/DynamicMap';
import { EewAlert } from '@/components/EewAlert';
import { useWebSocket } from '@/hooks/useWebSocket';
import { UnifiedEarthquakeEvent } from '@/lib/types';
import { AlertTriangle, List, CloudSun, Zap, CheckCircle, XCircle } from 'lucide-react';

interface EewMessage {
  type?: string;
  Latitude?: number;
  Longitude?: number;
  Hypocenter?: string;
  HypoCenter?: string;
  Magunitude?: number | string;
  Depth?: number | string;
  [key: string]: unknown;
}

const mapEewSource = (type?: string): 'JMA' | 'CENC' => {
  if (type?.startsWith('jma')) return 'JMA';
  if (type?.startsWith('sc') || type?.startsWith('cenc') || type?.startsWith('fj')) return 'CENC';
  return 'CENC'; // Default case
};

const TabButton = ({ isActive, onClick, children }: { isActive: boolean, onClick: () => void, children: React.ReactNode }) => (
    <button onClick={onClick} className={`flex-1 flex items-center justify-center gap-2 p-3 text-sm font-medium transition-colors border-b-2 ${isActive ? 'text-cyan-400 border-cyan-400' : 'text-gray-400 border-transparent hover:bg-gray-800/50'}`}>
        {children}
    </button>
);

const WebSocketStatusIndicator = ({ status }: { status: string }) => {
    const statusMap = {
        connecting: { icon: <Zap size={14} className="animate-pulse text-yellow-400" />, text: 'Connecting' },
        open: { icon: <CheckCircle size={14} className="text-green-400" />, text: 'Real-time' },
        closed: { icon: <XCircle size={14} className="text-red-400" />, text: 'Disconnected' },
        error: { icon: <AlertTriangle size={14} className="text-red-500" />, text: 'Error' },
    };
    const { icon, text } = statusMap[status as keyof typeof statusMap] || statusMap.closed;
    return <div className="flex items-center gap-1.5 text-xs">{icon}{text}</div>;
};

export default function Home() {
  const [events, setEvents] = useState<UnifiedEarthquakeEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'earthquakes' | 'weather'>('earthquakes');
  const [activeAlert, setActiveAlert] = useState<EewMessage | null>(null);

  const handleNewEewMessage = useCallback((message: EewMessage) => {
    setActiveAlert(message);
  }, []);

  const { status, connect } = useWebSocket<EewMessage>(handleNewEewMessage);

  useEffect(() => { connect(); }, [connect]);

  const fetchHistory = useCallback(async () => {
    try {
      const response = await fetch('/api/earthquakes/history');
      if (!response.ok) throw new Error('Failed to fetch history data.');
      const data: UnifiedEarthquakeEvent[] = await response.json();
      setEvents(data);
      if (isLoading) setIsLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error.');
      if (isLoading) setIsLoading(false);
    }
  }, [isLoading]);

  useEffect(() => {
    fetchHistory();
    const interval = setInterval(() => {
      if (status !== 'open') {
        fetchHistory();
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [status, fetchHistory]);

  const alertEventForMap: UnifiedEarthquakeEvent | null = activeAlert && activeAlert.Latitude && activeAlert.Longitude ? {
      id: `eew-${Date.now()}`,
      source: mapEewSource(activeAlert.type),
      time: new Date().toISOString(),
      location: activeAlert.Hypocenter || activeAlert.HypoCenter || 'N/A',
      magnitude: parseFloat(String(activeAlert.Magunitude)) || 0,
      depth: parseFloat(String(activeAlert.Depth)) || 0,
      latitude: activeAlert.Latitude,
      longitude: activeAlert.Longitude,
  } : null;

  return (
    <main className="relative h-screen w-screen grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 text-white">
      <EewAlert alert={activeAlert} />

      <div className="md:col-span-2 lg:col-span-3 h-full w-full bg-black">
        {!isLoading && !error && <DynamicMap events={events} alertEvent={alertEventForMap} />}
      </div>

      <aside className="h-full flex flex-col bg-gray-950/50 backdrop-blur-sm border-l border-gray-700/50">
        <header className="p-4 flex items-center justify-between border-b border-gray-700/50">
          <h1 className="text-2xl font-bold tracking-tight text-glow">EQ MONITOR</h1>
          <WebSocketStatusIndicator status={status} />
        </header>

        <div className="flex border-b border-gray-700/50">
            <TabButton isActive={activeTab === 'earthquakes'} onClick={() => setActiveTab('earthquakes')}><List size={16}/>Activity</TabButton>
            <TabButton isActive={activeTab === 'weather'} onClick={() => setActiveTab('weather')}><CloudSun size={16}/>Weather Rank</TabButton>
        </div>

        <div className="flex-grow overflow-y-auto">{activeTab === 'earthquakes' ? <EarthquakeList /> : <WeatherRank />}</div>

        <footer className="p-2 text-center text-xs text-gray-500 border-t border-gray-700/50">Wolfx Open API | JMA & CENC</footer>
      </aside>
    </main>
  );
}
