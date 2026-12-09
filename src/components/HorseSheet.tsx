import React, { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Camera, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import type { Horse } from '../types';
import { getDiscipline } from '../disciplines';
import { imageToIcon } from '../utils/backup';
import { haptic } from '../utils/haptics';
import Sheet from './Sheet';
import HorseAvatar from './HorseAvatar';
import HorseLookup from './HorseLookup';

/** Common coats, offered as quick picks (free text is still possible). */
const COATS = ['Bai', 'Alezan', 'Gris', 'Noir', 'Pie', 'Palomino', 'Isabelle', 'Rouan'];

const NOTES_SHOWN = 5;

/** Add or edit a horse: photo, name, an optional profile, its figures and the notes taken with it. */
const HorseSheet: React.FC<{ horse?: Horse; onClose: () => void }> = ({ horse, onClose }) => {
  const { lessons, competitions, addHorse, updateHorse, removeHorse, snapshot, restore } = useApp();
  const notify = useToast();
  const [draft, setDraft] = useState<Horse>(() => horse ?? { id: crypto.randomUUID(), name: '' });
  const [allNotes, setAllNotes] = useState(false);
  const set = (changes: Partial<Horse>) => setDraft((d) => ({ ...d, ...changes }));

  const pick = async (file?: File) => {
    if (!file) return;
    try {
      set({ iconUrl: await imageToIcon(file, 256) });
    } catch (e) {
      notify((e as Error).message);
    }
  };

  const save = (close: () => void) => {
    if (!draft.name.trim()) return;
    const clean: Horse = {
      ...draft,
      name: draft.name.trim(),
      breed: draft.breed?.trim() || undefined,
      coat: draft.coat?.trim() || undefined,
      temperament: draft.temperament?.trim() || undefined,
      tips: draft.tips?.trim() || undefined,
    };
    if (horse) updateHorse(clean);
    else addHorse(clean);
    haptic('success');
    close();
  };

  // Figures and notebook, for a horse that already exists.
  const ridden = horse ? lessons.filter((l) => l.horseId === horse.id && l.isPresent) : [];
  const minutes = ridden.reduce((sum, l) => sum + l.duration, 0);
  const counts = new Map<string, number>();
  ridden.forEach((l) => l.discipline && counts.set(l.discipline, (counts.get(l.discipline) ?? 0) + 1));
  const favourite = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  const shows = horse ? competitions.filter((c) => c.horseId === horse.id) : [];
  const podiums = shows.filter((c) => c.rank && c.rank <= 3).length;
  const notes = (horse ? lessons.filter((l) => l.horseId === horse.id && l.notes?.trim()) : []).sort((a, b) =>
    b.date.localeCompare(a.date)
  );
  const age = draft.birthYear ? new Date().getFullYear() - draft.birthYear : null;

  return (
    <Sheet onClose={onClose} tall={!!horse}>
      {(close) => (
        <>
          <div className="sheet-head">
            <div style={{ flex: 1 }}>
              <div className="eyebrow">{horse ? 'Fiche cheval' : 'Nouveau cheval'}</div>
              <h2 style={{ textTransform: 'none' }}>{draft.name.trim() || 'Votre cheval'}</h2>
              {(age !== null || draft.breed || draft.coat || draft.sex) && (
                <p>
                  {[draft.sex, draft.breed, draft.coat, age !== null && age >= 0 ? `${age} ans` : null]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              )}
            </div>
            <button className="icon-btn" aria-label="Fermer" onClick={close}>
              <X size={20} />
            </button>
          </div>

          <div className="sheet-body">
            <label className="horse-photo">
              <div style={{ position: 'relative' }}>
                <HorseAvatar horse={draft} size={112} />
                <span className="photo-badge">
                  <Camera size={18} />
                </span>
              </div>
              <span className="hint" style={{ margin: 0 }}>
                Toucher pour choisir une photo
              </span>
              <input type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
            </label>

            {horse && ridden.length > 0 && (
              <div className="sheet-section">
                <div className="stat-grid three">
                  <div className="stat">
                    <div className="stat-value">{ridden.length}</div>
                    <div className="stat-label">séance{ridden.length > 1 ? 's' : ''}</div>
                  </div>
                  <div className="stat">
                    <div className="stat-value">{Math.round(minutes / 60)} h</div>
                    <div className="stat-label">ensemble</div>
                  </div>
                  <div className="stat">
                    <div className="stat-value">{shows.length}</div>
                    <div className="stat-label">
                      concours{podiums ? ` · ${podiums} podium${podiums > 1 ? 's' : ''}` : ''}
                    </div>
                  </div>
                </div>
                {favourite && (
                  <p className="hint" style={{ textAlign: 'center' }}>
                    Discipline préférée : <strong>{getDiscipline(favourite[0]).label}</strong>
                  </p>
                )}
              </div>
            )}

            <div className="sheet-section">
              <HorseLookup
                onPick={(fields) => {
                  set(fields);
                  haptic('success');
                  notify('Fiche remplie depuis le fichier IFCE');
                }}
              />
            </div>

            <div className="sheet-section">
              <label>
                <span className="field-label">Nom</span>
                <input
                  className="input"
                  placeholder="Ex. Tornade"
                  value={draft.name}
                  onChange={(e) => set({ name: e.target.value })}
                />
              </label>
            </div>

            <div className="sheet-section profile-block">
              <span className="field-label">
                Profil <small>· facultatif, complétez ce que vous savez</small>
              </span>
              <div className="grid-2">
                <label>
                  <span className="field-sub">Année de naissance</span>
                  <input
                    className="input"
                    type="number"
                    inputMode="numeric"
                    min={1980}
                    max={new Date().getFullYear()}
                    placeholder="2014"
                    value={draft.birthYear ?? ''}
                    onChange={(e) => set({ birthYear: e.target.value ? Number(e.target.value) : undefined })}
                  />
                </label>
                <label>
                  <span className="field-sub">Race</span>
                  <input
                    className="input"
                    placeholder="Selle Français"
                    value={draft.breed ?? ''}
                    onChange={(e) => set({ breed: e.target.value })}
                  />
                </label>
              </div>
              <span className="field-sub" style={{ marginTop: 12 }}>
                Robe
              </span>
              <div className="chips">
                {(draft.coat && !COATS.includes(draft.coat) ? [...COATS, draft.coat] : COATS).map((c) => (
                  <button
                    key={c}
                    className={`chip ${draft.coat === c ? 'on' : ''}`}
                    onClick={() => set({ coat: draft.coat === c ? undefined : c })}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <span className="field-sub" style={{ marginTop: 12 }}>
                Sexe
              </span>
              <div className="strip">
                {['Jument', 'Hongre', 'Mâle'].map((x) => (
                  <button
                    key={x}
                    className={draft.sex === x ? 'on' : ''}
                    onClick={() => set({ sex: draft.sex === x ? undefined : x })}
                  >
                    {x}
                  </button>
                ))}
              </div>
              {draft.pedigree && <p className="pedigree">{draft.pedigree}</p>}
              {draft.ifceUrl && (
                <a className="btn-link" href={draft.ifceUrl} target="_blank" rel="noreferrer">
                  Voir sa fiche sur infochevaux.ifce.fr
                </a>
              )}
              <label style={{ display: 'block', marginTop: 12 }}>
                <span className="field-sub">Caractère</span>
                <input
                  className="input"
                  placeholder="Calme, un peu tête en l'air au galop…"
                  value={draft.temperament ?? ''}
                  onChange={(e) => set({ temperament: e.target.value })}
                />
              </label>
              <label style={{ display: 'block', marginTop: 12 }}>
                <span className="field-sub">Ce qui marche bien avec lui</span>
                <textarea
                  className="input"
                  rows={2}
                  placeholder="Jambes légères, beaucoup de transitions, une carotte après…"
                  value={draft.tips ?? ''}
                  onChange={(e) => set({ tips: e.target.value })}
                  style={{ resize: 'none' }}
                />
              </label>
            </div>

            {notes.length > 0 && (
              <div className="sheet-section">
                <span className="field-label">Carnet de séances</span>
                <div className="notebook">
                  {(allNotes ? notes : notes.slice(0, NOTES_SHOWN)).map((l) => (
                    <div className="note" key={l.id}>
                      <div className="note-head">
                        <strong>{format(parseISO(l.date), 'd MMMM yyyy', { locale: fr })}</strong>
                        <span>{getDiscipline(l.discipline).label}</span>
                      </div>
                      <p>{l.notes}</p>
                    </div>
                  ))}
                </div>
                {notes.length > NOTES_SHOWN && (
                  <button className="btn-link" onClick={() => setAllNotes((v) => !v)}>
                    {allNotes ? 'Voir moins' : `Voir les ${notes.length} notes`}
                  </button>
                )}
              </div>
            )}

            <div className="sheet-section">
              <button
                className="btn btn-primary btn-block"
                disabled={!draft.name.trim()}
                onClick={() => save(close)}
                style={{ opacity: draft.name.trim() ? 1 : 0.5 }}
              >
                {horse ? 'Enregistrer' : 'Ajouter le cheval'}
              </button>
              {horse && (
                <button
                  className="btn btn-danger btn-block"
                  style={{ marginTop: 8 }}
                  onClick={() => {
                    // No confirmation dialog: the toast offers to undo instead.
                    const before = snapshot();
                    removeHorse(horse.id);
                    haptic('warning');
                    close();
                    notify(`${horse.name} supprimé`, () => restore(before));
                  }}
                >
                  <Trash2 size={17} /> Supprimer
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </Sheet>
  );
};

export default HorseSheet;
