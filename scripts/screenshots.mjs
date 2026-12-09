// Takes the README screenshots of the app with a demo season, using the installed Google Chrome.
// Start the dev server first (npm run dev -- --port 5179), then: node scripts/screenshots.mjs
// (APP_URL overrides the address).
import { chromium } from 'playwright-core';
import sharp from 'sharp';

const APP = process.env.APP_URL ?? 'http://localhost:5179';
const OUT = new URL('../docs/screenshots/', import.meta.url).pathname;
const art = (f) => new URL(`../art-src/${f}`, import.meta.url).pathname;

const photo = async (file, box) =>
  'data:image/jpeg;base64,' +
  (await sharp(art(file)).extract(box).resize(256, 256).jpeg({ quality: 82 }).toBuffer()).toString('base64');

// ───────────── Demo season 2026–2027 (lessons on Wednesday and Saturday) ─────────────
const horses = [
  {
    id: 'h1',
    name: 'Tornade',
    iconUrl: await photo('horse-portrait.jpg', { left: 150, top: 60, width: 760, height: 760 }),
    breed: 'Selle Français',
    coat: 'Bai',
    sex: 'Jument',
    birthYear: 2015,
    temperament: 'Généreuse, un peu chaude au galop',
    tips: 'Beaucoup de transitions, jambes légères',
    pedigree: 'Par Diamant de Semilly et Quelle Allure',
  },
  {
    id: 'h2',
    name: 'Ulysse',
    iconUrl: await photo('gallop.jpg', { left: 820, top: 180, width: 300, height: 300 }),
    breed: 'Poney Français de Selle',
    coat: 'Bai',
    sex: 'Hongre',
    birthYear: 2012,
  },
];

const planned = [
  '2026-09-02', '2026-09-05', '2026-09-09', '2026-09-12', '2026-09-16', '2026-09-19', '2026-09-23', '2026-09-26',
  '2026-09-30', '2026-10-03', '2026-10-07', '2026-10-10', '2026-10-14', '2026-10-17', '2026-11-04', '2026-11-07',
  '2026-11-14', '2026-11-18', '2026-11-21', '2026-11-25', '2026-11-28', '2026-12-02', '2026-12-05',
];
const disciplines = ['Jumping', 'Flatwork', 'Dressage', 'Jumping', 'Trail', 'Flatwork', 'Jumping', 'Gymnastique'];
const notes = [
  'Super séance : abords plus réguliers, Tornade très attentive sur les lignes.',
  'Travail des transitions trot-galop, encore un peu de précipitation à gauche.',
  'Premier oxer à 95 cm, sans faute sur tout le parcours.',
];
const lessons = planned.map((date, i) => ({
  id: `l${i}`,
  date,
  isPresent: i !== 9,
  duration: i % 4 === 3 ? 90 : 60,
  horseId: i % 3 === 2 ? 'h2' : 'h1',
  discipline: disciplines[i % disciplines.length],
  notes: i % 6 === 0 ? notes[(i / 6) % notes.length] : undefined,
  falls: i === 12 ? 1 : undefined,
}));
lessons.push({ id: 'x1', date: '2026-11-11', isPresent: false, cancelled: true, duration: 60 });
lessons.push({ id: 'x2', date: '2026-10-21', isPresent: true, extra: 'Stage', duration: 120, horseId: 'h1', discipline: 'Jumping' });

const competitions = [
  { id: 'c1', date: '2026-10-11', name: 'Saumur – Cadre Noir', discipline: 'Dressage', level: 'Club', className: 'Club 2 Préliminaire', horseId: 'h1', rank: 5, entries: 18, score: '66,4 %' },
  { id: 'c2', date: '2026-11-15', name: 'Angers – Pôle européen', discipline: 'Jumping', level: 'Club', className: 'Club 2 Grand Prix', horseId: 'h1', rank: 2, entries: 24, score: 'Sans faute' },
  { id: 'c3', date: '2026-12-20', name: 'Le Mans – Haras de la Vallée', discipline: 'Jumping', level: 'Club', className: 'Club 1', horseId: 'h1' },
];

