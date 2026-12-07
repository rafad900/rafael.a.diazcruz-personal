export const SOURCES = {
  transit: 'https://api.tfl.gov.uk/Line/Mode/tube,dlr,overground/Status',
  events: 'https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=24',
  earthquakes: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson',
};

export function normalizeTransitLines(lines) {
  if (!Array.isArray(lines)) return [];
  return lines
    .map((line) => {
      const status = line.lineStatuses?.[0] || {};
      return {
        id: line.id,
        name: line.name,
        mode: line.modeName,
        severity: Number(status.statusSeverity) || 0,
        status: status.statusSeverityDescription || 'Unknown',
        reason: status.reason || status.disruption?.description || '',
      };
    })
    .sort((left, right) => left.severity - right.severity || left.name.localeCompare(right.name));
}

function latestGeometry(event) {
  return [...(event.geometry || [])].sort((left, right) => new Date(right.date) - new Date(left.date))[0];
}

export function normalizeNaturalEvents(payload) {
  if (!Array.isArray(payload?.events)) return [];
  return payload.events.flatMap((event) => {
    const geometry = latestGeometry(event);
    if (!geometry) return [];
    const category = event.categories?.[0]?.title || 'Natural event';
    return [
      {
        id: event.id,
        title: event.title,
        category,
        date: geometry.date,
        magnitude:
          geometry.magnitudeValue == null
            ? ''
            : `${geometry.magnitudeValue} ${geometry.magnitudeUnit || ''}`.trim(),
        coordinates: geometry.coordinates,
        source: event.sources?.[0]?.id || 'NASA EONET',
        url: event.sources?.[0]?.url || event.link,
        severity: category === 'Severe Storms' ? 3 : category === 'Wildfires' ? 2 : 1,
      },
    ];
  });
}

export function normalizeEarthquakes(payload) {
  if (!Array.isArray(payload?.features)) return [];
  return payload.features.map((event) => ({
    id: `quake-${event.id}`,
    title: event.properties?.title || 'Earthquake',
    category: 'Earthquakes',
    date: event.properties?.time ? new Date(event.properties.time).toISOString() : null,
    magnitude: event.properties?.mag == null ? '' : `M ${event.properties.mag}`,
    coordinates: event.geometry?.coordinates,
    source: 'USGS',
    url: event.properties?.url,
    severity: Number(event.properties?.mag) >= 6 ? 4 : 3,
  }));
}

export function combineEvents(naturalEvents, earthquakes) {
  return [...naturalEvents, ...earthquakes]
    .filter((event) => event.date)
    .sort((left, right) => new Date(right.date) - new Date(left.date))
    .slice(0, 36);
}

export async function fetchJson(url, signal) {
  const response = await fetch(url, { signal, cache: 'no-store' });
  if (!response.ok) throw new Error(`Source returned ${response.status}`);
  return response.json();
}
