import React, { useEffect, useMemo, useRef, useState } from 'react';
import { differenceInCalendarDays, format, isSameDay, parseISO, startOfDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Check, CheckCheck, Plus, StickyNote, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import type { Competition } from '../types';
import { getDiscipline } from '../disciplines';
import { lessonStatus, STATUS_LABEL } from '../utils/lessonStatus';
import { haptic } from '../utils/haptics';
import LessonSheet from './LessonSheet';
import ExtraLessonSheet from './ExtraLessonSheet';
import CompetitionSheet from './CompetitionSheet';
import CompetitionRow from './CompetitionRow';
import HorseAvatar from './HorseAvatar';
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
  const [adding, setAdding] = useState(false);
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
    toast(`${todo.length} séance${todo.length > 1 ? 's' : ''} validée${todo.length > 1 ? 's' : ''}`, () => restore(before));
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

        <button className="add-extra fade-up" onClick={() => setAdding(true)}>
          <Plus size={18} /> Séance hors planning
          <small>stage, rattrapage, balade…</small>
        </button>

        {!entries.length && (
          <div className="empty">
            <Art name="empty" className="empty-art" />
            <h3>Aucun cours cette saison</h3>
            <p>Vérifiez vos jours de cours dans les réglages.</p>
          </div>
        )}

        {months.map(([monthKey, items]) => {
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
                  const lesson = byDate.get(key(d));
                  const status = lessonStatus(d, lesson, today);
                  const horse = horses.find((h) => h.id === lesson?.horseId);
                  const discipline = lesson?.discipline ? getDiscipline(lesson.discipline) : undefined;
                  return (
                    <div
                      key={d.toISOString()}
                      role="button"
                      tabIndex={0}
                      className={`lesson is-${status} ${isSameDay(d, today) ? 'is-today' : ''} ${lesson?.extra ? 'is-extra' : ''}`}
                      style={{ '--i': Math.min(i, 6) } as React.CSSProperties}
                      onClick={() => setOpen(d)}
                      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setOpen(d)}
                    >
                      <div className="lesson-date">
                        <small>{format(d, 'EEE', { locale: fr }).replace('.', '')}</small>
                        <strong>{format(d, 'd')}</strong>
                      </div>
                      <div className="lesson-body">
                        <div className="lesson-title">
                          {status === 'cancelled' ? (
                            'Cours annulé par le club'
                          ) : discipline ? (
                            discipline.label
                          ) : (
                            <span style={{ textTransform: 'capitalize' }}>{format(d, 'EEEE', { locale: fr })}</span>
                          )}
                        </div>
                        <div className="lesson-meta">
                          {lesson?.extra && <span className="tag">{lesson.extra}</span>}
                          {horse ? (
                            <>
                              <HorseAvatar horse={horse} size={18} />
                              <span>{horse.name}</span>
                            </>
                          ) : (
                            <span>
                              {lesson
                                ? status === 'cancelled'
                                  ? 'Ne compte pas comme une absence'
                                  : 'Sans cheval'
                                : status === 'upcoming'
                                  ? 'Cours prévu'
                                  : 'Étiez-vous là ?'}
                            </span>
                          )}
                          {lesson && status !== 'cancelled' && (
                            <>
                              <span className="dot" />
                              <span>{lesson.duration} min</span>
                            </>
                          )}
                          {lesson?.notes && <StickyNote size={13} aria-label="Avec notes" />}
                        </div>
                      </div>
                      {status === 'todo' ? (
                        <div className="quick">
                          <button
                            className="quick-no"
                            aria-label="Absent"
                            onClick={(e) => {
                              e.stopPropagation();
                              quickMark(d, false);
                            }}
                          >
                            <X size={17} strokeWidth={2.6} />
                          </button>
                          <button
                            className="quick-yes"
                            aria-label="Présent"
                            onClick={(e) => {
                              e.stopPropagation();
                              quickMark(d, true);
                            }}
                          >
                            <Check size={17} strokeWidth={2.8} />
                          </button>
                        </div>
                      ) : (
                        <span key={status} className={`status status-${status}`}>
                          {STATUS_LABEL[status]}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {open && <LessonSheet date={open} onClose={() => setOpen(null)} />}
      {openCompetition && <CompetitionSheet competition={openCompetition} onClose={() => setOpenCompetition(null)} />}
      {adding && (
        <ExtraLessonSheet
          plannedDates={planned}
          onClose={() => setAdding(false)}
          onCreated={(date) => setOpen(parseISO(date))}
        />
      )}
    </>
  );
};

export default CalendarView;
