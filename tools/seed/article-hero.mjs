// Hero photos for the article pages. The live blog covers are 1800×1200 graphics: a grey
// band with the title lettering on top, the photo below. The article page header shows
// the title as text over a photo, so it needs the photo alone: this crops the photo
// band out of each cover into public/images/source/blog-hero/<article>.webp and writes
// its path to `hero` in src/data/seed/article-cards.json (in Webflow: a "Hero image"
// field). Covers whose photo band is a captioned collage use a site photo instead.
//   node tools/seed/article-hero.mjs && node tools/build/images.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import sharp from 'sharp';

const CARDS = 'src/data/seed/article-cards.json';
const OUT = 'public/images/source/blog-hero';
// Site photos used where the cover's photo band is not a single photo.
const OVERRIDE = {
  'knockdown-house-ideas': '/images/source/unwind/694acd6b9cd45665704b6a7a_unwind-img-01.webp',
};

// The photo band: rows where less than half the pixels are the light grey background.
async function photoBand(file) {
  const { data, info } = await sharp(file).greyscale().raw().toBuffer({ resolveWithObject: true });
  const light = (y) => {
    let n = 0;
    for (let x = 0; x < info.width; x += 6) if (data[y * info.width + x] > 236) n += 1;
    return n / Math.ceil(info.width / 6);
  };
  let top = Math.round(info.height * 0.25);
  while (top < info.height && light(top) >= 0.5) top += 1;
  let bottom = info.height - 1;
  while (bottom > top && light(bottom) >= 0.5) bottom -= 1;
  return { top: top + 4, height: bottom - top - 6, width: info.width };
}

const json = JSON.parse(readFileSync(CARDS, 'utf8'));
mkdirSync(OUT, { recursive: true });
for (const card of json.items) {
  if (OVERRIDE[card.article_id]) { card.hero = OVERRIDE[card.article_id]; console.log(card.article_id, 'override'); continue; }
  const band = await photoBand(`public${card.cover}`);
  const path = `/images/source/blog-hero/${card.article_id}.webp`;
  await sharp(`public${card.cover}`).extract({ left: 0, top: band.top, width: band.width, height: band.height }).webp({ quality: 88 }).toFile(`public${path}`);
  card.hero = path;
  console.log(card.article_id, `${band.width}×${band.height}`);
}
writeFileSync(CARDS, `${JSON.stringify(json, null, 2)}\n`);
