// Draws a backlit leaf showing one or more signs. Everything is generated, so each sign is always shown the same way.
const LEAF = 'M100 14C148 40 176 88 170 138C165 184 134 214 100 230C66 214 35 184 30 138C24 88 52 40 100 14Z';
const VEINS = [
  [60, 32],
  [88, 58],
  [118, 66],
  [148, 66],
  [178, 52],
];
const rng = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const inside = (x: number, y: number) => {
  const t = (y - 122) / 108;
  return Math.abs(x - 100) < 66 * Math.sqrt(Math.max(0, 1 - t * t)) - 6;
};
const scatter = (n: number, seed: number, gap: number) => {
  const r = rng(seed),
    pts: [number, number, number][] = [];
  for (let i = 0; i < 900 && pts.length < n; i++) {
    const x = 34 + r() * 132,
      y = 26 + r() * 192,
      k = r();
    if (inside(x, y) && pts.every(([a, b]) => (a - x) ** 2 + (b - y) ** 2 > gap * gap))
      pts.push([+x.toFixed(1), +y.toFixed(1), k]);
  }
  return pts;
};
const veinPath = VEINS.map(
  ([y, w]) =>
    `M100 ${y + 14}Q${100 - w! / 2} ${y} ${100 - w!} ${y! - 12}M100 ${y + 14}Q${100 + w! / 2} ${y} ${100 + w!} ${y! - 12}`,
).join('');
const c = (x: number, y: number, r: number, fill: string, extra = '') =>
  `<circle cx="${x}" cy="${y}" r="${r.toFixed(1)}" fill="${fill}" ${extra}/>`;

