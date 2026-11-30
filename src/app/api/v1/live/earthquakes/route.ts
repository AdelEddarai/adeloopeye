import { NextResponse } from 'next/server';

type USGSEvent = {
  id: string;
  properties: { mag: number | null; place: string | null; time: number; url: string; title: string };
  geometry: { coordinates: [number, number, number] } | null;
};

/**
 * GET /api/v1/live/earthquakes
 * Public USGS all-day GeoJSON feed. Refreshes at most once per minute.
 */
export async function GET() {
  try {
    const response = await fetch(
      'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson',
      { next: { revalidate: 60 }, signal: AbortSignal.timeout(10000) }
    );

    if (!response.ok) {
      return NextResponse.json(
        { ok: false, error: 'USGS earthquake feed unavailable' },
        { status: 502, headers: { 'Cache-Control': 'public, max-age=30' } }
      );
    }

    const payload = await response.json() as { features?: USGSEvent[]; metadata?: { generated?: number } };
    const events = (payload.features || [])
      .filter(event => event.geometry?.coordinates && Number.isFinite(event.properties?.mag))
      .map(event => ({
        id: event.id,
        magnitude: event.properties.mag as number,
        place: event.properties.place || 'Location not reported',
        timestamp: event.properties.time,
        url: event.properties.url,
        title: event.properties.title,
        coordinates: [event.geometry!.coordinates[0], event.geometry!.coordinates[1]] as [number, number],
        depthKm: event.geometry!.coordinates[2],
      }));

    return NextResponse.json(
      { ok: true, source: 'USGS', fetchedAt: new Date().toISOString(), events },
      { headers: { 'Cache-Control': 'public, max-age=60, stale-while-revalidate=300' } }
    );
  } catch (error) {
    console.error('USGS earthquake feed error:', error);
    return NextResponse.json(
      { ok: false, error: 'Unable to retrieve earthquake feed' },
      { status: 502, headers: { 'Cache-Control': 'public, max-age=30' } }
    );
  }
}
