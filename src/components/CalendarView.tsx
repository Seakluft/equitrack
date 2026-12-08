import React, { useEffect, useMemo, useRef, useState } from 'react';
import { differenceInCalendarDays, format, parseISO, startOfDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import { CalendarRange, CheckCheck, List, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import type { Competition } from '../types';
import { haptic } from '../utils/haptics';
import LessonSheet from './LessonSheet';
import ExtraLessonSheet from './ExtraLessonSheet';
import CompetitionSheet from './CompetitionSheet';
import CompetitionRow from './CompetitionRow';
import HorseAvatar from './HorseAvatar';
import LessonRow from './LessonRow';
import MonthView from './MonthView';
import Art from './Art';

/** Fired by the bottom bar when "Calendrier" is tapped again: scroll back to the next lesson. */
export const SCROLL_TO_NEXT = 'equitrack:scroll-to-next';

const relative = (date: Date, today: Date) => {
  const n = differenceInCalendarDays(date, today);
  if (n === 0) return "Aujourd'hui";
  if (n === 1) return 'Demain';
  return `Dans ${n} jours`;
};

const key = (d: Date) => format(d, 'yyyy-MM-dd');

/** One line of the calendar: a lesson (regular or extra) or a competition. */
type Entry = { date: Date; kind: 'lesson' } | { date: Date; kind: 'competition'; competition: Competition };

interface Props {
  /** Regular lesson dates of the season (holidays already removed). */
  dates: Date[];
  /** Season bounds (YYYY-MM-DD), to pick the extra sessions and competitions to show. */
  range: { start: string; end: string };
}

const CalendarView: React.FC<Props> = ({ dates, range }) => {
  const { lessons, horses, competitions, addLesson, addLessons, draftLesson, snapshot, restore } = useApp();
  const toast = useToast();
  const [open, setOpen] = useState<Date | null>(null);
  const [openCompetition, setOpenCompetition] = useState<Competition | null>(null);
  const [adding, setAdding] = useState<string | null>(null); // date to start from, '' for today
  // List or month (agenda) view, remembered between launches.
  const [view, setView] = useState<'list' | 'month'>(() =>
    localStorage.getItem('equitrack_calendar_view') === 'month' ? 'month' : 'list'
  );
  const chooseView = (v: 'list' | 'month') => {
    setView(v);
    localStorage.setItem('equitrack_calendar_view', v);
    haptic();
  };
  const today = startOfDay(new Date());

  const byDate = useMemo(() => new Map(lessons.map((l) => [l.date, l])), [lessons]);
  const planned = useMemo(() => new Set(dates.map(key)), [dates]);

  // Regular lessons + sessions added outside the schedule + competitions, in date order.
  const entries = useMemo(() => {
    const inSeason = (d: string) => d >= range.start && d <= range.end;
    const list: Entry[] = dates.map((date) => ({ date, kind: 'lesson' as const }));
    for (const l of lessons) {
      if (!planned.has(l.date) && inSeason(l.date)) list.push({ date: parseISO(l.date), kind: 'lesson' });
    }
    for (const c of competitions) {
      if (inSeason(c.date)) list.push({ date: parseISO(c.date), kind: 'competition', competition: c });
    }
    return list.sort((a, b) => a.date.getTime() - b.date.getTime() || (a.kind === 'lesson' ? -1 : 1));
  }, [dates, lessons, competitions, planned, range]);

  const months = useMemo(() => {
    const map = new Map<string, Entry[]>();
    for (const e of entries) {
      const k = format(e.date, 'yyyy-MM');
      map.set(k, [...(map.get(k) ?? []), e]);
    }
    return [...map.entries()];
  }, [entries]);

  const lessonDates = entries.filter((e) => e.kind === 'lesson').map((e) => e.date);
  const next = lessonDates.find((d) => d >= today && !byDate.get(key(d))?.cancelled);
  const nextMonth = next ? format(next, 'yyyy-MM') : undefined;
  const nextMonthRef = useRef<HTMLElement>(null);
  const todo = dates.filter((d) => d < today && !byDate.has(key(d)));

  // Land on the month of the next lesson rather than on September, and come back to it
  // when "Calendrier" is tapped again.
  useEffect(() => {
    const scroll = (smooth: boolean) => {
      const el = nextMonthRef.current;
      if (!el) return;
      const top = el === el.parentElement?.firstElementChild ? 0 : el.getBoundingClientRect().top + window.scrollY - 8;
      window.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' });
    };
    scroll(false);
    const onEvent = () => scroll(true);
    window.addEventListener(SCROLL_TO_NEXT, onEvent);
    return () => window.removeEventListener(SCROLL_TO_NEXT, onEvent);
  }, [nextMonth]);

  const nextLesson = next && byDate.get(key(next));
  const nextHorse = horses.find((h) => h.id === nextLesson?.horseId);

  const quickMark = (d: Date, isPresent: boolean) => {
    haptic(isPresent ? 'success' : 'tap');
    addLesson(draftLesson(key(d), isPresent));
  };

  const markAllPresent = () => {
    const before = snapshot();
    addLessons(todo.map((d) => draftLesson(key(d), true)));
    haptic('success');
    toast(`${todo.length} séance${todo.length > 1 ? 's' : ''} validée${todo.length > 1 ? 's' : ''}`, () =>
      restore(before)
    );
  };

  return (
    <>
      {next && (
        <button
          className="next fade-up sheen"
          style={{ width: 'calc(100% - 32px)', textAlign: 'left' }}
          onClick={() => setOpen(next)}
        >
          <div className="next-badge">
            <small>{format(next, 'EEE', { locale: fr }).replace('.', '')}</small>
            <strong>{format(next, 'd')}</strong>
          </div>
          <div className="next-text">
            <div className="eyebrow">{nextLesson?.extra ? nextLesson.extra : 'Prochain cours'}</div>
            <h3>{relative(next, today)}</h3>
            <p>
              {format(next, 'EEEE d MMMM', { locale: fr })}
              {nextHorse ? ` · ${nextHorse.name}` : ''}
            </p>
          </div>
          {nextHorse && <HorseAvatar horse={nextHorse} size={44} />}
        </button>
      )}

      <div className="content">
        {todo.length > 0 && (
          <div className="catchup fade-up">
            <div className="catchup-text">
              <strong>
                {todo.length} séance{todo.length > 1 ? 's' : ''} à renseigner
              </strong>
              <small>Validez-les d'un geste avec votre cheval et votre discipline habituels.</small>
            </div>
            <button className="btn btn-primary" onClick={markAllPresent}>
              <CheckCheck size={18} /> Tout valider
            </button>
          </div>
        )}

        <div className="view-switch" role="tablist" aria-label="Affichage du calendrier">
          <button
            role="tab"
            aria-selected={view === 'list'}
            className={view === 'list' ? 'on' : ''}
            onClick={() => chooseView('list')}
          >
            <List size={16} /> Liste
          </button>
          <button
            role="tab"
            aria-selected={view === 'month'}
            className={view === 'month' ? 'on' : ''}
            onClick={() => chooseView('month')}
          >
            <CalendarRange size={16} /> Mois
          </button>
        </div>

        {view === 'month' && (
          <MonthView
            dates={dates}
            range={range}
            onOpenLesson={(d) => setOpen(d)}
            onOpenCompetition={(c) => setOpenCompetition(c)}
            onQuickMark={quickMark}
            onAdd={(date) => setAdding(date)}
          />
        )}

        {view === 'list' && (
          <button className="add-extra fade-up" onClick={() => setAdding('')}>
            <Plus size={18} /> Séance hors planning
            <small>stage, rattrapage, balade…</small>
          </button>
        )}

        {view === 'list' && !entries.length && (
          <div className="empty">
            <Art name="empty" className="empty-art" />
            <h3>Aucun cours cette saison</h3>
            <p>Vérifiez vos jours de cours dans les réglages.</p>
          </div>
        )}

        {view === 'list' &&
          months.map(([monthKey, items]) => {
            const monthLessons = items.filter((e) => e.kind === 'lesson');
            const done = monthLessons.filter((e) => byDate.get(key(e.date))?.isPresent).length;
            const counted = monthLessons.filter((e) => !byDate.get(key(e.date))?.cancelled).length;
            const shows = items.length - monthLessons.length;
            return (
              <section className="month" key={monthKey} ref={monthKey === nextMonth ? nextMonthRef : undefined}>
                <div className="month-head">
                  <h2>{format(items[0].date, 'MMMM yyyy', { locale: fr })}</h2>
                  <span>
                    {done}/{counted} cours{shows ? ` · ${shows} concours` : ''}
                  </span>
                </div>
                <div className="lessons">
                  {items.map((entry, i) => {
                    if (entry.kind === 'competition') {
                      const c = entry.competition;
                      return (
                        <CompetitionRow
                          key={`c-${c.id}`}
                          c={c}
                          past={c.date < key(today)}
                          index={i}
                          tagged
                          onOpen={() => setOpenCompetition(c)}
                        />
                      );
                    }
                    const d = entry.date;
                    return (
                      <LessonRow
                        key={d.toISOString()}
                        date={d}
                        lesson={byDate.get(key(d))}
                        index={i}
                        onOpen={() => setOpen(d)}
                        onQuickMark={(present) => quickMark(d, present)}
                      />
                    );
                  })}
                </div>
              </section>
            );
          })}
      </div>

      {open && <LessonSheet date={open} onClose={() => setOpen(null)} />}
      {openCompetition && <CompetitionSheet competition={openCompetition} onClose={() => setOpenCompetition(null)} />}
      {adding !== null && (
        <ExtraLessonSheet
          plannedDates={planned}
          initialDate={adding || undefined}
          onClose={() => setAdding(null)}
          onCreated={(date) => setOpen(parseISO(date))}
        />
      )}
    </>
  );
};

export default CalendarView;
