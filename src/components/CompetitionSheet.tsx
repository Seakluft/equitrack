import React, { useState } from 'react';
import { format } from 'date-fns';
import { X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import type { Competition } from '../types';
import { DISCIPLINES, DISCIPLINE_GROUPS, GROUP_ART, getDiscipline } from '../disciplines';
import { haptic } from '../utils/haptics';
import { LEVELS } from '../constants';
import Sheet from './Sheet';
import Art from './Art';
import HorseAvatar from './HorseAvatar';
import Stepper from './Stepper';
import { fallsLabel } from '../utils/falls';

interface Props {
  /** The competition to edit; a new one when omitted. */
  competition?: Competition;
  onClose: () => void;
}

const numberOrUndefined = (v: string) => (v.trim() === '' ? undefined : Math.max(0, Number(v)));

const CompetitionSheet: React.FC<Props> = ({ competition, onClose }) => {
  const { horses, lessons, saveCompetition, removeCompetition, snapshot, restore } = useApp();
  const toast = useToast();

  // A new show starts from the horse and discipline of the latest lesson.
  const latest = [...lessons].sort((a, b) => b.date.localeCompare(a.date)).find((l) => l.isPresent);
  const [draft, setDraft] = useState<Competition>(
    () =>
      competition ?? {
        id: crypto.randomUUID(),
        date: format(new Date(), 'yyyy-MM-dd'),
        name: '',
        discipline: latest?.discipline && getDiscipline(latest.discipline).id !== 'Other' ? latest.discipline : 'Jumping',
        level: 'Club',
        horseId: latest?.horseId && horses.some((h) => h.id === latest.horseId) ? latest.horseId : undefined,
      },
  );
  const [error, setError] = useState('');

  const set = (changes: Partial<Competition>) => {
    setDraft((d) => ({ ...d, ...changes }));
    if (changes.name) setError('');
  };

  const isPast = draft.date <= format(new Date(), 'yyyy-MM-dd');
  const discipline = getDiscipline(draft.discipline);

  const save = (close: () => void) => {
    if (!draft.name.trim()) {
      setError('Indiquez le lieu ou le nom du concours.');
      return;
    }
    saveCompetition({ ...draft, name: draft.name.trim() });
    haptic('success');
    close();
    toast(competition ? 'Concours mis à jour' : 'Concours ajouté');
  };

  return (
    <Sheet onClose={onClose} tall>
      {(close) => (
        <>
          <div className="sheet-banner" aria-hidden="true">
            <Art key={discipline.group} name={GROUP_ART[discipline.group]} className="banner-in" />
          </div>
          <div className="sheet-head">
            <div style={{ flex: 1 }}>
              <div className="eyebrow">{competition ? 'Concours' : 'Nouveau concours'}</div>
              <h2 style={{ textTransform: 'none' }}>{draft.name.trim() || 'Votre concours'}</h2>
            </div>
            <button className="icon-btn" aria-label="Fermer" onClick={close}>
              <X size={20} />
            </button>
          </div>

          <div className="sheet-body">
            <div className="sheet-section">
              <label>
                <span className="field-label">Lieu ou nom du concours</span>
                <input
                  className="input"
                  placeholder="Le Mans – Haras de la Vallée"
                  value={draft.name}
                  onChange={(e) => set({ name: e.target.value })}
                />
              </label>
              {error && <p className="field-error">{error}</p>}
            </div>

            <div className="sheet-section">
              <label>
                <span className="field-label">Date</span>
                <input
                  className="input"
                  type="date"
                  value={draft.date}
                  onChange={(e) => e.target.value && set({ date: e.target.value })}
                />
              </label>
            </div>

            <div className="sheet-section">
              <label>
                <span className="field-label">Discipline</span>
                <select className="input" value={draft.discipline} onChange={(e) => set({ discipline: e.target.value })}>
                  {DISCIPLINE_GROUPS.map((group) => (
                    <optgroup key={group} label={group}>
                      {DISCIPLINES.filter((d) => d.group === group).map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.label}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>
            </div>

            <div className="sheet-section">
              <span className="field-label">Niveau</span>
              <div className="strip">
                {LEVELS.map((l) => (
                  <button key={l} className={draft.level === l ? 'on' : ''} onClick={() => set({ level: l })}>
                    {l}
                  </button>
                ))}
              </div>
            </div>

            <div className="sheet-section">
              <label>
                <span className="field-label">Épreuve</span>
                <input
                  className="input"
                  placeholder="Club 2 Grand Prix, Amateur 3 Préparatoire…"
                  value={draft.className ?? ''}
                  onChange={(e) => set({ className: e.target.value })}
                />
              </label>
            </div>

            <div className="sheet-section">
              <span className="field-label">Cheval</span>
              <div className="horse-pick">
                <button className={!draft.horseId ? 'on' : ''} onClick={() => set({ horseId: undefined })}>
                  <div className="none-avatar">—</div>
                  <span>Aucun</span>
                </button>
                {horses.map((h) => (
                  <button key={h.id} className={draft.horseId === h.id ? 'on' : ''} onClick={() => set({ horseId: h.id })}>
                    <HorseAvatar horse={h} size={58} />
                    <span>{h.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {isPast && (
              <div className="sheet-section result-block">
                <span className="field-label">Résultat</span>
                <div className="grid-2">
                  <label>
                    <span className="field-sub">Classement</span>
                    <input
                      className="input"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      placeholder="3"
                      value={draft.rank ?? ''}
                      onChange={(e) => set({ rank: numberOrUndefined(e.target.value) })}
                    />
                  </label>
                  <label>
                    <span className="field-sub">Partants</span>
                    <input
                      className="input"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      placeholder="24"
                      value={draft.entries ?? ''}
                      onChange={(e) => set({ entries: numberOrUndefined(e.target.value) })}
                    />
                  </label>
                </div>
                <span className="field-sub" style={{ marginTop: 12 }}>
                  Chutes
                </span>
                <Stepper value={draft.falls ?? 0} onChange={(falls) => set({ falls: falls || undefined })} label={fallsLabel} />
                <label style={{ display: 'block', marginTop: 12 }}>
                  <span className="field-sub">Score ou pénalités</span>
                  <input
                    className="input"
                    placeholder="Sans faute, 4 pts, 68,5 %…"
                    value={draft.score ?? ''}
                    onChange={(e) => set({ score: e.target.value })}
                  />
                </label>
              </div>
            )}

            <div className="sheet-section">
              <span className="field-label">Notes</span>
              <textarea
                className="input"
                rows={3}
                placeholder="Parcours, ressenti, points à travailler…"
                value={draft.notes ?? ''}
                onChange={(e) => set({ notes: e.target.value })}
                style={{ resize: 'none' }}
              />
            </div>

            <div className="sheet-section">
              <button className="btn btn-primary btn-block" onClick={() => save(close)}>
                {competition ? 'Enregistrer' : 'Ajouter le concours'}
              </button>
              {competition && (
                <button
                  className="btn btn-danger btn-block"
                  style={{ marginTop: 8 }}
                  onClick={() => {
                    const before = snapshot();
                    removeCompetition(competition.id);
                    haptic('warning');
                    close();
                    toast('Concours supprimé', () => restore(before));
                  }}
                >
                  Supprimer ce concours
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </Sheet>
  );
};

export default CompetitionSheet;
