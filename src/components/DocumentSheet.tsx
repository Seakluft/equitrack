import React, { useEffect, useRef, useState } from 'react';
import { format } from 'date-fns';
import { Eye, FileUp, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import type { AppDocument } from '../types';
import { getFile, prepareFile } from '../utils/docStore';
import { DOC_TYPES, docType, expiryState, formatSize, openDocument } from '../utils/documents';
import { haptic } from '../utils/haptics';
import Sheet from './Sheet';

interface Props {
  /** The document to show and edit; a new one when omitted. */
  doc?: AppDocument;
  onClose: () => void;
}

/** Add a document (photo or PDF) or view, open and edit an existing one. */
const DocumentSheet: React.FC<Props> = ({ doc, onClose }) => {
  const { horses, saveDocument, removeDocument, snapshot, restore } = useApp();
  const toast = useToast();
  const fileInput = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<AppDocument>(
    () =>
      doc ?? {
        id: crypto.randomUUID(),
        type: DOC_TYPES[0].type,
        title: DOC_TYPES[0].type,
        fileName: '',
        mime: '',
        size: 0,
        addedAt: new Date().toISOString(),
        expires: DOC_TYPES[0].suggestExpiry?.(new Date()),
      }
  );
  const [file, setFile] = useState<Blob | null>(null); // new file chosen in this sheet
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (changes: Partial<AppDocument>) => setDraft((d) => ({ ...d, ...changes }));

  // Image preview: the new file, or the stored one.
  useEffect(() => {
    let url: string | null = null;
    let cancelled = false;
    (async () => {
      const blob = file ?? (doc ? await getFile(doc.id).catch(() => undefined) : undefined);
      if (cancelled || !blob || !blob.type.startsWith('image/')) return setPreview(null);
      url = URL.createObjectURL(blob);
      setPreview(url);
    })();
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [file, doc]);

  const chooseType = (type: string) => {
    const t = docType(type);
    const wasDefaultTitle = !draft.title.trim() || DOC_TYPES.some((d) => d.type === draft.title);
    set({
      type,
      title: wasDefaultTitle ? type : draft.title,
      expires: draft.expires && doc ? draft.expires : t.suggestExpiry?.(new Date()),
      horseId: type === 'Livret du cheval' ? draft.horseId : undefined,
    });
  };

  const pickFile = async (f?: File) => {
    if (!f) return;
    setError('');
    setBusy(true);
    try {
      const blob = await prepareFile(f);
      setFile(blob);
      set({ fileName: f.name, mime: blob.type || f.type, size: blob.size });
    } finally {
      setBusy(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  const save = async (close: () => void) => {
    if (!doc && !file) return setError('Choisissez d’abord une photo ou un PDF.');
    setBusy(true);
    try {
      await saveDocument({ ...draft, title: draft.title.trim() || draft.type }, file ?? undefined);
      haptic('success');
      close();
      toast(doc ? 'Document mis à jour' : 'Document ajouté');
    } catch (e) {
      setError(`Enregistrement impossible : ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  const open = async () => {
    try {
      await openDocument(draft);
    } catch (e) {
      toast((e as Error).message);
    }
  };

  const Icon = docType(draft.type).icon;
  const state = expiryState(draft);
  const hasFile = !!file || !!doc;

  return (
    <Sheet onClose={onClose} tall>
      {(close) => (
        <>
          <div className="sheet-head">
            <div style={{ flex: 1 }}>
              <div className="eyebrow">{doc ? draft.type : 'Nouveau document'}</div>
              <h2 style={{ textTransform: 'none' }}>{draft.title.trim() || draft.type}</h2>
              {state.kind !== 'none' && <p className={`doc-state-text is-${state.kind}`}>{state.label}</p>}
            </div>
            <button className="icon-btn" aria-label="Fermer" onClick={close}>
              <X size={20} />
            </button>
          </div>

          <div className="sheet-body">
            <div className="doc-preview">
              {preview ? (
                <img src={preview} alt={draft.title} />
              ) : (
                <div className="doc-preview-icon">
                  <Icon size={42} strokeWidth={1.4} />
                  <span>{hasFile ? draft.fileName || 'Document PDF' : 'Aucun fichier'}</span>
                </div>
              )}
            </div>
            {hasFile && (
              <p className="hint" style={{ textAlign: 'center' }}>
                {draft.fileName} · {formatSize(draft.size)}
              </p>
            )}

            <div className="sheet-section grid-2 doc-actions">
              <button className="btn btn-ghost" onClick={() => fileInput.current?.click()} disabled={busy}>
                <FileUp size={18} /> {hasFile ? 'Remplacer' : 'Choisir un fichier'}
              </button>
              <button className="btn btn-ghost" onClick={open} disabled={!doc || !!file}>
                <Eye size={18} /> Ouvrir
              </button>
            </div>
            <input
              ref={fileInput}
              type="file"
              accept="image/*,application/pdf"
              hidden
              onChange={(e) => pickFile(e.target.files?.[0])}
            />
            {error && <p className="field-error">{error}</p>}

            <div className="sheet-section">
              <span className="field-label">Type</span>
              <div className="chips">
                {DOC_TYPES.map((t) => (
                  <button
                    key={t.type}
                    className={`chip ${draft.type === t.type ? 'on' : ''}`}
                    onClick={() => chooseType(t.type)}
                  >
                    {t.type}
                  </button>
                ))}
              </div>
            </div>

            <div className="sheet-section">
              <label>
                <span className="field-label">Nom</span>
                <input className="input" value={draft.title} onChange={(e) => set({ title: e.target.value })} />
              </label>
            </div>

            <div className="sheet-section">
              <label>
                <span className="field-label">Valable jusqu'au</span>
                <input
                  className="input"
                  type="date"
                  value={draft.expires ?? ''}
                  onChange={(e) => set({ expires: e.target.value || undefined })}
                />
              </label>
              <p className="hint">
                {draft.type === 'Licence FFE'
                  ? 'Reportez la date de fin de validité inscrite sur votre licence : EquiTrack vous prévient 30 jours avant.'
                  : 'Facultatif. EquiTrack vous prévient 30 jours avant la fin de validité.'}
              </p>
            </div>

            {draft.type === 'Livret du cheval' && horses.length > 0 && (
              <div className="sheet-section">
                <span className="field-label">Cheval</span>
                <div className="chips">
                  {horses.map((h) => (
                    <button
                      key={h.id}
                      className={`chip ${draft.horseId === h.id ? 'on' : ''}`}
                      onClick={() => set({ horseId: draft.horseId === h.id ? undefined : h.id })}
                    >
                      {h.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="sheet-section">
              <button className="btn btn-primary btn-block" onClick={() => save(close)} disabled={busy}>
                {doc ? 'Enregistrer' : 'Ajouter le document'}
              </button>
              {doc && (
                <button
                  className="btn btn-danger btn-block"
                  style={{ marginTop: 8 }}
                  onClick={() => {
                    const before = snapshot();
                    removeDocument(doc.id);
                    haptic('warning');
                    close();
                    toast('Document supprimé', () => restore(before));
                  }}
                >
                  <Trash2 size={17} /> Supprimer
                </button>
              )}
              <p className="hint" style={{ textAlign: 'center', marginTop: 14 }}>
                Ajouté le {format(new Date(draft.addedAt), 'd/MM/yyyy')} · gardé uniquement sur ce téléphone et dans vos
                sauvegardes.
              </p>
            </div>
          </div>
        </>
      )}
    </Sheet>
  );
};

export default DocumentSheet;
