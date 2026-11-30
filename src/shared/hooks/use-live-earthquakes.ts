import { useQuery } from '@tanstack/react-query';

type EarthquakeEvent = {
  id: string;
  magnitude: number;
  place: string;
  timestamp: number;
  url: string;
  title: string;
  coordinates: [number, number];
  depthKm: number;
};

type EarthquakeResponse = {
  ok: boolean;
  source: 'USGS';
  fetchedAt: string;
  events: EarthquakeEvent[];
};

export function useLiveEarthquakes() {
  return useQuery({
    queryKey: ['live-earthquakes'],
    queryFn: async () => {
      const response = await fetch('/api/v1/live/earthquakes');
      if (!response.ok) throw new Error('Failed to fetch earthquake feed');
      const json = await response.json() as EarthquakeResponse;
      if (!json.ok) throw new Error('Earthquake feed unavailable');
      return json;
    },
    refetchInterval: 60_000,
    staleTime: 30_000,
  });
}