const draw: Record<string, () => string> = {
  spots: () =>
    scatter(15, 11, 24)
      .map(([x, y, k]) => c(x, y, 7 + k * 4, '#e8d24a', 'opacity=".75"') + c(x, y, 4 + k * 3, '#4a2412'))
      .join(''),
  rings: () =>
    scatter(5, 5, 46)
      .map(([x, y, k]) => {
        const s = 13 + k * 6;
        return (
          c(x, y, s + 5, '#ecd94f', 'opacity=".8"') +
          c(x, y, s, '#8a5a2b') +
          c(x, y, s * 0.68, '#5e3517') +
          c(x, y, s * 0.4, '#a87440') +
          c(x, y, s * 0.16, '#3b1d0c')
        );
      })
      .join(''),
  pustules: () =>
    scatter(48, 23, 11)
      .map(
        ([x, y, k]) =>
          c(x, y, 4.6 + k, '#f3d25a', 'opacity=".6"') + c(x, y, 2.4 + k * 1.6, k > 0.5 ? '#e0601c' : '#c24712'),
      )
      .join(''),
  powder: () =>
    scatter(13, 31, 26)
      .map(([x, y, k]) => c(x, y, 12 + k * 9, '#fff', 'opacity=".72" filter="url(#soft)"'))
      .join(''),
  blotch: () =>
    '<path d="M22 90C60 84 92 112 86 150C82 182 62 196 40 190Z" fill="#d9c04a"/><path d="M20 98C54 94 82 118 76 148C72 174 56 186 38 184Z" fill="#4b2a18"/><path d="M178 60C150 58 128 74 130 96C134 112 160 116 180 104Z" fill="#5a331c"/>',
  yellowing: () => '<rect x="20" y="10" width="160" height="225" fill="#f0d63c" opacity=".88"/>',
  interveinal: () =>
    `<rect x="20" y="10" width="160" height="225" fill="#f2dc55" opacity=".92"/><path d="M100 14V232${veinPath}" fill="none" stroke="#2f8f3e" stroke-width="8" stroke-linecap="round"/>`,
  mosaic: () =>
    scatter(24, 47, 20)
      .map(
        ([x, y, k]) =>
          `<path d="M${x - 11} ${y}L${x - 3} ${y - 10 - k * 5}L${x + 11} ${y - 5}L${x + 9} ${y + 9}L${x - 5} ${y + 10}Z" fill="${k > 0.5 ? '#e9e36b' : '#c4dc6a'}" opacity=".9"/>`,
      )
      .join(''),
  stripes: () =>
    [-54, -38, -23, 23, 38, 54]
      .map(
        (d, i) =>
          `<path d="M${100 + d} ${58 + i * 5}Q${100 + d * 1.1} 124 ${100 + d * 0.8} ${182 - i * 4}" stroke="${i % 2 ? '#e7b62c' : '#b5651d'}" stroke-width="${6 + (i % 3)}" stroke-linecap="round" fill="none"/>`,
      )
      .join(''),
  scorch: () =>
    `<path d="${LEAF}" fill="none" stroke="#e9cf45" stroke-width="52"/><path d="${LEAF}" fill="none" stroke="#7a4420" stroke-width="34"/>`,
  curl: () =>
    '<path d="M30 60C70 78 62 190 40 212L10 200V60Z" fill="#c9df86"/><path d="M170 60C130 78 138 190 160 212L190 200V60Z" fill="#b8d274"/><path d="M34 62C68 82 62 186 44 210M166 62C132 82 138 186 156 210" stroke="#1d6b34" stroke-width="3" fill="none"/>',
  galls: () =>
    scatter(10, 71, 32)
      .map(([x, y, k]) => c(x, y, 11 + k * 5, '#b8373f') + c(x - 3, y - 4, 4 + k * 2, '#f08d86'))
      .join(''),
  holes: () =>
    scatter(8, 91, 36)
      .map(
        ([x, y, k]) =>
          `<path d="M${x - 12} ${y}Q${x - 8} ${y - 15 - k * 6} ${x + 3} ${y - 11}Q${x + 17} ${y - 5} ${x + 11} ${y + 8}Q${x} ${y + 17} ${x - 12} ${y}Z" fill="var(--ground,#0d3521)" stroke="#a5813f" stroke-width="2"/>`,
      )
      .join(''),
  trails: () =>
    '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path id="t" d="M62 66C92 50 84 88 62 92S52 120 80 116S86 146 62 148S62 176 88 172M140 84C116 76 122 104 142 106S140 132 122 134S124 160 142 158" stroke="#eef3cf" stroke-width="9"/><path d="M62 66C92 50 84 88 62 92S52 120 80 116S86 146 62 148S62 176 88 172M140 84C116 76 122 104 142 106S140 132 122 134S124 160 142 158" stroke="#6b5a30" stroke-width="1.6"/></g>',
  sooty: () =>
    scatter(17, 53, 21)
      .map(([x, y, k]) => c(x, y, 13 + k * 8, '#0c0f0d', 'opacity=".66" filter="url(#soft)"'))
      .join('') +
    '<ellipse cx="72" cy="92" rx="5" ry="8" fill="#ffe9a8" opacity=".9"/><ellipse cx="126" cy="142" rx="4" ry="7" fill="#ffe9a8" opacity=".9"/>',
  wilt: () => '<rect x="20" y="10" width="160" height="225" fill="#a9a04a" opacity=".5"/>',
};
let uid = 0;
/** The first sign is drawn at full strength; a second one is layered over it. */
export function leafSvg(signs: string[] = [], label?: string): string {
  const id = `l${++uid}`,
    order = [...signs]
      .slice(0, 2)
      .sort(
        (a, b) => Number(b === 'yellowing' || b === 'interveinal') - Number(a === 'yellowing' || a === 'interveinal'),
      );
  const marks = order
    .map((s) => draw[s]?.() ?? '')
    .join('')
    .replaceAll('#soft', `#${id}s`)
    .replace(' id="t"', '');
  const droop = signs.includes('wilt')
    ? ' transform="translate(100 128) rotate(164) scale(.9) translate(-100 -128)"'
    : '';
  return `<svg viewBox="0 0 200 256" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'} class="leaf"><defs><radialGradient id="${id}g" cx=".5" cy=".45" r=".62"><stop offset="0" stop-color="#b9e36a"/><stop offset=".55" stop-color="#5fb548"/><stop offset="1" stop-color="#268241"/></radialGradient><clipPath id="${id}c"><path d="${LEAF}"/></clipPath><filter id="${id}s" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.5"/></filter></defs><g${droop}><path d="M100 226Q101 242 108 253" stroke="#4d9a43" stroke-width="5" stroke-linecap="round" fill="none"/><path d="${LEAF}" fill="url(#${id}g)"/><g clip-path="url(#${id}c)"><path d="M100 14V232${veinPath}" fill="none" stroke="#dcf3a2" stroke-width="2" opacity=".75"/>${marks}</g></g></svg>`;
}
