import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AppDocument } from '../types';
import { docType, expiryState } from '../utils/documents';
import DocumentSheet from './DocumentSheet';
import ExpiryAlerts from './ExpiryAlerts';

/** "Documents" section of the settings: licence, medical certificate, insurance, horse papers… */
const DocumentsSection: React.FC = () => {
  const { documents, horses } = useApp();
  const [open, setOpen] = useState<AppDocument | 'new' | null>(null);
  // Licence and certificate first, then by type and name.
  const sorted = [...documents].sort((a, b) => a.type.localeCompare(b.type) || a.title.localeCompare(b.title));

  return (
    <div className="section">
      <div className="section-label">Documents</div>
      <ExpiryAlerts />
      <div className="card">
        {sorted.map((doc) => {
          const Icon = docType(doc.type).icon;
          const state = expiryState(doc);
          const horse = horses.find((h) => h.id === doc.horseId);
          return (
            <button className="row doc-row" key={doc.id} onClick={() => setOpen(doc)}>
              <span className="doc-icon">
                <Icon size={20} />
              </span>
              <span className="row-text">
                <strong>{doc.title}</strong>
                <small>
                  {[doc.type !== doc.title ? doc.type : null, horse?.name, state.kind !== 'none' ? state.label : null]
                    .filter(Boolean)
                    .join(' · ') || doc.fileName}
                </small>
              </span>
              {state.kind === 'soon' || state.kind === 'expired' ? (
                <span className={`status status-${state.kind === 'expired' ? 'absent' : 'todo'}`}>
                  {state.kind === 'expired' ? 'Expiré' : 'Bientôt'}
                </span>
              ) : null}
            </button>
          );
        })}
        <div className={documents.length ? 'row' : ''}>
          <button className="btn btn-ghost btn-block" onClick={() => setOpen('new')}>
            <Plus size={18} /> Ajouter un document
          </button>
        </div>
        {!documents.length && (
          <p className="hint" style={{ textAlign: 'center' }}>
            Licence FFE, certificat médical, assurance, livret du cheval… en photo ou en PDF, toujours dans votre poche.
          </p>
        )}
      </div>
      {open && <DocumentSheet doc={open === 'new' ? undefined : open} onClose={() => setOpen(null)} />}
    </div>
  );
};

export default DocumentsSection;
