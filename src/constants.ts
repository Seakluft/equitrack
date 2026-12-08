export const DEFAULT_HORSES = [
  { id: 'h1', name: 'Thunder' },
  { id: 'h2', name: 'Goldie' },
];

export const DEFAULT_SETTINGS = {
  licensePrice: 36, // Standard license in FR
  forfaitPrice: 450, // Seasonal package
  zone: 'Zone B',
  lessonDays: [6],
  skipHolidays: true,
  configured: false,
  weight: 60, // rider weight in kg, for the calorie estimate
  autoBackup: true,
};

/** Monday first, as on a French calendar. Values are JS weekdays (0 = Sunday). */
export const WEEKDAYS: { value: number; short: string; long: string }[] = [
  { value: 1, short: 'Lun', long: 'lundi' },
  { value: 2, short: 'Mar', long: 'mardi' },
  { value: 3, short: 'Mer', long: 'mercredi' },
  { value: 4, short: 'Jeu', long: 'jeudi' },
  { value: 5, short: 'Ven', long: 'vendredi' },
  { value: 6, short: 'Sam', long: 'samedi' },
  { value: 0, short: 'Dim', long: 'dimanche' },
];

export const ZONES = ['Zone A', 'Zone B', 'Zone C'];

export const DURATIONS = [30, 45, 60, 90, 120];

/** Competition levels offered in the competition sheet (FFE wording). */
export const LEVELS = ['Poney', 'Club', 'Amateur', 'Pro'];
