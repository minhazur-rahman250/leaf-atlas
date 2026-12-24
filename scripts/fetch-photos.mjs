// Downloads the photos that were checked by eye. Index = position in records.json, text = what the photo really shows.
import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
const picks = {
  'coffee-leaf-rust': [0, 'Orange powder on the underside of a coffee leaf'],
  'wheat-stem-rust': [2, 'The same rust on barberry, its other host plant'],
  'wheat-stripe-rust': [1, 'A yellow stripe of pustules on a grass leaf'],
  'maize-common-rust': [0, 'Pustules along the midrib of a maize leaf'],
  'bean-rust': [0, 'Dark rusty pustules on a bean leaf'],
  'rose-black-spot': [0, 'Dark, soft-edged spots on a rose leaf'],
  'apple-scab': [2, 'Olive-coloured scab patches on a leaf'],
  'cedar-apple-rust': [0, 'The gall on juniper, where the rust spends winter'],
  'peach-leaf-curl': [2, 'Thick, blistered peach leaf'],
  'grape-powdery-mildew': [5, 'Grey film over a grape leaf'],
  'cucurbit-powdery-mildew': [3, 'White film and yellowing on a leaf'],
  'cereal-powdery-mildew': [5, 'Pale tufts on a grass blade'],
  'septoria-leaf-spot-tomato': [0, 'Many small spots on a tomato leaf'],
  'maple-tar-spot': [1, 'Black tar-like patches on a fallen leaf'],
  'late-blight': [0, 'Dark, spreading patches on young leaves'],
  'grape-downy-mildew': [3, 'White down on the underside of a grape leaf'],
  'cucurbit-downy-mildew': [4, 'Pale angular patches between the veins'],
  'sunflower-downy-mildew': [1, 'Pale growth on the underside of a leaf'],
  'basil-downy-mildew': [5, 'Grey-black fuzz under a basil leaf'],
  'white-rust-brassica': [4, 'White blisters on twisted leaves'],
  'fire-blight': [4, 'A shoot that looks burned'],
  'olive-quick-decline': [2, 'Leaf scorch on oak, another host of this bacterium'],
  'fall-armyworm': [0, 'The adult moth; the caterpillar does the damage'],
  'cotton-bollworm': [0, 'The caterpillar feeding on a flower head'],
  'desert-locust': [1, 'An adult locust'],
  'citrus-leafminer': [3, 'Winding mines in a citrus leaf'],
  'tomato-leafminer': [2, 'The adult moth; the larva makes the mines'],
  'colorado-potato-beetle': [3, 'An adult beetle on a plant'],
  'box-tree-moth': [2, 'A box bush stripped to skeleton leaves'],
  'silverleaf-whitefly': [4, 'An adult whitefly on a leaf'],
  'green-peach-aphid': [1, 'A colony with shed white skins'],
  'two-spotted-spider-mite': [1, 'A mite, much enlarged, showing its two spots'],
  'horse-chestnut-leafminer': [5, 'The adult moth, a few millimetres long'],
};
const { records } = JSON.parse(await readFile(new URL('../data/records.json', import.meta.url)));
const out = {},
  q = Object.entries(picks);
await Promise.all(
  Array.from({ length: 6 }, async () => {
    for (let e; (e = q.shift());) {
      const [id, [i, shows]] = e,
        p = records[id].photos[i];
      const r = await fetch(p.url.replace('/original.', '/large.'), { signal: AbortSignal.timeout(30000) });
      if (!r.ok) throw new Error(id + ' ' + r.status);
      const src = Buffer.from(await r.arrayBuffer());
      const { width, height } = await sharp(src)
        .rotate()
        .resize(960, 720, { fit: 'cover' })
        .webp({ quality: 74 })
        .toFile(`public/photos/${id}.webp`);
      await sharp(src)
        .rotate()
        .resize(360, 270, { fit: 'cover' })
        .webp({ quality: 66 })
        .toFile(`public/photos/${id}-s.webp`);
      out[id] = { shows, by: p.by, licence: p.licence, page: p.page, width, height };
    }
  }),
);
await writeFile('data/photos.json', JSON.stringify(Object.fromEntries(Object.entries(out).sort()), null, 1));
console.log(Object.keys(out).length, 'photos');
