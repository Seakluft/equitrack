// Composes the README visuals (banner and feature strips) from docs/screenshots, with the app's
// fonts and illustrations. Run after scripts/screenshots.mjs: node scripts/readme-visuals.mjs
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';

const root = new URL('..', import.meta.url).pathname;
const b64 = (path, mime) => `data:${mime};base64,${readFileSync(root + path).toString('base64')}`;
const shot = (name) => b64(`docs/screenshots/${name}.png`, 'image/png');
const font = (file) => b64(`node_modules/@fontsource-variable/${file}`, 'font/woff2');

const CSS = `
@font-face { font-family: 'Fraunces'; src: url(${font('fraunces/files/fraunces-latin-opsz-normal.woff2')}); font-weight: 100 900; }
@font-face { font-family: 'Fraunces'; font-style: italic; src: url(${font('fraunces/files/fraunces-latin-opsz-italic.woff2')}); font-weight: 100 900; }
@font-face { font-family: 'Inter'; src: url(${font('inter/files/inter-latin-wght-normal.woff2')}); font-weight: 100 900; }
* { box-sizing: border-box; margin: 0; }
body { font-family: Inter, sans-serif; }
.phone { position: relative; border-radius: 46px; padding: 11px; background: #1b231f;
  box-shadow: 0 40px 80px -30px rgba(20, 12, 4, .75), 0 0 0 1px rgba(255,255,255,.06) inset; }
.phone img { display: block; width: 100%; border-radius: 36px; }
h1, h2 { font-family: Fraunces, serif; font-weight: 500; letter-spacing: -0.01em; }
em { font-style: italic; }
`;

const banner = `
<style>${CSS}
.wrap { width: 1600px; height: 860px; position: relative; overflow: hidden; color: #f6efe2;
  background: linear-gradient(160deg, #24513f 0%, #1f4535 55%, #15302a 100%); }
.art { position: absolute; inset: 0; background: url(${b64('src/assets/art/welcome.webp', 'image/webp')}) center 40% / cover; opacity: .35; }
.veil { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(21,48,38,.96) 0%, rgba(21,48,38,.85) 38%, rgba(21,48,38,.35) 100%); }
.stitch { position: absolute; inset: 18px; border: 2px dashed rgba(242,232,211,.22); border-radius: 30px; }
.text { position: absolute; left: 110px; top: 150px; width: 560px; }
.brand { display: flex; align-items: center; gap: 14px; font-family: Fraunces; font-size: 30px; font-weight: 600; }
.mark { width: 54px; height: 54px; border-radius: 50%; display: grid; place-items: center;
  background: rgba(242,232,211,.12); border: 1px solid rgba(242,232,211,.3); }
h1 { margin-top: 46px; font-size: 92px; line-height: 1; }
h1 em { color: #e7d3a8; }
p { margin-top: 26px; font-size: 25px; line-height: 1.5; color: rgba(246,239,226,.8); }
.pills { margin-top: 34px; display: flex; flex-wrap: wrap; gap: 10px; }
.pills span { padding: 9px 16px; border-radius: 999px; font-size: 17px; font-weight: 600;
  background: linear-gradient(165deg, #8d522b, #7b4524 48%, #66381c); color: #fbf1e3;
  outline: 1px dashed rgba(246,236,218,.5); outline-offset: -4px; }
.phones { position: absolute; right: 70px; top: 70px; width: 820px; height: 760px; }
.phones .phone { position: absolute; width: 300px; }
.p1 { left: 0; top: 120px; transform: rotate(-7deg); }
.p2 { left: 260px; top: 30px; z-index: 2; width: 320px !important; }
.p3 { left: 540px; top: 120px; transform: rotate(7deg); }
</style>
<div class="wrap">
  <div class="art"></div><div class="veil"></div><div class="stitch"></div>
  <div class="text">
    <div class="brand"><span class="mark">${horseshoe(30)}</span>EquiTrack</div>
    <h1>Votre saison<br><em>à cheval.</em></h1>
    <p>Le carnet du cavalier : cours, concours, chevaux et progrès. Hors ligne, sans compte, dans votre poche.</p>
    <div class="pills"><span>Android</span><span>100 % hors ligne</span><span>Gratuit</span></div>
  </div>
  <div class="phones">
    <div class="phone p1"><img src="${shot('05-concours')}"></div>
    <div class="phone p2"><img src="${shot('02-calendrier')}"></div>
    <div class="phone p3"><img src="${shot('08-rewind-carte')}"></div>
  </div>
</div>`;

