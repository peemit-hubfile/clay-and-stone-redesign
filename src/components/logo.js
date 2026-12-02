// The client's own logo (SVG, drawn in currentColor), inlined so it takes the colour
// of its context. The files are client media and stay git-ignored with the rest of it
// (public/images/source/, see docs/asset-inventory.md); when they are missing the
// typographic wordmark is used instead.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { raw } from '../lib/html.js';

const DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'public', 'images', 'source', 'brand');

function load(name) {
  try {
    return readFileSync(join(DIR, `logo-${name}.svg`), 'utf8')
      .replace(/\s(width|class)="[^"]*"/g, '')
      // The only clip path is a full-size rectangle: drop it so ids never repeat.
      .replace(/<defs>[\s\S]*?<\/defs>/g, '')
      .replace(/\sclip-path="[^"]*"/g, '')
      .trim();
  } catch {
    return null;
  }
}

const SVG = { primary: load('primary'), clay: load('clay'), stone: load('stone') };

// Returns the inline SVG with the given class, or null when the file is not present.
export function logoSvg(name, className) {
  const svg = SVG[name];
  if (!svg) return null;
  return raw(svg.replace('<svg', `<svg class="${className}" aria-hidden="true" focusable="false"`));
}
