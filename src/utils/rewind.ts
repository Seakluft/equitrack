import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import type { Competition, Horse, Lesson, Settings } from '../types';
import { getDiscipline, type DisciplineInfo } from '../disciplines';
import { seasonBounds } from './dateUtils';

/** Everything the season "Rewind" tells, computed from the saved data. */
export interface SeasonRewind {
  season: string; // "2026–2027"
  sessions: number;
  hours: number;
  calories: number;
  croissants: number; // calories expressed as croissants (≈ 270 kcal each), for the fun fact
  firstDate?: string; // first lesson attended, "5 septembre"
  horse?: { horse?: Horse; count: number; share: number }; // most ridden horse
  horsesCount: number;
  discipline?: { info: DisciplineInfo; count: number };
  disciplinesCount: number;
  streak: number; // longest run of lessons attended without missing one
  falls: number; // falls in lessons and shows
  cleanSessions: number; // lessons attended without a fall
  busiestMonth?: { label: string; count: number };
  shows: { count: number; podiums: number; best: number | null };
}

const KCAL_PER_CROISSANT = 270;

export const computeRewind = (
  seasonYear: number,
  lessons: Lesson[],
  horses: Horse[],
  competitions: Competition[],
  settings: Settings,
): SeasonRewind => {
  const { start, end } = seasonBounds(seasonYear);
  const today = format(new Date(), 'yyyy-MM-dd');
  const inSeason = lessons.filter((l) => l.date >= start && l.date <= end).sort((a, b) => a.date.localeCompare(b.date));
  const present = inSeason.filter((l) => l.isPresent);

  const minutes = present.reduce((s, l) => s + l.duration, 0);
  const calories = present.reduce((s, l) => s + getDiscipline(l.discipline).met * settings.weight * (l.duration / 60), 0);

  const tally = (pick: (l: Lesson) => string | undefined) => {
    const m = new Map<string, number>();
    present.forEach((l) => {
      const k = pick(l);
      if (k) m.set(k, (m.get(k) ?? 0) + 1);
    });
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  };

  const byHorse = tally((l) => l.horseId);
  const byDiscipline = tally((l) => l.discipline);
  const byMonth = tally((l) => l.date.slice(0, 7));

  // Longest run of attended lessons, ignoring lessons the club cancelled.
  let streak = 0;
  let run = 0;
  for (const l of inSeason) {
    if (l.cancelled) continue;
    run = l.isPresent ? run + 1 : 0;
    streak = Math.max(streak, run);
  }

  const shows = competitions.filter((c) => c.date >= start && c.date <= end && c.date < today);
  const ranks = shows.map((c) => c.rank).filter((r): r is number => !!r && r > 0);

  return {
    season: `${seasonYear}–${seasonYear + 1}`,
    sessions: present.length,
    hours: Math.round(minutes / 60),
    calories: Math.round(calories),
    croissants: Math.round(calories / KCAL_PER_CROISSANT),
    firstDate: present[0] ? format(parseISO(present[0].date), 'd MMMM', { locale: fr }) : undefined,
    horse: byHorse[0]
      ? {
          horse: horses.find((h) => h.id === byHorse[0][0]),
          count: byHorse[0][1],
          share: Math.round((byHorse[0][1] / present.length) * 100),
        }
      : undefined,
    horsesCount: byHorse.length,
    discipline: byDiscipline[0] ? { info: getDiscipline(byDiscipline[0][0]), count: byDiscipline[0][1] } : undefined,
    disciplinesCount: byDiscipline.length,
    streak,
    falls:
      present.reduce((s, l) => s + (l.falls ?? 0), 0) +
      competitions
        .filter((c) => c.date >= start && c.date <= end)
        .reduce((s, c) => s + (c.falls ?? 0), 0),
    cleanSessions: present.filter((l) => !l.falls).length,
    busiestMonth: byMonth[0]
      ? { label: format(parseISO(`${byMonth[0][0]}-01`), 'MMMM', { locale: fr }), count: byMonth[0][1] }
      : undefined,
    shows: { count: shows.length, podiums: ranks.filter((r) => r <= 3).length, best: ranks.length ? Math.min(...ranks) : null },
  };
};
