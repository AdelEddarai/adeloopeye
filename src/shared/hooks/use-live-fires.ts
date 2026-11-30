import { useQuery } from '@tanstack/react-query';

type FireDetection = {
  id: string; latitude: number; longitude: number; brightness: number | null;
  confidence: string; satellite: string; acquiredAt: string;
};

export function useLiveFires() {
  return useQuery({
    queryKey: ['live-nasa-fires'],
    queryFn: async () => {
      const response = await fetch('/api/v1/live/fires');
      const data = await response.json() as { ok: boolean; configured: boolean; source: string; error?: string; setupUrl?: string; fetchedAt?: string; events: FireDetection[] };
      if (!response.ok && data.configured) throw new Error(data.error || 'NASA FIRMS feed unavailable');
      return data;
    },
    refetchInterval: 15 * 60_000,
    staleTime: 10 * 60_000,
  });
}
