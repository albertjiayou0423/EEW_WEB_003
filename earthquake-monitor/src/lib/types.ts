/**
 * Represents a standardized earthquake event after processing data from various sources.
 */
export interface UnifiedEarthquakeEvent {
  /** A unique identifier for the event, typically combining the source and a unique hash/ID. e.g., 'jma-abc' or 'cenc-123' */
  id: string;
  /** The original data source ('JMA' for Japan Meteorological Agency, 'CENC' for China Earthquake Networks Center). */
  source: 'JMA' | 'CENC';
  /** The origin time of the earthquake, converted to a standard ISO 8601 string format (UTC). */
  time: string;
  /** The human-readable name of the epicenter location. */
  location: string;
  /** The magnitude of the earthquake. */
  magnitude: number;
  /** The depth of the hypocenter in kilometers. */
  depth: number;
  /** The latitude of the epicenter. */
  latitude: number;
  /** The longitude of the epicenter. */
  longitude: number;
  /** The maximum seismic intensity observed. This is a string to accommodate different scales (e.g., '5+' from JMA, or 'VII' from CENC). */
  intensity?: string;
}

/**
 * Type guard to check if an object is a valid JMA earthquake report entry.
 * Note: This is a simplified check on a few key fields.
 */
export const isJmaEq = (item: unknown): item is { [key: string]: unknown } => {
    return typeof item === 'object' && item !== null && 'time' in item && 'location' in item && 'magnitude' in item;
};

/**
 * Type guard to check if an object is a valid CENC earthquake report entry.
 * Note: This is a simplified check on a few key fields.
 */
export const isCencEq = (item: unknown): item is { [key: string]: unknown } => {
    return typeof item === 'object' && item !== null && 'time' in item && 'location' in item && 'magnitude' in item;
};
