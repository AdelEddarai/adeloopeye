import { useQuery } from '@tanstack/react-query';

type GdacsEvent = {
  id: string; title: string; eventType: string; alertLevel: string; country: string;
  fromDate: string | null; toDate: string | null; url: string; coordinates: [number, number];
};

export function useLiveGdacs() {
  return useQuery({
    queryKey: ['live-gdacs-events'],
    queryFn: async () => {
      const response = await fetch('/api/v1/live/gdacs');
      if (!response.ok) throw new Error('GDACS feed unavailable');
      const data = await response.json() as { ok: boolean; source: string; fetchedAt: string; events: GdacsEvent[] };
      if (!data.ok) throw new Error('GDACS feed unavailable');
      return data;
    },
    refetchInterval: 6 * 60_000,
    staleTime: 5 * 60_000,
  });
}
