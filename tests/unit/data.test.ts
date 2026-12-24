import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import photosFile from '../../data/photos.json';
import { byCountry, causes, countriesOf, isThin, knownRange, problems, recordsOf, signs } from '../../src/lib/data';
import { leafSvg } from '../../src/lib/leaf';

describe('catalogue', () => {
  it('has unique ids', () => expect(new Set(problems.map((p) => p.id)).size).toBe(problems.length));
  it.each(problems.map((p) => [p.id, p] as const))('%s is complete', (_, p) => {
    expect(p.signs.length).toBeGreaterThan(0);
    for (const s of p.signs) expect(signs).toHaveProperty(s);
    expect(causes).toHaveProperty(p.cause);
    for (const t of [p.look, p.confused, p.weather, p.treat]) expect(t.length).toBeGreaterThan(3);
    expect(p.act.length && p.prevent.length).toBeTruthy();
    expect(['mild', 'moderate', 'severe']).toContain(p.risk);
  });
  it('gives every sign at least one problem', () => {
    for (const s of Object.keys(signs))
      expect(
        problems.some((p) => p.signs.includes(s)),
        s,
      ).toBe(true);
  });
});
describe('records', () => {
  it('exist for every organism and only for organisms', () => {
    for (const p of problems) expect(Boolean(recordsOf(p.id)), p.id).toBe(p.agent !== null);
  });
  it('explain the range in words when records are too thin to map', () => {
    for (const p of problems) {
      const r = recordsOf(p.id);
      if (r && isThin(r)) expect(knownRange, p.id).toHaveProperty(p.id);
    }
  });
  it('never list more records by country than exist', () => {
    for (const p of problems) {
      const r = recordsOf(p.id);
      if (r) expect(countriesOf(r).reduce((s, c) => s + c.n, 0)).toBeLessThanOrEqual(r.total);
    }
  });
  it('round sample locations to one decimal', () => {
    for (const p of problems)
      for (const x of recordsOf(p.id)?.places ?? []) expect(Math.round(x.lat * 10) / 10).toBe(x.lat);
  });
  it('cover Bangladesh', () => expect(byCountry.get('BD')?.length).toBeGreaterThan(5));
});
describe('photos', () => {
  it('have a file, an author, a page and an open licence', () => {
    for (const [id, p] of Object.entries(photosFile)) {
      expect(existsSync(`public/photos/${id}.webp`), id).toBe(true);
      expect(p.by).toBeTruthy();
      expect(p.page).toMatch(/^https?:/);
      expect(p.licence).toMatch(/publicdomain|licenses\/by(-sa)?\//);
    }
  });
});
it('draws every sign', () => {
  for (const s of Object.keys(signs)) expect(leafSvg([s]).length, s).toBeGreaterThan(leafSvg([]).length);
});
