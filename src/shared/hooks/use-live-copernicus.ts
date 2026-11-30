import { useQuery } from '@tanstack/react-query';

type CopernicusActivation = {
  id: string; title: string; category: string; countries: string[];
  activationTime: string; lastUpdate: string; status: string; phase: string | null;
  summary: string; coordinates: [number, number]; url: string;
};

export function useLiveCopernicus() {
  return useQuery({
    queryKey: ['live-copernicus-ems'],
    queryFn: async () => {
      const response = await fetch('/api/v1/live/copernicus');
      if (!response.ok) throw new Error('Copernicus EMS catalogue unavailable');
      const data = await response.json() as { ok: boolean; source: string; fetchedAt: string; events: CopernicusActivation[] };
      if (!data.ok) throw new Error('Copernicus EMS catalogue unavailable');
      return data;
    },
    refetchInterval: 15 * 60_000,
    staleTime: 10 * 60_000,
  });
}
