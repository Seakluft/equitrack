import React, { useMemo, useRef, useState } from 'react';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import { fr } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Plus, Trophy } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Competition } from '../types';
import { lessonStatus } from '../utils/lessonStatus';
import LessonRow from './LessonRow';
import CompetitionRow from './CompetitionRow';

const key = (d: Date) => format(d, 'yyyy-MM-dd');
const WEEK_HEAD = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

interface Props {
  /** Regular lesson dates of the season (holidays removed). */
  dates: Date[];
  range: { start: string; end: string };
  onOpenLesson: (date: Date) => void;
  onOpenCompetition: (c: Competition) => void;
  onQuickMark: (date: Date, present: boolean) => void;
  /** Add a session on a day without one. */
  onAdd: (date: string) => void;
}

/** Agenda view: one month as a grid, a marker per lesson or show, and the chosen day's details below. */
const MonthView: React.FC<Props> = ({ dates, range, onOpenLesson, onOpenCompetition, onQuickMark, onAdd }) => {
  const { lessons, competitions, holidays } = useApp();
  const today = startOfDay(new Date());
  const seasonStart = parseISO(range.start);
  const seasonEnd = parseISO(range.end);
  const [month, setMonth] = useState(() =>
    startOfMonth(today >= seasonStart && today <= seasonEnd ? today : seasonStart),
  );
  const [selected, setSelected] = useState<Date>(() => (isSameMonth(today, month) ? today : month));
  const [dir, setDir] = useState<'left' | 'right'>('right');

  const planned = useMemo(() => new Set(dates.map(key)), [dates]);
  const byDate = useMemo(() => new Map(lessons.map((l) => [l.date, l])), [lessons]);
  const showsByDate = useMemo(() => {
    const m = new Map<string, Competition[]>();
    competitions.forEach((c) => m.set(c.date, [...(m.get(c.date) ?? []), c]));
    return m;
  }, [competitions]);

  // School holidays as [first day off, day classes resume).
  const isHoliday = (d: Date) => {
    const k = key(d);
    return holidays.some((h) => k >= h.start_date && k < h.end_date);
  };

  const days = eachDayOfInterval({
    start: startOfWeek(month, { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }),
  });

  const canPrev = startOfMonth(addMonths(month, -1)) >= startOfMonth(seasonStart);
  const canNext = startOfMonth(addMonths(month, 1)) <= startOfMonth(seasonEnd);
  const shift = (delta: number) => {
    if ((delta < 0 && !canPrev) || (delta > 0 && !canNext)) return;
    const next = addMonths(month, delta);
    setDir(delta > 0 ? 'right' : 'left');
    setMonth(next);
    setSelected(isSameMonth(today, next) ? today : startOfMonth(next));
  };

  // Horizontal swipe changes month.
  const touch = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY });
  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current.x;
    const dy = e.changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) shift(dx < 0 ? 1 : -1);
  };

  // Month summary
  const monthKeys = days.filter((d) => isSameMonth(d, month)).map(key);
  const monthLessons = monthKeys.filter((k) => planned.has(k) || byDate.get(k)?.extra);
  const done = monthLessons.filter((k) => byDate.get(k)?.isPresent).length;
  const counted = monthLessons.filter((k) => !byDate.get(k)?.cancelled).length;
  const monthShows = monthKeys.reduce((n, k) => n + (showsByDate.get(k)?.length ?? 0), 0);

  const selKey = key(selected);
  const selLesson = byDate.get(selKey);
  const selHasLesson = planned.has(selKey) || !!selLesson;
  const selShows = showsByDate.get(selKey) ?? [];

  return (
    <div className="month-view fade-up">
      <div className="mv-head">
        <button className="icon-btn" aria-label="Mois précédent" disabled={!canPrev} onClick={() => shift(-1)}>
          <ChevronLeft size={20} />
        </button>
        <div className="mv-title" key={key(month)}>
          <h2>{format(month, 'MMMM yyyy', { locale: fr })}</h2>
          <span>
            {done}/{counted} cours{monthShows ? ` · ${monthShows} concours` : ''}
          </span>
        </div>
        <button className="icon-btn" aria-label="Mois suivant" disabled={!canNext} onClick={() => shift(1)}>
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="mv-grid-wrap" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <div className="mv-week">
          {WEEK_HEAD.map((d, i) => (
            <span key={i}>{d}</span>
          ))}
        </div>
        <div className={`mv-grid slide-${dir}`} key={key(month)}>
          {days.map((d) => {
            const k = key(d);
            const inMonth = isSameMonth(d, month);
            const lesson = byDate.get(k);
            const hasLesson = planned.has(k) || !!lesson;
            const status = hasLesson ? lessonStatus(d, lesson, today) : null;
            const shows = showsByDate.get(k);
            return (
              <button
                key={k}
                className={[
                  'mv-day',
                  inMonth ? '' : 'out',
                  isSameDay(d, today) ? 'today' : '',
                  isSameDay(d, selected) ? 'selected' : '',
                  isHoliday(d) ? 'holiday' : '',
                ].join(' ')}
                onClick={() => inMonth && setSelected(d)}
                disabled={!inMonth}
                aria-label={format(d, 'EEEE d MMMM', { locale: fr })}
              >
                <span className="mv-num">{format(d, 'd')}</span>
                <span className="mv-marks">
                  {status && <i className={`mark mark-${status} ${lesson?.extra ? 'mark-extra' : ''}`} />}
                  {shows && <Trophy size={11} className="mark-show" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mv-legend">
        <span>
          <i className="mark mark-present" /> monté
        </span>
        <span>
          <i className="mark mark-upcoming" /> prévu
        </span>
        <span>
          <i className="mark mark-absent" /> absent
        </span>
        <span>
          <Trophy size={11} className="mark-show" /> concours
        </span>
        {holidays.length > 0 && (
          <span>
            <i className="mark-holiday" /> vacances
          </span>
        )}
      </div>

      <div className="mv-day-panel" key={selKey}>
        <div className="mv-day-title">
          <h3>{format(selected, 'EEEE d MMMM', { locale: fr })}</h3>
          {isHoliday(selected) && <span className="tag">Vacances scolaires</span>}
        </div>
        {(selHasLesson || selShows.length > 0) && (
          <div className="lessons">
            {selHasLesson && (
              <LessonRow
                date={selected}
                lesson={selLesson}
                index={0}
                onOpen={() => onOpenLesson(selected)}
                onQuickMark={(present) => onQuickMark(selected, present)}
              />
            )}
            {selShows.map((c, i) => (
              <CompetitionRow
                key={c.id}
                c={c}
                past={c.date < key(today)}
                index={i + 1}
                tagged
                onOpen={() => onOpenCompetition(c)}
              />
            ))}
          </div>
        )}
        {!selHasLesson && (
          <button className="add-extra" onClick={() => onAdd(selKey)}>
            <Plus size={18} /> Ajouter une séance ce jour
            <small>stage, rattrapage, balade…</small>
          </button>
        )}
      </div>
    </div>
  );
};

export default MonthView;
