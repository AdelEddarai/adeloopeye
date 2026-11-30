import { NextResponse } from 'next/server';

const CITIES = [
  { name: 'Tangier', latitude: 35.7595, longitude: -5.8340 },
  { name: 'Rabat', latitude: 34.0209, longitude: -6.8416 },
  { name: 'Casablanca', latitude: 33.5731, longitude: -7.5898 },
  { name: 'Marrakech', latitude: 31.6295, longitude: -7.9811 },
  { name: 'Agadir', latitude: 30.4278, longitude: -9.5981 },
  { name: 'Fes', latitude: 34.0331, longitude: -5.0003 },
  { name: 'Oujda', latitude: 34.6814, longitude: -1.9086 },
  { name: 'Laayoune', latitude: 27.1536, longitude: -13.2033 },
];

export async function GET() {
  try {
    const params = new URLSearchParams({
      latitude: CITIES.map(city => city.latitude).join(','),
      longitude: CITIES.map(city => city.longitude).join(','),
      current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,wind_speed_10m,wind_gusts_10m,weather_code',
      timezone: 'Africa/Casablanca',
    });
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) throw new Error(`Open-Meteo returned ${response.status}`);
    const payload = await response.json();
    const rows = Array.isArray(payload) ? payload : [payload];
    const locations = CITIES.map((city, index) => {
      const current = rows[index]?.current;
      return current ? {
        ...city,
        observedAt: current.time,
        temperatureC: current.temperature_2m,
        feelsLikeC: current.apparent_temperature,
        humidityPercent: current.relative_humidity_2m,
        precipitationMm: current.precipitation,
        windKmh: current.wind_speed_10m,
        windGustKmh: current.wind_gusts_10m,
        weatherCode: current.weather_code,
      } : null;
    }).filter(Boolean);
    return NextResponse.json({ ok: true, source: 'Open-Meteo', fetchedAt: new Date().toISOString(), locations }, {
      headers: { 'Cache-Control': 'public, max-age=900, stale-while-revalidate=1800' },
    });
  } catch (error) {
    console.error('[Morocco weather]', error);
    return NextResponse.json({ ok: false, error: 'Morocco weather feed unavailable' }, { status: 502 });
  }
}
