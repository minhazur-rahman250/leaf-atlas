import sharp from 'sharp';
import { writeFileSync } from 'node:fs';
import { leafSvg } from '../src/lib/leaf.ts';
const ids = ['spots', 'pustules', 'interveinal', 'trails', 'rings'];
const nest = (s: string, x: number) =>
  s.replace('<svg ', `<svg x="${x}" y="70" width="210" height="270" `).replaceAll('var(--ground,#0d3521)', '#0d3521');
await sharp(
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#0d3521"/>${ids.map((s, i) => nest(leafSvg([s]), 60 + i * 220)).join('')}<text x="64" y="470" font-family="Arial" font-weight="700" font-size="68" fill="#f4f8ee">What do you see on the leaf?</text><text x="64" y="540" font-family="Arial" font-size="34" fill="#cfe6c3">Leaf Atlas: signs, solutions and where in the world</text></svg>`,
  ),
)
  .png()
  .toFile('public/og.png');
writeFileSync('public/favicon.svg', leafSvg([]).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
