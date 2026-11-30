import { useQuery } from '@tanstack/react-query';

type MoroccoWeatherLocation = {
  name: string; latitude: number; longitude: number; observedAt: string;
  temperatureC: number; feelsLikeC: number; humidityPercent: number;
  precipitationMm: number; windKmh: number; windGustKmh: number; weatherCode: number;
};

export function useLiveMoroccoWeather() {
  return useQuery({
    queryKey: ['live-morocco-weather'],
    queryFn: async () => {
      const response = await fetch('/api/v1/live/morocco-weather');
      if (!response.ok) throw new Error('Morocco weather feed unavailable');
      const data = await response.json() as { ok: boolean; source: string; fetchedAt: string; locations: MoroccoWeatherLocation[] };
      if (!data.ok) throw new Error('Morocco weather feed unavailable');
      return data;
    },
    refetchInterval: 15 * 60_000,
    staleTime: 10 * 60_000,
  });
}
