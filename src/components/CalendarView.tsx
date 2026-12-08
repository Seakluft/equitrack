import React, { useEffect, useMemo, useRef, useState } from 'react';
import { differenceInCalendarDays, format, isSameDay, startOfDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Check, CheckCheck, StickyNote, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { getDiscipline } from '../disciplines';
import { lessonStatus, STATUS_LABEL } from '../utils/lessonStatus';
import { haptic } from '../utils/haptics';
import LessonSheet from './LessonSheet';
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

const CalendarView: React.FC<{ dates: Date[] }> = ({ dates }) => {
  const { lessons, horses, addLesson, addLessons, draftLesson, snapshot, restore } = useApp();
  const toast = useToast();
  const [open, setOpen] = useState<Date | null>(null);
  const today = startOfDay(new Date());

  const byDate = useMemo(() => new Map(lessons.map((l) => [l.date, l])), [lessons]);

  const months = useMemo(() => {
    const map = new Map<string, Date[]>();
    for (const d of dates) {
      const k = format(d, 'yyyy-MM');
      map.set(k, [...(map.get(k) ?? []), d]);
    }
    return [...map.entries()];
  }, [dates]);

  const next = dates.find((d) => d >= today);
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
            <div className="eyebrow">Prochain cours</div>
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

        {!dates.length && (
          <div className="empty">
            <Art name="empty" className="empty-art" />
            <h3>Aucun cours cette saison</h3>
            <p>Vérifiez vos jours de cours dans les réglages.</p>
          </div>
        )}

        {months.map(([monthKey, days]) => {
          const done = days.filter((d) => byDate.get(key(d))?.isPresent).length;
          return (
            <section className="month" key={monthKey} ref={monthKey === nextMonth ? nextMonthRef : undefined}>
              <div className="month-head">
                <h2>{format(days[0], 'MMMM yyyy', { locale: fr })}</h2>
                <span>
                  {done}/{days.length} cours
                </span>
              </div>
              <div className="lessons">
                {days.map((d, i) => {
                  const lesson = byDate.get(key(d));
                  const status = lessonStatus(d, lesson, today);
                  const horse = horses.find((h) => h.id === lesson?.horseId);
                  const discipline = lesson?.discipline ? getDiscipline(lesson.discipline) : undefined;
                  return (
                    <div
                      key={d.toISOString()}
                      role="button"
                      tabIndex={0}
                      className={`lesson is-${status} ${isSameDay(d, today) ? 'is-today' : ''}`}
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
                          {discipline ? (
                            discipline.label
                          ) : (
                            <span style={{ textTransform: 'capitalize' }}>{format(d, 'EEEE', { locale: fr })}</span>
                          )}
                        </div>
                        <div className="lesson-meta">
                          {horse ? (
                            <>
                              <HorseAvatar horse={horse} size={18} />
                              <span>{horse.name}</span>
                            </>
                          ) : (
                            <span>
                              {lesson ? 'Sans cheval' : status === 'upcoming' ? 'Cours prévu' : 'Étiez-vous là ?'}
                            </span>
                          )}
                          {lesson && (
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
    </>
  );
};

export default CalendarView;