const settings = { licensePrice: 38, forfaitPrice: 520, zone: 'Zone B', lessonDays: [3, 6], skipHolidays: true, configured: true, weight: 60, autoBackup: true };
const documents = [
  { id: 'd1', type: 'Licence FFE', title: 'Licence FFE 2026', fileName: 'licence.png', mime: 'image/png', size: 41230, addedAt: '2026-09-01T10:00:00Z', expires: '2026-12-31' },
  { id: 'd2', type: 'Certificat médical', title: 'Certificat médical', fileName: 'certificat.pdf', mime: 'application/pdf', size: 182000, addedAt: '2026-09-01T10:00:00Z', expires: '2027-08-30' },
  { id: 'd3', type: 'Livret du cheval', title: 'Livret de Tornade', fileName: 'livret.pdf', mime: 'application/pdf', size: 920000, addedAt: '2026-09-03T10:00:00Z', horseId: 'h1' },
];

// ───────────── Browser ─────────────
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
  reducedMotion: 'reduce', // animations and counters land on their final state at once
  locale: 'fr-FR',
});
const page = await context.newPage();
const wait = (ms) => page.waitForTimeout(ms);
const shot = async (name) => {
  await wait(700);
  await page.screenshot({ path: `${OUT}${name}.png` });
  console.log('✓', name);
};
const tab = async (label) => {
  await page.locator('.nav button', { hasText: label }).click();
  await wait(900);
};

const seed = async (withData) => {
  await page.goto(APP);
  await page.evaluate(
    async ({ withData, horses, lessons, competitions, settings, documents }) => {
      localStorage.clear();
      await new Promise((r) => {
        const q = indexedDB.deleteDatabase('equitrack-documents');
        q.onsuccess = q.onerror = q.onblocked = r;
      });
      if (!withData) return;
      localStorage.setItem('equitrack_milestone', '25');
      localStorage.setItem('equitrack_calendar_view', 'list');
      localStorage.setItem('equitrack_settings', JSON.stringify(settings));
      localStorage.setItem('equitrack_horses', JSON.stringify(horses));
      localStorage.setItem('equitrack_lessons', JSON.stringify(lessons));
      localStorage.setItem('equitrack_competitions', JSON.stringify(competitions));
      localStorage.setItem('equitrack_documents', JSON.stringify(documents));
      localStorage.setItem('equitrack_autobackup', JSON.stringify({ at: '2026-12-07T09:00:00Z' }));
    },
    { withData, horses, lessons, competitions, settings, documents },
  );
  await page.reload();
  await wait(1500);
};

// 1. Welcome screen
await seed(false);
await shot('01-accueil');

// 2–4. Calendar
await seed(true);
await page.evaluate(() => window.scrollTo(0, 0));
await shot('02-calendrier');
await page.locator('.view-switch button', { hasText: 'Mois' }).click();
await wait(600);
await page.locator('[aria-label="samedi 5 décembre"]').click();
await page.evaluate(() => {
  const el = document.querySelector('.view-switch');
  window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 70);
});
await shot('03-agenda');
await page.locator('.view-switch button', { hasText: 'Liste' }).click();
await wait(400);

// 4. Lesson sheet (5 December)
await page.evaluate(() => {
  const rows = [...document.querySelectorAll('.lesson')];
  const row = rows.find((r) => r.querySelector('.lesson-date strong')?.textContent === '5' && r.textContent.includes('sam'));
  (row ?? rows[0]).click();
});
await wait(1200);
await shot('04-seance');
await page.goBack();
await wait(600);

// 5. Competitions
await tab('Concours');
await page.evaluate(() => window.scrollTo(0, 0));
await shot('05-concours');

// 6. Statistics
await tab('Statistiques');
await page.evaluate(() => window.scrollTo(0, 0));
await shot('06-statistiques');

// 7–8. Rewind: most ridden horse, then the shareable card
await page.locator('.rewind-entry').click();
await wait(800);
for (let i = 0; i < 2; i++) await page.locator('.rw-next').click();
await wait(1500);
await shot('07-rewind');
for (let i = 0; i < 10; i++) await page.locator('.rw-next').click().catch(() => {});
await wait(1500);
await shot('08-rewind-carte');
await page.locator('.rw-close').click();
await wait(600);

// 9. Horse profile
await tab('Réglages');
await page.locator('[aria-label="Modifier Tornade"]').click();
await wait(1200);
await shot('09-cheval');
await page.goBack();
await wait(600);

// 10. Documents
await page.evaluate(() => {
  const el = [...document.querySelectorAll('.section-label')].find((e) => e.textContent === 'Documents');
  window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 70);
});
await shot('10-documents');

await browser.close();
