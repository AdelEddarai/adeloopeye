import { NextResponse } from 'next/server';

/** NASA FIRMS requires a free MAP_KEY stored server-side as NASA_FIRMS_MAP_KEY. */
export async function GET() {
  const mapKey = process.env.NASA_FIRMS_MAP_KEY;
  if (!mapKey) {
    return NextResponse.json({
      ok: false,
      configured: false,
      source: 'NASA FIRMS',
      error: 'NASA_FIRMS_MAP_KEY is not configured',
      setupUrl: 'https://firms.modaps.eosdis.nasa.gov/api/map_key/',
      events: [],
    }, { headers: { 'Cache-Control': 'no-store' } });
  }

  try {
    // North Africa + Mediterranean + southern Europe coverage; 24-hour VIIRS detections.
    const area = '-20,15,45,50';
    const url = `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${encodeURIComponent(mapKey)}/VIIRS_SNPP_NRT/${area}/1`;
    const response = await fetch(url, { next: { revalidate: 900 }, signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`NASA FIRMS returned ${response.status}`);
    const csv = await response.text();
    const lines = csv.trim().split(/\\r?\\n/);
    const headers = (lines.shift() || '').split(',').map(value => value.trim());
    const index = (name: string) => headers.indexOf(name);
    const latIndex = index('latitude');
    const lonIndex = index('longitude');
    const events = lines.slice(0, 2500).flatMap((line, row) => {
      const values = line.split(',');
      const latitude = Number(values[latIndex]);
      const longitude = Number(values[lonIndex]);
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return [];
      return [{
        id: `firms-${row}-${values[index('acq_date')] || ''}-${values[index('acq_time')] || ''}`,
        latitude,
        longitude,
        brightness: Number(values[index('bright_ti4')]) || null,
        confidence: values[index('confidence')] || 'unknown',
        satellite: values[index('satellite')] || 'VIIRS',
        acquiredAt: `${values[index('acq_date')] || ''} ${values[index('acq_time')] || ''}`.trim(),
      }];
    });
    return NextResponse.json({ ok: true, configured: true, source: 'NASA FIRMS VIIRS SNPP NRT', fetchedAt: new Date().toISOString(), events }, {
      headers: { 'Cache-Control': 'public, max-age=900, stale-while-revalidate=1800' },
    });
  } catch (error) {
    console.error('[NASA FIRMS feed]', error);
    return NextResponse.json({ ok: false, configured: true, source: 'NASA FIRMS', error: 'NASA FIRMS fire feed unavailable', events: [] }, { status: 502 });
  }
}
