'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, Info, Zap } from 'lucide-react';

// Define a more specific type for the alert prop
interface EewAlertData {
  Magunitude?: number | string;
  Hypocenter?: string;
  HypoCenter?: string;
  isCancel?: boolean;
  Title?: string;
  type?: string;
  MaxIntensity?: string;
}

export interface EewAlertProps {
  alert: EewAlertData | null;
}

export const EewAlert = ({ alert }: EewAlertProps) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (alert) {
        // This is a deliberate effect to show the alert for a limited time when the prop changes.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setIsVisible(true);
        const timer = setTimeout(() => setIsVisible(false), 15000);
        return () => clearTimeout(timer);
    } else {
        setIsVisible(false);
    }
  }, [alert]);

  if (!alert || !isVisible) {
    return null;
  }

  // Normalize data from different possible structures
  const magnitude = alert.Magunitude ? parseFloat(String(alert.Magunitude)) : null;
  const location = alert.Hypocenter || alert.HypoCenter;
  const isCancel = alert.isCancel || false;
  const title = alert.Title || `Source: ${alert.type}`;
  const maxIntensity = alert.MaxIntensity;

  return (
    <div className="absolute top-0 left-0 right-0 z-50 p-4 pointer-events-none">
        <div
            className={`
                max-w-3xl mx-auto rounded-lg shadow-2xl backdrop-blur-md border transition-all duration-500
                ${isVisible ? 'translate-y-0 opacity-100' : '-translate-y-20 opacity-0'}
                ${isCancel ? 'bg-gray-700/80 border-gray-500' : 'bg-red-800/80 border-red-500'}
            `}
        >
              <div className="p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <AlertTriangle className="h-8 w-8 text-yellow-300 animate-pulse" />
                        <div>
                            <h2 className="text-xl font-bold text-white">
                                {isCancel ? 'Earthquake Warning Canceled' : 'Earthquake Early Warning'}
                            </h2>
                            <p className="text-yellow-200">{title}</p>
                        </div>
                    </div>
                    {magnitude && <div className="text-4xl font-bold text-white">{magnitude.toFixed(1)}</div>}
                </div>
                {!isCancel && (
                    <div className="mt-2 text-lg text-red-100 grid grid-cols-2 gap-2">
                        {location && <div className="flex items-center gap-2"><Info size={18}/> Location: {location}</div>}
                        {maxIntensity && <div className="flex items-center gap-2"><Zap size={18}/> Max Intensity: {maxIntensity}</div>}
                    </div>
                )}
              </div>
        </div>
    </div>
  );
};
