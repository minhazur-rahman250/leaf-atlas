// Fetches country counts, sample places and openly licensed photos for every organism in the catalogue.
// Run: node scripts/fetch-gbif.mjs   (writes data/records.json)
import { writeFile } from 'node:fs/promises';
import { problems } from '../data/problems.mjs';
const API = 'https://api.gbif.org/v1';
const get = async (url) => {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(url, { signal: AbortSignal.timeout(30000) }).catch(() => null);
    if (r?.ok) return r.json();
    await new Promise((s) => setTimeout(s, 1500 * (i + 1)));
  }
  throw new Error('GBIF failed: ' + url);
};
const openLicence = (l = '') => /publicdomain\/(zero|mark)|licenses\/by\/|licenses\/by-sa\//.test(l);
const strip = (s = '') => s.replace(/<[^>]+>/g, '').trim();

async function one(p) {
  const m = await get(`${API}/species/match?name=${encodeURIComponent(p.agent)}`);
  const key = m.acceptedUsageKey ?? m.usageKey;
  if (!key || m.matchType === 'HIGHERRANK' || m.matchType === 'NONE')
    return [p.id, { key: null, match: m.matchType, agent: p.agent }];
  const base = `${API}/occurrence/search?taxonKey=${key}&occurrenceStatus=PRESENT`;
  const [all, spots, pics] = await Promise.all([
    get(`${base}&limit=0&facet=country&facetLimit=250`),
    get(`${base}&hasCoordinate=true&hasGeospatialIssue=false&limit=300`),
    get(`${base}&mediaType=StillImage&basisOfRecord=HUMAN_OBSERVATION&license=CC0_1_0&license=CC_BY_4_0&limit=40`),
  ]);
  const seen = new Set(),
    places = [];
  for (const o of spots.results) {
    const name = [o.locality ?? o.municipality ?? o.county, o.stateProvince]
      .filter(Boolean)
      .map(strip)
      .filter((x) => x.length < 60)
      .join(', ');
    const id = o.countryCode + '|' + (o.stateProvince ?? name);
    if (!name || !o.countryCode || seen.has(id)) continue;
    seen.add(id);
    // One decimal is about 11 km: enough for a world map, without pointing at someone's garden.
    places.push({
      c: o.countryCode,
      n: o.stateProvince ? strip(o.stateProvince) : name,
      lat: +o.decimalLatitude.toFixed(1),
      lon: +o.decimalLongitude.toFixed(1),
      y: o.year ?? null,
    });
  }
  const photos = pics.results
    .flatMap((o) =>
      (o.media ?? [])
        .filter((x) => x.identifier && openLicence(x.license))
        .slice(0, 1)
        .map((x) => ({
          url: x.identifier,
          by: strip(x.rightsHolder ?? x.creator ?? 'Unknown'),
          licence: x.license,
          page: x.references ?? `https://www.gbif.org/occurrence/${o.key}`,
        })),
    )
    .slice(0, 8);
  return [
    p.id,
    {
      key,
      name: m.canonicalName ?? m.scientificName,
      total: all.count,
      countries: Object.fromEntries((all.facets[0]?.counts ?? []).map((c) => [c.name, c.count])),
      places: places.slice(0, 60),
      photos,
    },
  ];
}
const queue = problems.filter((p) => p.agent),
  out = {};
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let p; (p = queue.shift());) {
      const [id, r] = await one(p).catch((e) => [p.id, { key: null, error: String(e) }]);
      out[id] = r;
    }
  }),
);
const sorted = Object.fromEntries(problems.filter((p) => out[p.id]).map((p) => [p.id, out[p.id]]));
await writeFile(
  new URL('../data/records.json', import.meta.url),
  JSON.stringify({ fetched: new Date().toISOString().slice(0, 10), records: sorted }),
);
for (const [id, r] of Object.entries(sorted))
  console.log(
    id,
    r.key
      ? `${r.name} n=${r.total} countries=${Object.keys(r.countries).length} places=${r.places.length} photos=${r.photos.length}`
      : 'NO MATCH ' + JSON.stringify(r),
  );
