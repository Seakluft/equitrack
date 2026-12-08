import React from 'react';
import { format, isSameDay, startOfDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Check, StickyNote, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Lesson } from '../types';
import { getDiscipline } from '../disciplines';
import { lessonStatus, STATUS_LABEL } from '../utils/lessonStatus';
import { fallsLabel } from '../utils/falls';
import HorseAvatar from './HorseAvatar';

interface Props {
  date: Date;
  lesson?: Lesson;
  index: number;
  onOpen: () => void;
  /** Quick "were you there?" answer for a past lesson not filled in yet. */
  onQuickMark: (present: boolean) => void;
}

/** One lesson in a ruled list: date tile, discipline and horse, then status or quick buttons. */
const LessonRow: React.FC<Props> = ({ date: d, lesson, index, onOpen, onQuickMark }) => {
  const { horses } = useApp();
  const today = startOfDay(new Date());
  const status = lessonStatus(d, lesson, today);
  const horse = horses.find((h) => h.id === lesson?.horseId);
  const discipline = lesson?.discipline ? getDiscipline(lesson.discipline) : undefined;

  return (
    <div
      role="button"
      tabIndex={0}
      className={`lesson is-${status} ${isSameDay(d, today) ? 'is-today' : ''} ${lesson?.extra ? 'is-extra' : ''}`}
      style={{ '--i': Math.min(index, 6) } as React.CSSProperties}
      onClick={onOpen}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onOpen()}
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
          {lesson?.falls ? <span className="tag tag-fall">{fallsLabel(lesson.falls)}</span> : null}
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
              onQuickMark(false);
            }}
          >
            <X size={17} strokeWidth={2.6} />
          </button>
          <button
            className="quick-yes"
            aria-label="Présent"
            onClick={(e) => {
              e.stopPropagation();
              onQuickMark(true);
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
};

export default LessonRow;
