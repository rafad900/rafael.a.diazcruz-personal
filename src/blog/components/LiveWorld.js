import React from 'react';
import {
  Activity,
  AlertTriangle,
  ExternalLink,
  Globe2,
  MapPin,
  Radio,
  RefreshCw,
  TrainFront,
} from 'lucide-react';
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import {
  combineEvents,
  fetchJson,
  normalizeEarthquakes,
  normalizeNaturalEvents,
  normalizeTransitLines,
  SOURCES,
} from './liveData';

const categoryColors = {
  Earthquakes: '#f47a5c',
  'Severe Storms': '#83a6ff',
  Wildfires: '#f2c14e',
  Volcanoes: '#f47a5c',
};

function cacheGet(key, fallback) {
  try {
    const value = JSON.parse(window.localStorage.getItem(key) || 'null');
    return value || fallback;
  } catch {
    return fallback;
  }
}

function cacheSet(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // A storage denial should not block live data rendering.
  }
}

function relativeTime(value) {
  if (!value) return 'Unknown time';
  const minutes = Math.max(0, Math.round((Date.now() - new Date(value).getTime()) / 60000));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

function FollowEvent({ event }) {
  const map = useMap();
  React.useEffect(() => {
    if (!event?.coordinates?.length) return;
    const [longitude, latitude] = event.coordinates;
    map.flyTo([latitude, longitude], Math.max(map.getZoom(), 4), { duration: 0.7 });
  }, [event, map]);
  return null;
}

function EventMap({ events, selectedId, onSelect }) {
  const selected = events.find((event) => event.id === selectedId);
  return (
    <MapContainer
      center={[20, 0]}
      zoom={2}
      minZoom={2}
      worldCopyJump
      className="live-event-map h-[28rem] w-full"
      aria-label="OpenStreetMap of recent global natural events"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FollowEvent event={selected} />
      {events
        .filter((event) => Number.isFinite(event.coordinates?.[0]) && Number.isFinite(event.coordinates?.[1]))
        .map((event) => {
          const [longitude, latitude] = event.coordinates;
          const color = categoryColors[event.category] || '#68d6bd';
          const isSelected = event.id === selectedId;
          return (
            <CircleMarker
              key={event.id}
              center={[latitude, longitude]}
              radius={isSelected ? 9 : 5}
              pathOptions={{
                color,
                fillColor: color,
                fillOpacity: isSelected ? 0.8 : 0.55,
                weight: isSelected ? 3 : 1,
              }}
              eventHandlers={{ click: () => onSelect(event.id) }}
            >
              <Popup>
                <strong>{event.title}</strong>
                <br />
                {event.category}
                {event.magnitude ? ` · ${event.magnitude}` : ''}
                <br />
                {relativeTime(event.date)}
              </Popup>
            </CircleMarker>
          );
        })}
    </MapContainer>
  );
}

export default function LiveWorld() {
  const [transit, setTransit] = React.useState(() => cacheGet('radc-live-transit', []));
  const [events, setEvents] = React.useState(() => cacheGet('radc-live-events', []));
  const [mode, setMode] = React.useState('all');
  const [category, setCategory] = React.useState('All');
  const [selectedId, setSelectedId] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [updatedAt, setUpdatedAt] = React.useState(null);
  const [transitError, setTransitError] = React.useState('');
  const [eventsError, setEventsError] = React.useState('');
  const transitCountRef = React.useRef(transit.length);
  const eventCountRef = React.useRef(events.length);
  const controllerRef = React.useRef(null);
  const requestIdRef = React.useRef(0);

  const refresh = React.useCallback(async () => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    const isCurrent = () => requestIdRef.current === requestId && !controller.signal.aborted;
    setLoading(true);
    const transitPromise = fetchJson(SOURCES.transit, controller.signal)
      .then((payload) => {
        if (!isCurrent()) return;
        const next = normalizeTransitLines(payload);
        transitCountRef.current = next.length;
        setTransit(next);
        cacheSet('radc-live-transit', next);
        setTransitError('');
      })
      .catch((error) => {
        if (error.name !== 'AbortError' && isCurrent()) {
          setTransitError(
            transitCountRef.current ? 'Showing cached transit status.' : 'Transit source unavailable.',
          );
        }
      });
    const eventsPromise = Promise.allSettled([
      fetchJson(SOURCES.events, controller.signal),
      fetchJson(SOURCES.earthquakes, controller.signal),
    ]).then((results) => {
      if (!isCurrent()) return;
      const natural = results[0].status === 'fulfilled' ? normalizeNaturalEvents(results[0].value) : [];
      const earthquakes = results[1].status === 'fulfilled' ? normalizeEarthquakes(results[1].value) : [];
      if (natural.length || earthquakes.length) {
        const next = combineEvents(natural, earthquakes);
        eventCountRef.current = next.length;
        setEvents(next);
        cacheSet('radc-live-events', next);
        setEventsError('');
      } else if (!eventCountRef.current) {
        setEventsError('Global event sources unavailable.');
      } else {
        setEventsError('Showing cached global events.');
      }
    });
    await Promise.allSettled([transitPromise, eventsPromise]);
    if (isCurrent()) {
      setUpdatedAt(new Date());
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    refresh();
    const timer = window.setInterval(refresh, 60000);
    return () => {
      requestIdRef.current += 1;
      controllerRef.current?.abort();
      window.clearInterval(timer);
    };
  }, [refresh]);

  React.useEffect(() => {
    if (events.length && !selectedId) setSelectedId(events[0].id);
  }, [events, selectedId]);

  const visibleLines = transit.filter((line) => mode === 'all' || line.mode === mode);
  const disrupted = transit.filter((line) => line.severity < 10).length;
  const categories = ['All', ...Array.from(new Set(events.map((event) => event.category)))];
  const visibleEvents = events.filter((event) => category === 'All' || event.category === category);
  const selected = events.find((event) => event.id === selectedId) || visibleEvents[0];

  return (
    <div className="space-y-10">
      <header className="grid gap-6 border-b border-line pb-8 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase text-teal">
            <Radio size={15} aria-hidden="true" /> Public data · Browser fetched
          </p>
          <h1 className="mt-3 text-4xl font-bold text-ink sm:text-5xl">Live systems, live planet.</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-muted">
            London rail service from Transport for London, plus recent natural events from NASA EONET and
            earthquakes from USGS. No API key, account, or location access is required.
          </p>
        </div>
        <div className="border-l-2 border-teal pl-4">
          <p className="text-xs font-bold uppercase text-muted">Updated</p>
          <p className="mt-1 text-sm font-bold text-ink">
            {updatedAt ? updatedAt.toLocaleTimeString() : loading ? 'Connecting...' : 'Unavailable'}
          </p>
          <button
            type="button"
            onClick={() => refresh()}
            className="mt-2 inline-flex items-center gap-2 text-xs font-bold text-teal hover:text-ink"
          >
            <RefreshCw size={13} aria-hidden="true" /> Refresh feeds
          </button>
        </div>
      </header>

      <section aria-labelledby="transit-title" className="border border-line bg-panel">
        <div className="flex flex-col justify-between gap-5 border-b border-line p-5 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase text-teal">
              <TrainFront size={15} aria-hidden="true" /> Transport for London
            </p>
            <h2 id="transit-title" className="mt-1 text-2xl font-bold text-ink">
              Network status
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              ['all', 'All'],
              ['tube', 'Tube'],
              ['overground', 'Overground'],
              ['dlr', 'DLR'],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setMode(value)}
                className={`border px-3 py-2 text-xs font-bold ${mode === value ? 'border-teal bg-teal text-paper' : 'border-line text-muted hover:text-ink'}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-px bg-line sm:grid-cols-3">
          <div className="bg-paper p-4">
            <p className="text-xs font-bold uppercase text-muted">Lines tracked</p>
            <p className="mt-2 text-2xl font-bold text-ink">{transit.length}</p>
          </div>
          <div className="bg-paper p-4">
            <p className="text-xs font-bold uppercase text-muted">Disrupted</p>
            <p className={`mt-2 text-2xl font-bold ${disrupted ? 'text-accent' : 'text-teal'}`}>
              {disrupted}
            </p>
          </div>
          <div className="bg-paper p-4">
            <p className="text-xs font-bold uppercase text-muted">Source</p>
            <a
              href="https://tfl.gov.uk/tube-dlr-overground/status/"
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-teal"
            >
              TfL live status <ExternalLink size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
        {transitError && (
          <p role="alert" className="border-l-2 border-accent bg-accent/10 px-5 py-3 text-sm text-ink">
            {transitError}
          </p>
        )}
        <div className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">
          {visibleLines.map((line) => (
            <article key={line.id} className="bg-paper p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-ink">{line.name}</p>
                  <p className="mt-1 text-[10px] font-bold uppercase text-muted">{line.mode}</p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-bold ${line.severity === 10 ? 'text-teal' : 'text-accent'}`}
                >
                  {line.severity === 10 ? (
                    <Activity size={13} aria-hidden="true" />
                  ) : (
                    <AlertTriangle size={13} aria-hidden="true" />
                  )}
                  {line.status}
                </span>
              </div>
              {line.reason && (
                <p className="mt-3 border-l border-line pl-3 text-xs leading-5 text-muted">{line.reason}</p>
              )}
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="events-title">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase text-teal">
              <Globe2 size={15} aria-hidden="true" /> Global natural events
            </p>
            <h2 id="events-title" className="mt-1 text-3xl font-bold text-ink">
              Planet monitor
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setCategory(value)}
                className={`border px-3 py-2 text-xs font-bold ${category === value ? 'border-teal bg-teal text-paper' : 'border-line text-muted hover:text-ink'}`}
              >
                {value}
              </button>
            ))}
          </div>
        </div>
        {eventsError && (
          <p role="alert" className="mt-5 border-l-2 border-accent bg-accent/10 px-4 py-3 text-sm text-ink">
            {eventsError}
          </p>
        )}
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.8fr)]">
          <div className="overflow-hidden border border-line bg-panel">
            <EventMap events={visibleEvents} selectedId={selected?.id} onSelect={setSelectedId} />
            <div className="border-t border-line px-4 py-3 text-xs text-muted">
              Markers use reported source coordinates. Select a point or event row for details.
            </div>
          </div>
          <aside className="border border-line bg-panel">
            <div className="border-b border-line p-4">
              <p className="text-xs font-bold uppercase text-muted">Selected event</p>
              {selected ? (
                <>
                  <h3 className="mt-2 text-lg font-bold text-ink">{selected.title}</h3>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs">
                    <span className="border border-line px-2 py-1 text-teal">{selected.category}</span>
                    {selected.magnitude && (
                      <span className="border border-line px-2 py-1 text-ink">{selected.magnitude}</span>
                    )}
                  </div>
                  <p className="mt-3 inline-flex items-center gap-2 text-xs text-muted">
                    <MapPin size={13} aria-hidden="true" />
                    {selected.coordinates?.[1]?.toFixed?.(2)}°, {selected.coordinates?.[0]?.toFixed?.(2)}°
                  </p>
                  <p className="mt-2 text-xs text-muted">
                    {relativeTime(selected.date)} · {selected.source}
                  </p>
                  {selected.url && (
                    <a
                      href={selected.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-teal hover:text-ink"
                    >
                      Open primary source <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  )}
                </>
              ) : (
                <p className="mt-2 text-sm text-muted">No event selected.</p>
              )}
            </div>
            <div className="max-h-[26rem] overflow-y-auto">
              {visibleEvents.map((event) => (
                <button
                  key={event.id}
                  type="button"
                  onClick={() => setSelectedId(event.id)}
                  className={`block w-full border-b border-line p-4 text-left last:border-0 ${selected?.id === event.id ? 'bg-teal/5' : 'hover:bg-elevated'}`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className="mt-1 h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: categoryColors[event.category] || '#68d6bd' }}
                    />
                    <div>
                      <p className="text-sm font-bold text-ink">{event.title}</p>
                      <p className="mt-1 text-xs text-muted">
                        {event.category} · {relativeTime(event.date)}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
