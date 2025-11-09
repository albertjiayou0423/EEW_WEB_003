'use client';

import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import { UnifiedEarthquakeEvent } from '@/lib/types';
import L from 'leaflet';
import { useEffect } from 'react';

// A new component for the pulsing icon effect
const PulsingIcon = ({ center }: { center: L.LatLngTuple }) => {
  const map = useMap();

  useEffect(() => {
    // Create a custom pulsing icon using CSS
    const icon = L.divIcon({
      className: 'pulsing-icon',
      html: `<style>
              .pulsing-icon {
                width: 20px;
                height: 20px;
                background-color: rgba(255, 0, 0, 0.9);
                border-radius: 50%;
                box-shadow: 0 0 0 0 rgba(255, 0, 0, 1);
                animation: pulse 1.5s infinite;
              }
              @keyframes pulse {
                0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(255, 0, 0, 0.7); }
                70% { transform: scale(1); box-shadow: 0 0 0 15px rgba(255, 0, 0, 0); }
                100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(255, 0, 0, 0); }
              }
            </style>`,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    });

    const marker = L.marker(center, { icon }).addTo(map);

    // Clean up the marker when the component unmounts or changes
    return () => {
      map.removeLayer(marker);
    };
  }, [center, map]);

  return null;
};


// A new component to handle the "fly to" effect
const FlyToEffect = ({ center }: { center: L.LatLngTuple | null }) => {
  const map = useMap();

  useEffect(() => {
    if (center) {
      map.flyTo(center, 6, { // Zoom level 6
        animate: true,
        duration: 2.5, // Animation duration in seconds
      });
    }
  }, [center, map]);

  return null;
};

interface MapProps {
  events: UnifiedEarthquakeEvent[];
  alertEvent: UnifiedEarthquakeEvent | null; // New prop for the alert
}

const getColor = (magnitude: number) => {
  if (magnitude >= 6.5) return '#d73027';
  if (magnitude >= 5.5) return '#fc8d59';
  if (magnitude >= 4.5) return '#fee08b';
  return '#91bfdb';
};

const getRadius = (magnitude: number) => magnitude * 2.5;

export const Map = ({ events, alertEvent }: MapProps) => {
  const defaultCenter: L.LatLngTuple = [35.6895, 139.6917];
  const alertCenter: L.LatLngTuple | null = alertEvent ? [alertEvent.latitude, alertEvent.longitude] : null;

  return (
    <MapContainer center={defaultCenter} zoom={4} style={{ height: '100%', width: '100%', backgroundColor: '#1f2937' }}>
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
      />

      <FlyToEffect center={alertCenter} />
      {alertCenter && <PulsingIcon center={alertCenter} />}

      {events.map((event) => (
        <CircleMarker
          key={event.id}
          center={[event.latitude, event.longitude]}
          radius={getRadius(event.magnitude)}
          pathOptions={{ color: getColor(event.magnitude), fillColor: getColor(event.magnitude), fillOpacity: 0.7, weight: 1 }}
        >
          <Popup>
            <div className="text-sm">
              <h3 className="font-bold text-base">{event.location}</h3>
              <p><strong>Magnitude:</strong> {event.magnitude.toFixed(1)}</p>
              <p><strong>Depth:</strong> {event.depth} km</p>
              <p><strong>Time:</strong> {new Date(event.time).toLocaleString()}</p>
              <p><strong>Source:</strong> {event.source}</p>
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
};
