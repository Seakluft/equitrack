import headerCalendar from './header-calendar.webp';
import headerStats from './header-stats.webp';
import headerSettings from './header-settings.webp';
import welcome from './welcome.webp';
import horseDefault from './horse-default.webp';
import empty from './empty.webp';
import headerCalendarWinter from './header-calendar-winter.webp';
import headerCalendarSpring from './header-calendar-spring.webp';
import headerCalendarAutumn from './header-calendar-autumn.webp';
import celebration from './celebration.webp';
import headerCompetitions from './header-competitions.webp';
import emptyCompetitions from './empty-competitions.webp';
import disciplineBases from './discipline-bases.webp';
import disciplineSport from './discipline-sport.webp';
import disciplineNature from './discipline-nature.webp';
import disciplineJeux from './discipline-jeux.webp';
import disciplineTraditions from './discipline-traditions.webp';
import disciplineAttelage from './discipline-attelage.webp';
import disciplineSoins from './discipline-soins.webp';

/** Illustrations bundled with the app (generated with Gemini, see scripts/process-images.mjs). */
export const ART = {
  'header-calendar': headerCalendar,
  'header-stats': headerStats,
  'header-settings': headerSettings,
  welcome,
  'horse-default': horseDefault,
  empty,
  'header-calendar-winter': headerCalendarWinter,
  'header-calendar-spring': headerCalendarSpring,
  'header-calendar-autumn': headerCalendarAutumn,
  celebration,
  'header-competitions': headerCompetitions,
  'empty-competitions': emptyCompetitions,
  'discipline-bases': disciplineBases,
  'discipline-sport': disciplineSport,
  'discipline-nature': disciplineNature,
  'discipline-jeux': disciplineJeux,
  'discipline-traditions': disciplineTraditions,
  'discipline-attelage': disciplineAttelage,
  'discipline-soins': disciplineSoins,
} as const;

export type ArtName = keyof typeof ART;
