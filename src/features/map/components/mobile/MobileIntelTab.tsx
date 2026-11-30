'use client';

import React, { useState, useMemo } from 'react';
import {
  Newspaper,
  Plane,
  Sparkles,
  ShieldAlert,
  MapPin,
  ExternalLink,
  Clock,
  Filter,
  RefreshCw,
  Flame,
} from 'lucide-react';
import { useLiveNews } from '@/shared/hooks/use-live-news';
import { useLiveFlights } from '@/shared/hooks/use-live-flights';
import { useLiveCyberThreats } from '@/shared/hooks/use-live-cyber-threats';
import { getCoordinatesForLocation } from '@/shared/lib/location-coordinates';
import { useLiveEarthquakes } from '@/shared/hooks/use-live-earthquakes';
import { useLiveMoroccoWeather } from '@/shared/hooks/use-live-morocco-weather';
import { useLiveGdacs } from '@/shared/hooks/use-live-gdacs';
import { useLiveFires } from '@/shared/hooks/use-live-fires';
import { useLiveCopernicus } from '@/shared/hooks/use-live-copernicus';

type Props = {
  onIntelItemClick?: (item: any) => void;
  onFlyToLocation?: (coords: { lat: number; lng: number; zoom?: number }) => void;
};

export function MobileIntelTab({ onIntelItemClick, onFlyToLocation }: Props) {
  const [filter, setFilter] = useState<'ALL' | 'PROTESTS' | 'DISASTERS' | 'WORLD' | 'MOROCCO' | 'CRITICAL' | 'MILITARY' | 'CYBER'>('ALL');

  const newsQuery = useLiveNews('world protests demonstrations strikes elections conflict earthquakes floods wildfires severe weather disasters', 40);
  const flightsQuery = useLiveFlights(undefined, true);
  const cyberQuery = useLiveCyberThreats(true);
  // Separate Morocco-focused coverage so global headlines can be assessed through a local lens.
  const moroccoQuery = useLiveNews('Morocco Moroccan economy trade imports exports food energy fuel water agriculture drought rainfall shipping tourism', 30);
  const earthquakesQuery = useLiveEarthquakes();
  const weatherQuery = useLiveMoroccoWeather();
  const gdacsQuery = useLiveGdacs();
  const firesQuery = useLiveFires();
  const copernicusQuery = useLiveCopernicus();

  // Parse and aggregate feed items
  const intelItems = useMemo(() => {
    const list: any[] = [];

    // News
    if (newsQuery.data?.articles) {
      newsQuery.data.articles.forEach((article, idx) => {
        const text = `${article.title} ${article.description || ''}`.toLowerCase();
        let severity: 'CRITICAL' | 'HIGH' | 'INFO' = 'INFO';
        const isProtest = /protest|demonstrat|rally|march|civil unrest|strike action|general strike/.test(text);
        const isDisaster = /earthquake|wildfire|forest fire|flood|cyclone|hurricane|typhoon|tsunami|volcano|landslide|severe storm/.test(text);
        const category = isProtest ? 'PROTEST' : isDisaster ? 'DISASTER' : 'WORLD';
        if (text.includes('strike') || text.includes('missile') || text.includes('killed') || text.includes('attack')) {
          severity = 'CRITICAL';
        } else if (text.includes('alert') || text.includes('warning') || text.includes('drone') || text.includes('drill')) {
          severity = 'HIGH';
        }

        // Try extracting known city/country coordinates
        let coordinates: [number, number] | undefined;
        let locationLabel: string | undefined;
        if (text.includes('casablanca') || text.includes('casa')) { coordinates = [-7.5898, 33.5731]; locationLabel = 'Casablanca area'; }
        else if (text.includes('rabat')) { coordinates = [-6.8498, 33.9716]; locationLabel = 'Rabat area'; }
        else if (text.includes('tangier') || text.includes('tanger')) { coordinates = [-5.8134, 35.7595]; locationLabel = 'Tangier area'; }
        else if (text.includes('marrakech') || text.includes('kech')) { coordinates = [-7.9811, 31.6295]; locationLabel = 'Marrakech area'; }
        else if (text.includes('agadir')) { coordinates = [-9.5981, 30.4278]; locationLabel = 'Agadir area'; }
        else if (text.includes('laayoune')) { coordinates = [-13.1994, 27.1536]; locationLabel = 'Laayoune area'; }
        else if (text.includes('dakhla')) { coordinates = [-15.9582, 23.7158]; locationLabel = 'Dakhla area'; }
        else if (text.includes('tehran')) { coordinates = [51.389, 35.6892]; locationLabel = 'Tehran area'; }
        else if (text.includes('tel aviv') || text.includes('israel')) { coordinates = [34.7818, 32.0853]; locationLabel = 'Israel (approximate)'; }
        else if (text.includes('beirut') || text.includes('lebanon')) { coordinates = [35.5018, 33.8938]; locationLabel = 'Lebanon (approximate)'; }
        else if (text.includes('red sea')) { coordinates = [38.5, 20.0]; locationLabel = 'Red Sea region'; }
        else if (text.includes('hormuz')) { coordinates = [56.25, 26.56]; locationLabel = 'Strait of Hormuz region'; }
        else if (text.includes('kyiv') || text.includes('ukraine')) { coordinates = [30.5234, 50.4501]; locationLabel = 'Ukraine (approximate)'; }
        else if (text.includes('moscow') || text.includes('russia')) { coordinates = [37.6173, 55.7558]; locationLabel = 'Russia (approximate)'; }
        else if (text.includes('paris') || text.includes('france')) { coordinates = [2.3522, 48.8566]; locationLabel = 'France (approximate)'; }
        else if (text.includes('london') || text.includes('united kingdom') || text.includes('britain')) { coordinates = [-0.1276, 51.5072]; locationLabel = 'United Kingdom (approximate)'; }
        else if (text.includes('washington') || text.includes('united states') || text.includes('u.s.')) { coordinates = [-77.0369, 38.9072]; locationLabel = 'United States (approximate)'; }
        else if (text.includes('sudan') || text.includes('khartoum')) { coordinates = [32.5599, 15.5007]; locationLabel = 'Sudan (approximate)'; }
        else if (text.includes('gaza')) { coordinates = [34.4668, 31.5017]; locationLabel = 'Gaza area (approximate)'; }
        else if (text.includes('tokyo') || text.includes('japan')) { coordinates = [139.6917, 35.6895]; locationLabel = 'Japan (approximate)'; }
        else if (text.includes('jakarta') || text.includes('indonesia')) { coordinates = [106.8456, -6.2088]; locationLabel = 'Indonesia (approximate)'; }
        else if (text.includes('delhi') || text.includes('india')) { coordinates = [77.209, 28.6139]; locationLabel = 'India (approximate)'; }
        else if (text.includes('nairobi') || text.includes('kenya')) { coordinates = [36.8219, -1.2921]; locationLabel = 'Kenya (approximate)'; }
        else if (text.includes('sao paulo') || text.includes('brazil')) { coordinates = [-46.6333, -23.5505]; locationLabel = 'Brazil (approximate)'; }

        list.push({
          id: `news-${idx}`,
          type: 'NEWS',
          category,
          severity,
          title: article.title,
          description: article.description || '',
          source: article.source || 'OSINT WIRE',
          timestamp: article.publishedAt,
          url: article.url,
          coordinates,
          locationLabel,
        });
      });
    }

    // Morocco Watch: news mentioning Morocco, grouped by possible exposure pathway.
    // These are editorial topic tags, not proof that a global event has affected Morocco.
    if (moroccoQuery.data?.articles) {
      moroccoQuery.data.articles.forEach((article, idx) => {
        const text = `${article.title} ${article.description || ''}`.toLowerCase();
        let impactLabel = 'Morocco-related coverage';
        if (/shipping|freight|port|suez|gibraltar|supply chain|container/.test(text)) impactLabel = 'Trade & shipping';
        else if (/oil|gas|energy|fuel|electricity|power prices/.test(text)) impactLabel = 'Energy & fuel';
        else if (/wheat|grain|food price|fertilizer|harvest|crop|agriculture/.test(text)) impactLabel = 'Food & agriculture';
        else if (/drought|water|rainfall|heatwave|heat wave|reservoir|dam/.test(text)) impactLabel = 'Water & climate';
        else if (/tourism|airline|flight|travel|hotel/.test(text)) impactLabel = 'Tourism & travel';
        const severity: 'HIGH' | 'INFO' = /warning|alert|surge|shortage|disruption|record high/.test(text) ? 'HIGH' : 'INFO';
        list.push({
          id: `morocco-${idx}`,
          type: 'MOROCCO',
          category: 'MOROCCO',
          severity,
          title: article.title,
          description: article.description || '',
          source: article.source || 'NEWS SOURCE',
          timestamp: article.publishedAt,
          url: article.url,
          impactLabel,
          locationLabel: 'Morocco relevance · not event location',
        });
      });
    }

    // Verified public earthquake observations from the USGS all-day GeoJSON feed.
    if (earthquakesQuery.data?.events) {
      earthquakesQuery.data.events.forEach(event => {
        const isMorocco = /morocco/i.test(event.place);
        list.push({
          id: `earthquake-${event.id}`,
          type: 'EARTHQUAKE',
          category: 'DISASTER',
          moroccoRelevant: isMorocco,
          severity: 'INFO',
          title: `M${event.magnitude.toFixed(1)} earthquake · ${event.place}`,
          description: `Depth ${Math.round(event.depthKm)} km · Magnitude is not a measure of local damage.`,
          source: 'USGS EARTHQUAKE FEED',
          timestamp: event.timestamp,
          url: event.url,
          coordinates: event.coordinates,
          locationLabel: event.place,
          impactLabel: isMorocco ? 'Earthquake · Morocco region' : undefined,
        });
      });
    }

    // GDACS official multi-hazard alerts (earthquakes, cyclones, floods, fires, volcanoes).
    if (gdacsQuery.data?.events) {
      gdacsQuery.data.events.forEach(event => {
        const moroccoRelevant = /morocco/i.test(event.country) || (event.coordinates[0] >= -20 && event.coordinates[0] <= 5 && event.coordinates[1] >= 15 && event.coordinates[1] <= 45);
        list.push({
          id: `gdacs-${event.id}`, type: 'GDACS', category: 'DISASTER', moroccoRelevant,
          severity: event.alertLevel === 'red' ? 'CRITICAL' : event.alertLevel === 'orange' ? 'HIGH' : 'INFO',
          title: event.title, description: `${event.eventType} · ${event.country || 'Location details in source'} · GDACS ${event.alertLevel} alert`,
          source: 'GDACS', timestamp: event.fromDate || gdacsQuery.data.fetchedAt, url: event.url,
          coordinates: event.coordinates, locationLabel: event.country || 'Reported event location',
          impactLabel: moroccoRelevant ? 'Regional hazard watch' : undefined,
        });
      });
    }

    // Copernicus EMS Mapping activation catalogue (public emergency mapping products).
    if (copernicusQuery.data?.events) {
      copernicusQuery.data.events.forEach(event => {
        const moroccoRelevant = event.countries.some(country => /morocco/i.test(country)) || (event.coordinates[0] >= -20 && event.coordinates[0] <= 5 && event.coordinates[1] >= 15 && event.coordinates[1] <= 45);
        list.push({
          id: `copernicus-${event.id}`, type: 'COPERNICUS', category: 'DISASTER', moroccoRelevant,
          severity: event.status === 'open' ? 'HIGH' : 'INFO', title: event.title,
          description: `${event.category} · ${event.countries.join(', ') || 'Country not listed'} · ${event.status} mapping activation. ${event.summary}`,
          source: 'COPERNICUS EMS', timestamp: event.lastUpdate, url: event.url,
          coordinates: event.coordinates, locationLabel: event.countries.join(', ') || 'Activation area',
          impactLabel: moroccoRelevant ? 'Morocco / nearby regional mapping' : undefined,
        });
      });
    }

    // NASA satellite active-fire detections. A hotspot is a detection, not a confirmed ground fire.
    if (firesQuery.data?.events) {
      firesQuery.data.events.forEach(event => {
        const moroccoRelevant = event.longitude >= -20 && event.longitude <= 5 && event.latitude >= 15 && event.latitude <= 45;
        list.push({
          id: event.id, type: 'FIRE', category: 'DISASTER', moroccoRelevant, severity: 'INFO',
          title: `Satellite fire hotspot · ${event.latitude.toFixed(2)}, ${event.longitude.toFixed(2)}`,
          description: `VIIRS satellite detection · confidence ${event.confidence} · ${event.acquiredAt}. A hotspot needs confirmation; it does not establish fire size or impact.`,
          source: 'NASA FIRMS', timestamp: event.acquiredAt, coordinates: [event.longitude, event.latitude],
          locationLabel: 'Satellite detection (approx.)', impactLabel: moroccoRelevant ? 'Morocco region · verify locally' : undefined,
        });
      });
    }

    // Morocco weather station points from Open-Meteo model output (not ground-station observations).
    if (weatherQuery.data?.locations) {
      weatherQuery.data.locations.forEach(location => {
        list.push({
          id: `weather-${location.name}`, type: 'WEATHER', category: 'MOROCCO', severity: location.windGustKmh >= 70 || location.temperatureC >= 40 ? 'HIGH' : 'INFO',
          title: `${location.name} · ${Math.round(location.temperatureC)}°C`,
          description: `Feels like ${Math.round(location.feelsLikeC)}°C · wind ${Math.round(location.windKmh)} km/h · gusts ${Math.round(location.windGustKmh)} km/h · rain ${location.precipitationMm} mm`,
          source: 'OPEN-METEO MODEL', timestamp: location.observedAt, coordinates: [location.longitude, location.latitude],
          locationLabel: `${location.name}, Morocco`, impactLabel: 'Morocco weather',
        });
      });
    }

    // High Priority Flights
    if (flightsQuery.data?.flights) {
      const milFlights = flightsQuery.data.flights
        .filter((f: any) => f.callsign?.includes('MIL') || f.callsign?.startsWith('RCH') || f.altitude > 40000)
        .slice(0, 4);

      milFlights.forEach((f: any) => {
        list.push({
          id: `flight-${f.id}`,
          type: 'FLIGHT',
          severity: 'HIGH',
          title: `AIR RECON: ${f.callsign || f.id}`,
          description: `Altitude ${Math.round(f.altitude)}ft · Speed ${Math.round(f.speedKnots || 450)}kn`,
          source: 'ADS-B TELEMETRY',
          timestamp: new Date().toISOString(),
          coordinates: f.position,
        });
      });
    }

    // Cyber Threats
    if (cyberQuery.data?.threats) {
      cyberQuery.data.threats.slice(0, 4).forEach((t: any) => {
        list.push({
          id: `cyber-${t.id}`,
          type: 'CYBER',
          severity: t.severity === 'CRITICAL' ? 'CRITICAL' : 'HIGH',
          title: `CYBER ATTACK: ${t.type} VECTOR`,
          description: `Targeting infrastructure from ${t.sourceCountry} ➔ ${t.targetCountry}`,
          source: 'CYBER INTELLIGENCE',
          timestamp: new Date().toISOString(),
          coordinates: t.position,
        });
      });
    }

    return list;
  }, [newsQuery.data, moroccoQuery.data, earthquakesQuery.data, gdacsQuery.data, firesQuery.data, copernicusQuery.data, weatherQuery.data, flightsQuery.data, cyberQuery.data]);

  const filteredItems = useMemo(() => {
    if (filter === 'ALL') return intelItems;
    if (filter === 'CRITICAL') return intelItems.filter(i => i.severity === 'CRITICAL');
    if (filter === 'PROTESTS') return intelItems.filter(i => i.category === 'PROTEST');
    if (filter === 'DISASTERS') return intelItems.filter(i => i.category === 'DISASTER');
    if (filter === 'WORLD') return intelItems.filter(i => i.type === 'NEWS');
    if (filter === 'MOROCCO') return intelItems.filter(i => i.category === 'MOROCCO' || i.moroccoRelevant);
    if (filter === 'MILITARY') return intelItems.filter(i => i.type === 'FLIGHT' || i.type === 'NEWS');
    if (filter === 'CYBER') return intelItems.filter(i => i.type === 'CYBER');
    return intelItems;
  }, [intelItems, filter]);

  const handleCardClick = (item: any) => {
    if (item.coordinates && onFlyToLocation) {
      onFlyToLocation({
        lng: item.coordinates[0],
        lat: item.coordinates[1],
        zoom: item.type === 'FLIGHT' ? 8.5 : ['EARTHQUAKE', 'GDACS', 'FIRE', 'COPERNICUS'].includes(item.type) ? 5.5 : 10.5,
      });
    }
    if (onIntelItemClick) {
      onIntelItemClick(item);
    }
  };

  return (
    <div className="space-y-3 pb-12 font-mono text-xs">
      {/* ── Filter Chips ── */}
      <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar pb-1">
        {(['ALL', 'PROTESTS', 'DISASTERS', 'WORLD', 'MOROCCO', 'CRITICAL', 'MILITARY', 'CYBER'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-3 py-1 rounded-sm text-[10px] font-bold shrink-0 border transition-all ${
              filter === tab
                ? 'bg-cyan-950/80 border-cyan-400 text-cyan-300 shadow-[0_0_8px_rgba(6,182,212,0.2)]'
                : 'bg-zinc-950/70 border-zinc-800 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {tab === 'CRITICAL' && '🔴 '}
            {tab === 'PROTESTS' && '📢 '}
            {tab === 'DISASTERS' && '🌋 '}
            {tab === 'WORLD' && '🌐 '}
            {tab === 'MOROCCO' && '🇲🇦 '}
            {tab === 'MILITARY' && '✈️ '}
            {tab === 'CYBER' && '⚡ '}
            {tab} {filter === tab && `(${filteredItems.length})`}
          </button>
        ))}

        <div className="ml-auto flex items-center gap-1 text-[9px] text-zinc-500 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>AUTO-REFRESH</span>
        </div>
      </div>

      {/* ── Item List ── */}
      {filter === 'MOROCCO' && (
        <div className="px-2 py-2 border-l-2 border-amber-500/70 bg-amber-950/20 text-[10px] leading-relaxed text-zinc-300">
          Morocco-focused coverage, grouped by possible exposure pathway. A topic match is not proof of direct impact; check the linked source and date.
        </div>
      )}
      <div className="space-y-2">
        {newsQuery.isLoading && intelItems.length === 0 ? (
          <div className="p-8 text-center text-zinc-500 text-[11px]">
            <RefreshCw size={18} className="mx-auto mb-2 animate-spin text-cyan-400" />
            SYNCHRONIZING GLOBAL INTELLIGENCE WIRE...
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="p-8 text-center text-zinc-500 text-[11px]">
            NO ACTIVE EVENTS MATCHING FILTER CRITERIA
          </div>
        ) : (
          filteredItems.map(item => (
            <div
              key={item.id}
              onClick={() => handleCardClick(item)}
              className="p-3 rounded-sm bg-zinc-950/80 border border-zinc-800/80 hover:border-cyan-500/50 hover:bg-zinc-900/60 transition-all active:scale-[0.99] cursor-pointer space-y-1.5 group"
            >
              {/* Header: Source, Badge, Timestamp */}
              <div className="flex items-center justify-between text-[9px]">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`px-1.5 py-0.2 rounded-2xs font-bold ${
                      item.severity === 'CRITICAL'
                        ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                        : item.severity === 'HIGH'
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                        : 'bg-blue-500/20 text-blue-400 border border-blue-500/40'
                    }`}
                  >
                    {item.severity}
                  </span>
                  <span className="text-zinc-400 font-bold uppercase">{item.source}</span>
                </div>

                {item.coordinates && (
                  <span className="flex items-center gap-0.5 text-cyan-400 text-[8.5px] font-bold group-hover:underline">
                    <MapPin size={9} />
                    {item.locationLabel || 'APPROX. AREA'}
                  </span>
                )}
              </div>

              {item.impactLabel && (
                <div className="inline-flex max-w-full rounded-sm border border-amber-500/30 bg-amber-950/30 px-1.5 py-0.5 text-[9px] font-bold text-amber-300">
                  MOROCCO LENS · {item.impactLabel}
                </div>
              )}

              {/* Title */}
              <div className="font-bold text-zinc-100 text-[11.5px] leading-snug line-clamp-2">
                {item.title}
              </div>

              {/* Snippet */}
              {item.description && (
                <div className="text-zinc-400 text-[10.5px] line-clamp-2 leading-relaxed">
                  {item.description}
                </div>
              )}

              {/* Footer / URL */}
              <div className="flex items-center justify-between pt-1 border-t border-zinc-900 text-[8.5px] text-zinc-500">
                <span className="flex items-center gap-1">
                  <Clock size={9} />
                  {item.timestamp ? new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'JUST NOW'}
                </span>

                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={e => e.stopPropagation()}
                    className="flex items-center gap-0.5 text-zinc-400 hover:text-cyan-300"
                  >
                    ORIGIN SOURCE <ExternalLink size={8} />
                  </a>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
