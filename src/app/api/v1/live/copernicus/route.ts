import { NextResponse } from 'next/server';

/** Public Copernicus EMS Mapping activation catalogue. */
export async function GET() {
  try {
    const response = await fetch('https://mapping.emergency.copernicus.eu/activations/api/activations/?limit=100', {
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(`Copernicus EMS returned ${response.status}`);
    const payload = await response.json();
    const cutoff = Date.now() - 60 * 24 * 60 * 60 * 1000;
    const events = (payload.results || []).flatMap((item: any) => {
      const timestamp = item.activationTime || item.lastUpdate;
      const parsedDate = timestamp ? new Date(timestamp).getTime() : NaN;
      const match = typeof item.centroid === 'string' ? item.centroid.match(/POINT\\s*\\(\\s*(-?[\\d.]+)\\s+(-?[\\d.]+)\\s*\\)/i) : null;
      if (!match || !Number.isFinite(parsedDate) || parsedDate < cutoff) return [];
      return [{
        id: String(item.code || item.id || item.name),
        title: String(item.name || 'Copernicus EMS activation'),
        category: String(item.category?.name || 'Emergency mapping'),
        countries: (item.countries || []).map((country: any) => country.short_name).filter(Boolean),
        activationTime: timestamp,
        lastUpdate: item.lastUpdate || timestamp,
        status: item.closed ? 'closed' : 'open',
        phase: item.drmPhase || null,
        summary: String(item.search_snippet || ''),
        coordinates: [Number(match[1]), Number(match[2])] as [number, number],
        url: `https://mapping.emergency.copernicus.eu/activations/${encodeURIComponent(String(item.code || ''))}/`,
      }];
    });
    return NextResponse.json({ ok: true, source: 'Copernicus EMS Mapping', fetchedAt: new Date().toISOString(), events }, {
      headers: { 'Cache-Control': 'public, max-age=900, stale-while-revalidate=1800' },
    });
  } catch (error) {
    console.error('[Copernicus EMS feed]', error);
    return NextResponse.json({ ok: false, error: 'Copernicus EMS catalogue unavailable', events: [] }, { status: 502 });
  }
}
