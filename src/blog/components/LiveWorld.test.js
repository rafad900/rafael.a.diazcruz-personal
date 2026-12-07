import React from 'react';
import { render, screen } from '@testing-library/react';
import LiveWorld from './LiveWorld';

jest.mock('react-leaflet', () => ({
  MapContainer: ({ children, ...props }) => <div aria-label={props['aria-label']}>{children}</div>,
  TileLayer: () => <div>OpenStreetMap tiles</div>,
  CircleMarker: ({ children }) => <div>{children}</div>,
  Popup: ({ children }) => <div>{children}</div>,
  useMap: () => ({ flyTo: jest.fn(), getZoom: () => 2 }),
}));

const transitPayload = [
  {
    id: 'circle',
    name: 'Circle',
    modeName: 'tube',
    lineStatuses: [
      { statusSeverity: 7, statusSeverityDescription: 'Minor Delays', reason: 'Earlier signal fault' },
    ],
  },
];
const naturalPayload = {
  events: [
    {
      id: 'EONET_TEST',
      title: 'Tropical Cyclone Test',
      categories: [{ title: 'Severe Storms' }],
      geometry: [
        { date: '2026-12-06T00:00:00Z', coordinates: [160, -10], magnitudeValue: 85, magnitudeUnit: 'kts' },
      ],
      sources: [{ id: 'JTWC', url: 'https://example.test/storm' }],
    },
  ],
};
const quakePayload = { features: [] };

beforeEach(() => {
  window.localStorage.clear();
  global.fetch = jest.fn((url) =>
    Promise.resolve({
      ok: true,
      json: async () =>
        url.includes('tfl.gov.uk') ? transitPayload : url.includes('eonet') ? naturalPayload : quakePayload,
    }),
  );
});

afterEach(() => jest.restoreAllMocks());

test('renders live transit and global-event feeds with OSM attribution controls', async () => {
  render(<LiveWorld />);

  expect(await screen.findByText('Circle')).toBeTruthy();
  expect(screen.getByText('Minor Delays')).toBeTruthy();
  expect(screen.getByText('Earlier signal fault')).toBeTruthy();
  expect(screen.getAllByText('Tropical Cyclone Test')).toHaveLength(3);
  expect(screen.getByLabelText('OpenStreetMap of recent global natural events')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Open primary source' }).getAttribute('href')).toBe(
    'https://example.test/storm',
  );
});
