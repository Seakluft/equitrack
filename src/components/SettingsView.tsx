import React, { useRef, useState } from 'react';
import { Camera, Download, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { haptic } from '../utils/haptics';
import type { Horse } from '../types';
import { imageToIcon, saveBackup } from '../utils/backup';
import ScheduleFields from './ScheduleFields';
import HorseAvatar from './HorseAvatar';
import Sheet from './Sheet';

/** Add or edit a horse: name + photo picked on the phone. */
const HorseSheet: React.FC<{ horse?: Horse; onClose: () => void }> = ({ horse, onClose }) => {
  const { addHorse, updateHorse, removeHorse, snapshot, restore } = useApp();
  const notify = useToast();
  const [name, setName] = useState(horse?.name ?? '');
  const [icon, setIcon] = useState(horse?.iconUrl);

  const pick = async (file?: File) => {
    if (!file) return;
    try {
      setIcon(await imageToIcon(file, 256));
    } catch (e) {
      notify((e as Error).message);
    }
  };

  const save = (close: () => void) => {
    if (!name.trim()) return;
    if (horse) updateHorse({ ...horse, name: name.trim(), iconUrl: icon });
    else addHorse({ id: crypto.randomUUID(), name: name.trim(), iconUrl: icon });
    close();
  };

  return (
    <Sheet onClose={onClose}>
      {(close) => (
        <>
          <div className="sheet-head">
            <div style={{ flex: 1 }}>
              <div className="eyebrow">{horse ? 'Modifier' : 'Nouveau cheval'}</div>
              <h2 style={{ textTransform: 'none' }}>{name.trim() || 'Votre cheval'}</h2>
            </div>
          </div>
          <div className="sheet-body">
            <label
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, cursor: 'pointer' }}
            >
              <div style={{ position: 'relative' }}>
                <HorseAvatar horse={{ id: '', name, iconUrl: icon }} size={112} />
                <span
                  className="icon-btn"
                  style={{
                    position: 'absolute',
                    right: -2,
                    bottom: -2,
                    borderRadius: '50%',
                    background: 'var(--forest)',
                    color: '#f6efe2',
                    borderColor: 'var(--card)',
                  }}
                >
                  <Camera size={18} />
                </span>
              </div>
              <span className="hint" style={{ margin: 0 }}>
                Toucher pour choisir une photo
              </span>
              <input type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
            </label>

            <div className="sheet-section" style={{ marginTop: 22 }}>
              <span className="field-label">Nom</span>
              <input
                className="input"
                placeholder="Ex. Tornade"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="sheet-section">
              <button
                className="btn btn-primary btn-block"
                disabled={!name.trim()}
                onClick={() => save(close)}
                style={{ opacity: name.trim() ? 1 : 0.5 }}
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

const NumberField: React.FC<{ label: string; suffix: string; value: number; onChange: (n: number) => void }> = ({
  label,
  suffix,
  value,
  onChange,
}) => (
  <label>
    <span className="field-label">{label}</span>
    <div className="input-suffix">
      <input
        className="input"
        type="number"
        inputMode="decimal"
        min={0}
        value={Number.isFinite(value) ? value : ''}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <span>{suffix}</span>
    </div>
  </label>
);

const SettingsView: React.FC = () => {
  const { settings, updateSettings, horses, exportData, importData, snapshot, restore } = useApp();
  const notify = useToast();
  const [editing, setEditing] = useState<Horse | 'new' | null>(null);
  const importInput = useRef<HTMLInputElement>(null);

  const handleExport = async () => {
    try {
      await saveBackup(exportData());
      notify('Sauvegarde créée');
    } catch (e) {
      notify(`Échec de la sauvegarde : ${(e as Error).message}`);
    }
  };

  const handleImport = async (file?: File) => {
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      const before = snapshot();
      importData(data);
      haptic('success');
      notify('Sauvegarde restaurée', () => restore(before));
    } catch (e) {
      notify(`Échec de la restauration : ${(e as Error).message}`);
    } finally {
      if (importInput.current) importInput.current.value = '';
    }
  };

  return (
    <div className="content">
      <div className="section" style={{ marginTop: 0 }}>
        <div className="section-label">Planning</div>
        <div className="card">
          <span className="field-label">Jours de cours</span>
          <ScheduleFields
            value={{ lessonDays: settings.lessonDays, skipHolidays: settings.skipHolidays, zone: settings.zone }}
            onChange={(schedule) => updateSettings({ ...settings, ...schedule })}
          />
        </div>
      </div>

      <div className="section">
        <div className="section-label">Chevaux</div>
        <div className="card">
          {horses.map((h) => (
            <div className="row" key={h.id}>
              <HorseAvatar horse={h} size={44} />
              <div className="row-text">
                <strong>{h.name}</strong>
              </div>
              <button className="icon-btn" aria-label={`Modifier ${h.name}`} onClick={() => setEditing(h)}>
                <Pencil size={16} />
              </button>
            </div>
          ))}
          <div className={horses.length ? 'row' : ''}>
            <button className="btn btn-ghost btn-block" onClick={() => setEditing('new')}>
              <Plus size={18} /> Ajouter un cheval
            </button>
          </div>
        </div>
      </div>

      <div className="section">
        <div className="section-label">Saison & cavalier</div>
        <div className="card">
          <div className="grid-2">
            <NumberField
              label="Licence"
              suffix="€"
              value={settings.licensePrice}
              onChange={(n) => updateSettings({ ...settings, licensePrice: n })}
            />
            <NumberField
              label="Forfait saison"
              suffix="€"
              value={settings.forfaitPrice}
              onChange={(n) => updateSettings({ ...settings, forfaitPrice: n })}
            />
          </div>
          <div style={{ marginTop: 14 }}>
            <NumberField
              label="Votre poids (pour les calories)"
              suffix="kg"
              value={settings.weight}
              onChange={(n) => updateSettings({ ...settings, weight: n })}
            />
          </div>
        </div>
      </div>

      <div className="section">
        <div className="section-label">Sauvegarde</div>
        <div className="card">
          <p className="hint" style={{ margin: '0 0 14px' }}>
            Vos données restent sur ce téléphone. Exportez-les de temps en temps : désinstaller l'application les
            efface.
          </p>
          <div className="grid-2">
            <button className="btn btn-ghost" onClick={handleExport}>
              <Download size={18} /> Exporter
            </button>
            <button className="btn btn-ghost" onClick={() => importInput.current?.click()}>
              <Upload size={18} /> Restaurer
            </button>
          </div>
          <input
            ref={importInput}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => handleImport(e.target.files?.[0])}
          />
        </div>
      </div>

      <p className="hint" style={{ textAlign: 'center', marginTop: 28 }}>
        EquiTrack · fonctionne sans connexion
      </p>

      {editing && (
        <HorseSheet horse={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />
      )}
    </div>
  );
};

export default SettingsView;
