import { geoEqualEarth, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import iso from 'i18n-iso-countries';
import world from 'world-atlas/countries-110m.json';
import type { Place } from './data';
const W = 960,
  H = 440;
const fc = feature(
  world as never,
  (world as never as { objects: { countries: never } }).objects.countries,
) as unknown as GeoJSON.FeatureCollection;
const land = fc.features.filter((f) => String(f.id) !== '010');
const projection = geoEqualEarth().fitSize([W, H], { type: 'FeatureCollection', features: land } as never);
const path = geoPath(projection).digits(1);
const shapes = land.map((f) => ({ code: iso.numericToAlpha2(String(f.id)) ?? '', d: path(f as never) ?? '' }));
export function mapSvg(counts: Record<string, number>, places: Place[], label: string) {
  const level = (n = 0) => (n === 0 ? 0 : n < 10 ? 1 : n < 100 ? 2 : 3);
  const land = shapes.map((s) => `<path class="m${level(counts[s.code])}" d="${s.d}"/>`).join('');
  const dots = places
    .flatMap((p) => {
      const xy = projection([p.lon, p.lat]);
      return xy ? [`<circle cx="${xy[0].toFixed(1)}" cy="${xy[1].toFixed(1)}" r="3.4"/>`] : [];
    })
    .join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}" class="map">${land}<g class="dots">${dots}</g></svg>`;
}
