import { NextResponse } from 'next/server';

/** Public GDACS multi-hazard event feed. Source refreshes roughly every six minutes. */
export async function GET() {
  try {
    const to = new Date();
    const from = new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000);
    const date = (value: Date) => value.toISOString().slice(0, 10);
    const params = new URLSearchParams({
      eventlist: 'EQ;TC;FL;WF;VO',
      fromdate: date(from),
      todate: date(to),
      alertlevel: 'red;orange;green',
    });
    const response = await fetch(
      `https://www.gdacs.org/gdacsapi/api/Events/geteventlist/SEARCH?${params.toString()}`,
      { next: { revalidate: 360 }, signal: AbortSignal.timeout(15000) }
    );
    if (!response.ok) throw new Error(`GDACS returned ${response.status}`);
    const payload = await response.json();
    const features = Array.isArray(payload?.features) ? payload.features : [];
    const events = features.flatMap((feature: any) => {
      const coordinates = feature?.geometry?.coordinates;
      if (!Array.isArray(coordinates) || coordinates.length < 2 || !Number.isFinite(Number(coordinates[0])) || !Number.isFinite(Number(coordinates[1]))) return [];
      const properties = feature.properties || {};
      return [{
        id: String(properties.eventid ?? properties.eventId ?? feature.id ?? `${properties.eventtype ?? 'event'}-${coordinates[0]}-${coordinates[1]}`),
        title: String(properties.name ?? properties.eventname ?? properties.title ?? 'GDACS hazard event'),
        eventType: String(properties.eventtype ?? properties.eventType ?? 'HAZARD').toUpperCase(),
        alertLevel: String(properties.alertlevel ?? properties.alertLevel ?? 'green').toLowerCase(),
        country: String(properties.country ?? properties.countryname ?? ''),
        fromDate: properties.fromdate ?? properties.fromDate ?? null,
        toDate: properties.todate ?? properties.toDate ?? null,
        url: properties.url ?? properties.htmllink ?? 'https://www.gdacs.org/',
        coordinates: [Number(coordinates[0]), Number(coordinates[1])],
      }];
    });
    return NextResponse.json({ ok: true, source: 'GDACS', fetchedAt: new Date().toISOString(), events }, {
      headers: { 'Cache-Control': 'public, max-age=360, stale-while-revalidate=900' },
    });
  } catch (error) {
    console.error('[GDACS feed]', error);
    return NextResponse.json({ ok: false, error: 'GDACS disaster feed unavailable' }, { status: 502 });
  }
}
