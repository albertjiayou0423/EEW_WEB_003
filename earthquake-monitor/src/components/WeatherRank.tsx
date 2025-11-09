'use client';

import { useState, useEffect } from 'react';
import { Loader, AlertTriangle, Sun, CloudRain, Wind } from 'lucide-react';

interface WeatherRankData {
  [dateTime: string]: {
    tempRank: string[];
    rainRank: string[];
    windSRank: string[];
  };
}

const HourButton = ({ isActive, onClick, children }: { isActive: boolean, onClick: () => void, children: React.ReactNode }) => (
    <button
        onClick={onClick}
        className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap ${
            isActive ? 'bg-cyan-600 text-white shadow-md' : 'bg-gray-700/50 hover:bg-gray-600/50 text-gray-300'
        }`}
    >
        {children}
    </button>
);

const CategoryButton = ({ isActive, onClick, children }: { isActive: boolean, onClick: () => void, children: React.ReactNode }) => (
    <button onClick={onClick} className={`flex-1 p-3 flex items-center justify-center gap-2 rounded-t-lg transition-colors ${isActive ? 'bg-gray-800 text-cyan-400' : 'bg-gray-800/50 hover:bg-gray-700/50 text-gray-400'}`}>
        {children}
    </button>
);

const parseRank = (rankString: string) => {
    const parts = rankString.split(' ');
    const value = parts.pop();
    const name = parts.join(' ');
    return { name, value };
};

export const WeatherRank = () => {
  const [data, setData] = useState<WeatherRankData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedHour, setSelectedHour] = useState<string>('');
  const [selectedTab, setSelectedTab] = useState<'temp' | 'rain' | 'wind'>('temp');

  useEffect(() => {
    const fetchWeatherData = async () => {
      try {
        const response = await fetch('/api/weather/rank');
        if (!response.ok) throw new Error('Failed to fetch weather data.');
        const result: WeatherRankData = await response.json();
        setData(result);
        setSelectedHour(Object.keys(result)[0] || '');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchWeatherData();
  }, []);

  const availableHours = data ? Object.keys(data).sort((a, b) => b.localeCompare(a)) : [];
  const currentRank = data && selectedHour ? data[selectedHour] : null;

  const renderRankList = (rankData: string[] | undefined) => {
      if (!rankData) return <p className="text-gray-500 text-center p-4">No data available.</p>;
      return (
          <ul className="space-y-2 p-4">
              {rankData.map((item, index) => {
                  const { name, value } = parseRank(item);
                  return (
                      <li key={index} className="flex items-center justify-between p-2.5 rounded-md bg-gray-800/70 border border-gray-700/50">
                          <div className="flex items-center gap-3 text-sm">
                            <span className="text-cyan-400">{index + 1}.</span>
                            <span>{name}</span>
                          </div>
                          <span className="font-semibold text-gray-200">{value}</span>
                      </li>
                  );
              })}
          </ul>
      )
  };

  if (isLoading) return <div className="p-4 text-center"><Loader className="animate-spin mx-auto text-gray-400" /></div>;
  if (error) return <div className="p-4 text-center text-red-400"><AlertTriangle className="mx-auto" /> <p>{error}</p></div>;

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-gray-800">
        <div className="flex items-center justify-between gap-2 overflow-x-auto pb-2">
            {availableHours.map(hour => (
                <HourButton key={hour} isActive={hour === selectedHour} onClick={() => setSelectedHour(hour)}>
                    {hour.slice(-5, -2)}:00
                </HourButton>
            ))}
        </div>
      </div>
      <div className="flex bg-gray-900/50">
        <CategoryButton isActive={selectedTab === 'temp'} onClick={() => setSelectedTab('temp')}><Sun size={16}/>Temp</CategoryButton>
        <CategoryButton isActive={selectedTab === 'rain'} onClick={() => setSelectedTab('rain')}><CloudRain size={16}/>Rain</CategoryButton>
        <CategoryButton isActive={selectedTab === 'wind'} onClick={() => setSelectedTab('wind')}><Wind size={16}/>Wind</CategoryButton>
      </div>
      <div className="flex-grow bg-gray-800/50 overflow-y-auto">
        {selectedTab === 'temp' && renderRankList(currentRank?.tempRank)}
        {selectedTab === 'rain' && renderRankList(currentRank?.rainRank)}
        {selectedTab === 'wind' && renderRankList(currentRank?.windSRank)}
      </div>
    </div>
  );
};
