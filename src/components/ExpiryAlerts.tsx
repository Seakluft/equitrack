import React, { useState } from 'react';
import { TriangleAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AppDocument } from '../types';
import { expiryState } from '../utils/documents';
import DocumentSheet from './DocumentSheet';

/** Banner for documents that expire within 30 days or have expired (licence, certificate…). */
const ExpiryAlerts: React.FC = () => {
  const { documents } = useApp();
  const [open, setOpen] = useState<AppDocument | null>(null);
  const alerts = documents
    .map((doc) => ({ doc, state: expiryState(doc) }))
    .filter(({ state }) => state.kind === 'soon' || state.kind === 'expired')
    .sort((a, b) => (a.doc.expires ?? '').localeCompare(b.doc.expires ?? ''));

  if (!alerts.length) return null;
  return (
    <>
      <div className="expiry-alerts fade-up">
        {alerts.map(({ doc, state }) => (
          <button key={doc.id} className={`expiry-alert is-${state.kind}`} onClick={() => setOpen(doc)}>
            <TriangleAlert size={18} />
            <span>
              <strong>{doc.title}</strong>
              <small>{state.kind !== 'none' ? state.label : ''}</small>
            </span>
          </button>
        ))}
      </div>
      {open && <DocumentSheet doc={open} onClose={() => setOpen(null)} />}
    </>
  );
};

export default ExpiryAlerts;