function horseshoe(size) {
  const holes = [[9.9, 46.6], [8.2, 32.7], [16.2, 13.3]]
    .flatMap(([x, y]) => [
      `<rect x="${x - 1.1}" y="${y - 2}" width="2.2" height="4" rx="1.1" fill="black"/>`,
      `<rect x="${64 - x - 1.1}" y="${y - 2}" width="2.2" height="4" rx="1.1" fill="black"/>`,
    ])
    .join('');
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64"><defs><mask id="m"><rect width="64" height="64" fill="white"/>${holes}</mask></defs>
  <path d="M15 57 C 7 46, 6 29, 12 19 C 17 10, 25 7, 32 7 C 39 7, 47 10, 52 19 C 58 29, 57 46, 49 57" fill="none" stroke="#f6efe2" stroke-width="8.5" stroke-linecap="round" mask="url(#m)"/></svg>`;
}

// A strip of phones with captions, on ivory paper.
const strip = (items) => `
<style>${CSS}
.wrap { width: 1600px; padding: 70px 60px 60px; background: #f5efe4;
  background-image: radial-gradient(900px 500px at 100% 0%, rgba(176,141,87,.14), transparent 60%); }
.row { display: flex; justify-content: center; gap: 46px; }
.item { width: 320px; text-align: center; }
.phone { width: 320px; }
h2 { margin-top: 30px; font-size: 30px; color: #1d2a23; }
h2 em { color: #7b4524; }
p { margin-top: 8px; font-size: 18px; line-height: 1.45; color: #6b675c; }
</style>
<div class="wrap"><div class="row">
${items
  .map(
    ([name, title, text]) =>
      `<div class="item"><div class="phone"><img src="${shot(name)}"></div><h2>${title}</h2><p>${text}</p></div>`,
  )
  .join('')}
</div></div>`;

const visuals = [
  ['banner', banner],
  [
    'strip-saison',
    strip([
      ['02-calendrier', 'Le <em>calendrier</em>', 'Vos jours de cours, sans les vacances scolaires.'],
      ['03-agenda', 'La vue <em>mois</em>', 'Un agenda : cours, concours, vacances d’un coup d’œil.'],
      ['04-seance', 'La <em>séance</em>', 'Cheval, discipline, durée, chutes et notes.'],
      ['05-concours', 'Les <em>concours</em>', 'Compte à rebours, classements et podiums.'],
    ]),
  ],
  [
    'strip-progres',
    strip([
      ['06-statistiques', 'Les <em>progrès</em>', 'Heures, présence, coût par séance, chutes.'],
      ['07-rewind', 'Le <em>Rewind</em>', 'Votre saison racontée façon stories.'],
      ['09-cheval', 'Vos <em>chevaux</em>', 'Fiche, origines IFCE, carnet de notes.'],
      ['10-documents', 'Vos <em>documents</em>', 'Licence, certificat… avec alertes d’expiration.'],
    ]),
  ],
];

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ deviceScaleFactor: 1.25 });
for (const [name, html] of visuals) {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.setContent(`<!doctype html><html><body>${html}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  await page.locator('.wrap').screenshot({ path: `${root}docs/${name}.jpg`, type: 'jpeg', quality: 86 });
  console.log('✓', name);
}
await browser.close();
