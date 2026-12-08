import React, { useState } from 'react';
import { differenceInCalendarDays, format, parseISO, startOfDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Plus, StickyNote } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Competition } from '../types';
import { getDiscipline } from '../disciplines';
import CompetitionSheet from './CompetitionSheet';
import HorseAvatar from './HorseAvatar';
import Art from './Art';
import { rankLabel } from '../utils/competitions';


const countdown = (date: string, today: Date) => {
  const n = differenceInCalendarDays(parseISO(date), today);
  if (n === 0) return "Aujourd'hui";
  if (n === 1) return 'Demain';
  return `Dans ${n} jours`;
};

const CompetitionRow: React.FC<{ c: Competition; past: boolean; index: number; onOpen: () => void }> = ({
  c,
  past,
  index,
  onOpen,
}) => {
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

const CompetitionsView: React.FC = () => {
  const { competitions, horses } = useApp();
  const [open, setOpen] = useState<Competition | 'new' | null>(null);
  const today = startOfDay(new Date());
  const todayStr = format(today, 'yyyy-MM-dd');

  // A handful of shows per season: no need to memoize.
  const upcoming = competitions.filter((c) => c.date >= todayStr).sort((a, b) => a.date.localeCompare(b.date));
  const past = competitions.filter((c) => c.date < todayStr).sort((a, b) => b.date.localeCompare(a.date));

  const next = upcoming[0];
  const nextHorse = horses.find((h) => h.id === next?.horseId);

  return (
    <>
      {next && (
        <button
          className="next fade-up sheen"
          style={{ width: 'calc(100% - 32px)', textAlign: 'left' }}
          onClick={() => setOpen(next)}
        >
          <div className="next-badge">
            <small>{format(parseISO(next.date), 'MMM', { locale: fr }).replace('.', '')}</small>
            <strong>{format(parseISO(next.date), 'd')}</strong>
          </div>
          <div className="next-text">
            <div className="eyebrow">Prochain concours</div>
            <h3>{countdown(next.date, today)}</h3>
            <p>
              {next.name}
              {next.className ? ` · ${next.className}` : ''}
            </p>
          </div>
          {nextHorse && <HorseAvatar horse={nextHorse} size={44} />}
        </button>
      )}

      <div className="content">
        <button className="btn btn-primary btn-block fade-up" onClick={() => setOpen('new')}>
          <Plus size={18} /> Ajouter un concours
        </button>

        {!competitions.length && (
          <div className="empty">
            <Art name="empty-competitions" className="empty-art" />
            <h3>Votre premier concours</h3>
            <p>Notez vos engagements, votre cheval et l'épreuve, puis vos résultats après le concours.</p>
          </div>
        )}

        {upcoming.length > 0 && (
          <section className="month">
            <div className="month-head">
              <h2>À venir</h2>
              <span>
                {upcoming.length} concours
              </span>
            </div>
            <div className="lessons">
              {upcoming.map((c, i) => (
                <CompetitionRow key={c.id} c={c} past={false} index={i} onOpen={() => setOpen(c)} />
              ))}
            </div>
          </section>
        )}

        {past.length > 0 && (
          <section className="month">
            <div className="month-head">
              <h2>Résultats</h2>
              <span>
                {past.filter((c) => c.rank && c.rank <= 3).length} podium
                {past.filter((c) => c.rank && c.rank <= 3).length > 1 ? 's' : ''}
              </span>
            </div>
            <div className="lessons">
              {past.map((c, i) => (
                <CompetitionRow key={c.id} c={c} past index={i} onOpen={() => setOpen(c)} />
              ))}
            </div>
          </section>
        )}
      </div>

      {open && <CompetitionSheet competition={open === 'new' ? undefined : open} onClose={() => setOpen(null)} />}
    </>
  );
};

export default CompetitionsView;
