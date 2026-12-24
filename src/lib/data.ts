import { problems as raw } from '../../data/problems.mjs';
import recordsFile from '../../data/records.json';
import photosFile from '../../data/photos.json';

export type Risk = 'mild' | 'moderate' | 'severe';
export interface Problem {
  id: string;
  name: string;
  cause: string;
  agent: string | null;
  hosts: string[];
  signs: string[];
  look: string;
  confused: string;
  weather: string;
  act: string[];
  prevent: string[];
  treat: string;
  risk: Risk;
}
export interface Place {
  c: string;
  n: string;
  lat: number;
  lon: number;
  y: number | null;
}
export interface Records {
  key: number;
  name: string;
  total: number;
  countries: Record<string, number>;
  places: Place[];
}
export interface Photo {
  shows: string;
  by: string;
  licence: string;
  page: string;
  width: number;
  height: number;
}

export const problems = raw as Problem[];
export const fetched = recordsFile.fetched;
const records = recordsFile.records as unknown as Record<string, Records | undefined>;
const photos = photosFile as Record<string, Photo | undefined>;
export const recordsOf = (id: string) => {
  const r = records[id];
  return r?.key ? r : undefined;
};
export const photoOf = (id: string) => photos[id];

export const signs: Record<string, { name: string; hint: string }> = {
  spots: { name: 'Spots', hint: 'Separate round or angular marks' },
  rings: { name: 'Target rings', hint: 'Circles inside circles' },
  pustules: { name: 'Rusty bumps', hint: 'Powder that rubs off, orange, brown or white' },
  powder: { name: 'White powder', hint: 'A dusty film on the surface' },
  blotch: { name: 'Large dead patches', hint: 'Brown or black areas that spread' },
  yellowing: { name: 'Yellow leaf', hint: 'The green fades to yellow' },
  interveinal: { name: 'Green veins, yellow between', hint: 'The veins stay green' },
  mosaic: { name: 'Patchy light and dark', hint: 'An uneven green mix' },
  stripes: { name: 'Stripes', hint: 'Lines that follow the veins' },
  scorch: { name: 'Burned edges', hint: 'Dry brown tips and sides' },
  curl: { name: 'Curled or twisted', hint: 'The leaf is out of shape' },
  galls: { name: 'Swellings', hint: 'Thick blisters or lumps' },
  holes: { name: 'Holes', hint: 'Parts are eaten or missing' },
  trails: { name: 'Winding trails', hint: 'Pale tunnels inside the leaf' },
  sooty: { name: 'Black and sticky', hint: 'Dark film over sticky sap' },
  wilt: { name: 'Drooping', hint: 'The leaf hangs down' },
};
export const causes: Record<string, string> = {
  fungus: 'Fungus',
  'water mould': 'Water mould',
  bacteria: 'Bacteria',
  virus: 'Virus',
  insect: 'Insect',
  mite: 'Mite',
  nutrient: 'Missing nutrient',
  environment: 'Growing conditions',
};

/** For organisms with too few open records to draw an honest map, the generally known range. */
export const knownRange: Record<string, string> = {
  'citrus-greening': 'It is widespread in citrus areas of Asia and the Americas, and present in parts of Africa.',
  'cassava-mosaic':
    'Cassava mosaic is common across sub-Saharan Africa. Related viruses occur in India, Sri Lanka and Southeast Asia.',
  'cucumber-mosaic': 'It occurs almost everywhere crops are grown.',
};
export const THIN = 50;
export const isThin = (r: Records) => r.total < THIN;

const region = new Intl.DisplayNames(['en'], { type: 'region' });
export const countryName = (code: string) => {
  try {
    return region.of(code) ?? code;
  } catch {
    return code;
  }
};
const usable = (code: string) => /^[A-Z]{2}$/.test(code) && !['ZZ', 'XZ'].includes(code);
export const countriesOf = (r: Records) =>
  Object.entries(r.countries)
    .filter(([c]) => usable(c))
    .map(([code, n]) => ({ code, n, name: countryName(code) }));

/** Country code -> problems recorded there, most records first. */
export const byCountry = new Map<string, { problem: Problem; n: number }[]>();
for (const problem of problems) {
  const r = recordsOf(problem.id);
  if (r)
    for (const { code, n } of countriesOf(r)) byCountry.set(code, [...(byCountry.get(code) ?? []), { problem, n }]);
}
for (const list of byCountry.values()) list.sort((a, b) => b.n - a.n);

export const licenceName = (url: string) =>
  /zero/.test(url)
    ? 'CC0'
    : /by-sa/.test(url)
      ? 'CC BY-SA 4.0'
      : /licenses\/by\//.test(url)
        ? 'CC BY 4.0'
        : 'Public domain';
export const base = import.meta.env?.BASE_URL?.replace(/\/$/, '') ?? '';
