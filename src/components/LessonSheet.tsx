import React, { useMemo, useState } from 'react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Check, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Lesson } from '../types';
import { DISCIPLINES, DISCIPLINE_GROUPS, GROUP_ART, getDiscipline } from '../disciplines';
import Art from './Art';
import GroupThumb from './GroupThumb';
import Stepper from './Stepper';
import { fallsLabel } from '../utils/falls';
import { useToast } from '../context/ToastContext';
import { haptic } from '../utils/haptics';
import { DURATIONS } from '../constants';
import { lessonStatus, STATUS_LABEL } from '../utils/lessonStatus';
import Sheet from './Sheet';
import HorseAvatar from './HorseAvatar';

const normalize = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const formatDuration = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ''}`);

interface Props {
  date: Date;
  onClose: () => void;
}

const LessonSheet: React.FC<Props> = ({ date, onClose }) => {
  const { lessons, horses, addLesson, removeLesson, draftLesson, snapshot, restore } = useApp();
  const toast = useToast();
  const dateStr = format(date, 'yyyy-MM-dd');
  const lesson = lessons.find((l) => l.date === dateStr);
  const status = lessonStatus(date, lesson);
  const [picking, setPicking] = useState(false);
  const [query, setQuery] = useState('');

  // A lesson with no record yet is shown pre-filled from the latest one (same horse,
  // discipline, duration); any change saves it, as "present" unless told otherwise.
  const shown = lesson ?? draftLesson(dateStr);
  const update = (changes: Partial<Lesson>) => {
    haptic();
    addLesson({ ...shown, ...changes });
  };

  const discipline = getDiscipline(shown.discipline);

  const groups = useMemo(() => {
    const q = normalize(query.trim());
    return DISCIPLINE_GROUPS.map((group) => ({
      group,
      items: DISCIPLINES.filter((d) => d.group === group && (!q || normalize(d.label).includes(q))),
    })).filter((g) => g.items.length);
  }, [query]);

  if (picking) {
    return (
      <Sheet onClose={onClose} tall>
        <div className="sheet-head">
          <button className="icon-btn" aria-label="Retour" onClick={() => setPicking(false)}>
            <ChevronLeft size={20} />
          </button>
          <div style={{ flex: 1 }}>
            <h2 style={{ textTransform: 'none' }}>Discipline</h2>
            <p>{DISCIPLINES.length} disciplines équestres</p>
          </div>
        </div>
        <div className="sheet-body">
          <div className="search">
            <div className="input-suffix">
              <input
                className="input"
                placeholder="Rechercher (voltige, polo, TREC…)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <span>
                <Search size={18} />
              </span>
            </div>
          </div>
          {groups.map(({ group, items }) => (
            <div className="discipline-group" key={group}>
              <h4>
                <GroupThumb group={group} size={28} />
                {group}
              </h4>
              <div className="discipline-list">
                {items.map((d) => (
                  <button
                    key={d.id}
                    className={`discipline-item ${d.id === discipline.id ? 'on' : ''}`}
                    onClick={() => {
                      update({ discipline: d.id });
                      setPicking(false);
                      setQuery('');
                    }}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
          {!groups.length && <p className="hint">Aucune discipline ne correspond. Choisissez « Autre ».</p>}
        </div>
      </Sheet>
    );
  }

  return (
    <Sheet onClose={onClose}>
      {(close) => (
        <>
          {/* Illustration of the discipline's family; cross-fades when the discipline changes. */}
          <div className="sheet-banner" aria-hidden="true">
            <Art key={discipline.group} name={GROUP_ART[discipline.group]} className="banner-in" />
          </div>
          <div className="sheet-head">
            <div style={{ flex: 1 }}>
              <div className="eyebrow">
                {lesson?.extra ? `${lesson.extra} · ` : ''}
                {STATUS_LABEL[status]}
              </div>
              <h2>{format(date, 'EEEE d MMMM', { locale: fr })}</h2>
              <p>{format(date, 'yyyy')}</p>
            </div>
            <button className="icon-btn" aria-label="Fermer" onClick={close}>
              <X size={20} />
            </button>
          </div>

          <div className="sheet-body">
            <div className="sheet-section">
              <div className="segmented">
                <button
                  className={lesson?.isPresent ? 'on-present' : ''}
                  onClick={() => update({ isPresent: true, cancelled: false })}
                >
                  <Check size={18} /> Présent
                </button>
                <button
                  className={lesson && !lesson.isPresent && !lesson.cancelled ? 'on-absent' : ''}
                  onClick={() => update({ isPresent: false, cancelled: false })}
                >
                  <X size={18} /> Absent
                </button>
              </div>
              {!lesson && lessons.length > 0 && (
                <p className="hint" style={{ textAlign: 'center' }}>
                  Pré-rempli d'après votre dernière séance : touchez Présent pour valider.
                </p>
              )}
              {/* A lesson the club cancelled is neither attended nor missed. */}
              {!lesson?.extra && (
                <button
                  className={`cancel-toggle ${lesson?.cancelled ? 'on' : ''}`}
                  onClick={() => update({ cancelled: !lesson?.cancelled, isPresent: false })}
                >
                  {lesson?.cancelled ? 'Cours annulé par le club · rétablir' : 'Le club a annulé ce cours'}
                </button>
              )}
            </div>

            <div className="sheet-section">
              <span className="field-label">Cheval</span>
              <div className="horse-pick">
                <button className={!shown.horseId ? 'on' : ''} onClick={() => update({ horseId: undefined })}>
                  <div className="none-avatar">—</div>
                  <span>Aucun</span>
                </button>
                {horses.map((h) => (
                  <button
                    key={h.id}
                    className={shown.horseId === h.id ? 'on' : ''}
                    onClick={() => update({ horseId: h.id })}
                  >
                    <HorseAvatar horse={h} size={58} />
                    <span>{h.name}</span>
                  </button>
                ))}
              </div>
              {!horses.length && <p className="hint">Ajoutez vos chevaux dans les réglages.</p>}
            </div>

            <div className="sheet-section">
              <span className="field-label">Discipline</span>
              <button className="discipline-current" onClick={() => setPicking(true)}>
                <GroupThumb group={discipline.group} size={40} />
                <strong>{discipline.label}</strong>
                <ChevronRight size={18} color="var(--muted)" />
              </button>
            </div>

            <div className="sheet-section">
              <span className="field-label">Durée</span>
              <div className="strip">
                {DURATIONS.map((m) => (
                  <button
                    key={m}
                    className={shown.duration === m ? 'on' : ''}
                    onClick={() => update({ duration: m })}
                  >
                    {formatDuration(m)}
                  </button>
                ))}
              </div>
            </div>

            <div className="sheet-section">
              <span className="field-label">Chutes</span>
              <Stepper
                value={shown.falls ?? 0}
                onChange={(falls) => update({ falls: falls || undefined })}
                label={fallsLabel}
              />
            </div>

            <div className="sheet-section">
              <span className="field-label">Notes</span>
              <textarea
                className="input"
                rows={3}
                placeholder="Exercices, ressenti, progrès…"
                value={shown.notes ?? ''}
                onChange={(e) => update({ notes: e.target.value })}
                style={{ resize: 'none' }}
              />
            </div>

            <p className="sheet-note">Chaque modification est enregistrée automatiquement.</p>

            {lesson && (
              <div className="sheet-section" style={{ textAlign: 'center' }}>
                <button
                  className="btn btn-danger"
                  onClick={() => {
                    const before = snapshot();
                    removeLesson(dateStr);
                    haptic('warning');
                    close();
                    toast('Séance effacée', () => restore(before));
                  }}
                >
                  {lesson.extra ? 'Supprimer cette séance' : 'Effacer cette séance'}
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </Sheet>
  );
};

export default LessonSheet;
