import {
  combineEvents,
  normalizeEarthquakes,
  normalizeNaturalEvents,
  normalizeTransitLines,
} from './liveData';

test('normalizes transit status and puts disruptions first', () => {
  const lines = normalizeTransitLines([
    {
      id: 'good',
      name: 'Good',
      modeName: 'tube',
      lineStatuses: [{ statusSeverity: 10, statusSeverityDescription: 'Good Service' }],
    },
    {
      id: 'delay',
      name: 'Delay',
      modeName: 'tube',
      lineStatuses: [
        { statusSeverity: 7, statusSeverityDescription: 'Minor Delays', reason: 'Signal fault' },
      ],
    },
  ]);

  expect(lines.map((line) => line.id)).toEqual(['delay', 'good']);
  expect(lines[0].reason).toBe('Signal fault');
});

test('normalizes EONET latest geometry and ignores events without points', () => {
  const events = normalizeNaturalEvents({
    events: [
      {
        id: 'a',
        title: 'Cyclone A',
        categories: [{ title: 'Severe Storms' }],
        geometry: [
          { date: '2026-12-01T00:00:00Z', coordinates: [1, 2], magnitudeValue: 20, magnitudeUnit: 'kts' },
          { date: '2026-12-02T00:00:00Z', coordinates: [3, 4], magnitudeValue: 35, magnitudeUnit: 'kts' },
        ],
        sources: [{ id: 'JTWC', url: 'https://example.test' }],
      },
      { id: 'b', title: 'No geometry', geometry: [] },
    ],
  });

  expect(events).toHaveLength(1);
  expect(events[0]).toEqual(
    expect.objectContaining({ category: 'Severe Storms', magnitude: '35 kts', coordinates: [3, 4] }),
  );
});

test('merges USGS and NASA events newest first', () => {
  const natural = [{ id: 'fire', date: '2026-12-05T00:00:00Z' }];
  const quakes = normalizeEarthquakes({
    features: [
      {
        id: 'q1',
        properties: { title: 'M 5.0 - Coast', mag: 5, time: Date.parse('2026-12-06T00:00:00Z') },
        geometry: { coordinates: [1, 2, 10] },
      },
    ],
  });

  expect(combineEvents(natural, quakes).map((event) => event.id)).toEqual(['quake-q1', 'fire']);
});
