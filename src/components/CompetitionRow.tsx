import React from 'react';
import { differenceInCalendarDays, format, parseISO, startOfDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import { StickyNote } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Competition } from '../types';
import { getDiscipline } from '../disciplines';
import { rankLabel } from '../utils/competitions';
import HorseAvatar from './HorseAvatar';

/** One show in a ruled list: date tile, place, details, then placing or countdown. */
interface Props {
  c: Competition;
  past: boolean;
  index: number;
  onOpen: () => void;
  /** In the calendar, a tag tells the show apart from the lessons around it. */
  tagged?: boolean;
}

const CompetitionRow: React.FC<Props> = ({ c, past, index, onOpen, tagged }) => {
  const { horses } = useApp();
  const horse = horses.find((h) => h.id === c.horseId);
  const d = parseISO(c.date);
  const discipline = getDiscipline(c.discipline);
  const podium = past && c.rank !== undefined && c.rank >= 1 && c.rank <= 3;
  const details = [discipline.label, c.level, c.className].filter(Boolean).join(' · ');

  return (
    <div
      role="button"
      tabIndex={0}
      className={`lesson comp-row ${podium ? 'is-podium' : ''}`}
      style={{ '--i': Math.min(index, 6) } as React.CSSProperties}
      onClick={onOpen}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onOpen()}
    >
      <div className="lesson-date">
        <small>{format(d, 'MMM', { locale: fr }).replace('.', '')}</small>
        <strong>{format(d, 'd')}</strong>
      </div>
      <div className="lesson-body">
        <div className="lesson-title">{c.name}</div>
        <div className="lesson-meta">
          {tagged && <span className="tag tag-comp">Concours</span>}
          {horse && <HorseAvatar horse={horse} size={18} />}
          <span>{details}</span>
          {c.notes && <StickyNote size={13} aria-label="Avec notes" />}
        </div>
      </div>
      {past ? (
        c.rank ? (
          <span className={`rank ${podium ? `rank-${c.rank}` : ''}`}>
            <strong>{rankLabel(c.rank)}</strong>
            {c.entries ? <small>/ {c.entries}</small> : null}
          </span>
        ) : (
          <span className="status status-todo">{c.score ? c.score : 'Résultat ?'}</span>
        )
      ) : (
        <span className="status status-upcoming">
          J-{Math.max(0, differenceInCalendarDays(d, startOfDay(new Date())))}
        </span>
      )}
    </div>
  );
};

export default CompetitionRow;
