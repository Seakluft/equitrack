import React, { useRef, useState } from 'react';
import { Download, Pencil, Plus, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { haptic } from '../utils/haptics';
import type { Horse } from '../types';
import { autoBackupAvailable, readAutoBackupState, runAutoBackup, saveBackup } from '../utils/backup';
import ScheduleFields from './ScheduleFields';
import HorseAvatar from './HorseAvatar';
import HorseSheet from './HorseSheet';
import AboutSheet from './AboutSheet';
import DocumentsSection from './DocumentsSection';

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
  const { settings, updateSettings, horses, exportFull, importData, snapshot, restore } = useApp();
  const notify = useToast();
  const [editing, setEditing] = useState<Horse | 'new' | null>(null);
  const [about, setAbout] = useState(false);
  const importInput = useRef<HTMLInputElement>(null);

  const [auto, setAuto] = useState(readAutoBackupState);
  const [saving, setSaving] = useState(false);
  const autoLabel = !autoBackupAvailable()
    ? "Disponible dans l'application Android"
    : !settings.autoBackup
      ? 'Désactivée'
      : auto.error
        ? `Échec : ${auto.error}`
        : auto.at
          ? `Dernière copie le ${new Date(auto.at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`
          : 'Première copie au prochain lancement';

  const backupNow = async () => {
    setSaving(true);
    const state = await runAutoBackup(await exportFull());
    setAuto(state);
    setSaving(false);
    notify(state.error ? `Échec de la sauvegarde : ${state.error}` : 'Copie enregistrée dans Documents/EquiTrack');
  };

  const handleExport = async () => {
    try {
      await saveBackup(await exportFull());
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
      await importData(data);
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
                {(h.breed || h.coat || h.birthYear) && (
                  <small>
                    {[h.breed, h.coat, h.birthYear ? `${new Date().getFullYear() - h.birthYear} ans` : null]
                      .filter(Boolean)
                      .join(' · ')}
                  </small>
                )}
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

      <DocumentsSection />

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
          <div className="row auto-backup">
            <div className="row-text">
              <strong>Sauvegarde automatique</strong>
              <small>{autoLabel}</small>
            </div>
            <button
              role="switch"
              aria-checked={settings.autoBackup}
              aria-label="Sauvegarde automatique"
              className={`switch ${settings.autoBackup ? 'on' : ''}`}
              onClick={() => updateSettings({ ...settings, autoBackup: !settings.autoBackup })}
            >
              <span />
            </button>
          </div>
          {autoBackupAvailable() && settings.autoBackup && (
            <button className="btn-link" onClick={backupNow} disabled={saving}>
              {saving ? 'Sauvegarde en cours…' : 'Sauvegarder maintenant'}
            </button>
          )}
          <p className="hint" style={{ margin: '14px 0' }}>
            Une copie chaque semaine dans le dossier Documents/EquiTrack du téléphone : elle reste même si
            l'application est désinstallée. Pour la récupérer, touchez Restaurer et choisissez le fichier.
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
      <button className="about-link" onClick={() => setAbout(true)}>
        À propos et crédits
      </button>
      {about && <AboutSheet onClose={() => setAbout(false)} />}

      {editing && (
        <HorseSheet horse={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />
      )}
    </div>
  );
};

export default SettingsView;
