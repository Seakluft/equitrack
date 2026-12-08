// Renders the source images for `npx capacitor-assets generate --android`
// (app icon + splash) from the horseshoe mark. Run: node scripts/make-icons.mjs
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const out = new URL('../assets/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });

const holes = [[9.9, 46.6], [8.2, 32.7], [16.2, 13.3]]
  .flatMap(([x, y]) => [
    `<rect x="${x - 1.1}" y="${y - 2}" width="2.2" height="4" rx="1.1" fill="black"/>`,
    `<rect x="${64 - x - 1.1}" y="${y - 2}" width="2.2" height="4" rx="1.1" fill="black"/>`,
  ])
  .join('');

// Horseshoe in a 64×64 box, drawn at `size` px centred in a `canvas` px square.
const shoe = (canvas, size, color = '#f2e6cc') => {
  const s = size / 64;
  const o = (canvas - size) / 2;
  return `
    <defs>
      <mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">
        <rect width="64" height="64" fill="white"/>${holes}
      </mask>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#f6ecd6"/><stop offset="1" stop-color="${color}"/>
      </linearGradient>
    </defs>
    <g transform="translate(${o} ${o + size * 0.02}) scale(${s})">
      <path d="M15 57 C 7 46, 6 29, 12 19 C 17 10, 25 7, 32 7 C 39 7, 47 10, 52 19 C 58 29, 57 46, 49 57"
        fill="none" stroke="url(#g)" stroke-width="8.5" stroke-linecap="round" mask="url(#m)"/>
    </g>`;
};

const background = (size) => `
  <defs>
    <radialGradient id="glow" cx="0.85" cy="0.1" r="0.9">
      <stop offset="0" stop-color="#b08d57" stop-opacity="0.45"/>
      <stop offset="0.6" stop-color="#b08d57" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2a5a45"/><stop offset="0.55" stop-color="#1f4535"/><stop offset="1" stop-color="#15302a"/>
    </linearGradient>
  </defs>
  <rect width="${size}" height="${size}" fill="url(#bg)"/>
  <rect width="${size}" height="${size}" fill="url(#glow)"/>`;

const svg = (size, body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${body}</svg>`);

const write = (name, size, body) => sharp(svg(size, body)).png().toFile(out + name);

await Promise.all([
  write('icon-only.png', 1024, background(1024) + shoe(1024, 560)),
  write('icon-background.png', 1024, background(1024)),
  // Adaptive icon foreground: keep the mark inside the central safe zone.
  write('icon-foreground.png', 1024, shoe(1024, 430)),
  write('splash.png', 2732, background(2732) + shoe(2732, 520)),
  write('splash-dark.png', 2732, background(2732) + shoe(2732, 520)),
]);
console.log('assets/ written');
