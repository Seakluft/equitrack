import React, { useState } from 'react';
import { format } from 'date-fns';
import { X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EXTRA_KINDS } from '../utils/lessonStatus';
import { haptic } from '../utils/haptics';
import Sheet from './Sheet';

interface Props {
  /** Dates (YYYY-MM-DD) of the regular lessons, so a session on one of them is not marked "extra". */
  plannedDates: Set<string>;
  /** Date to start from (YYYY-MM-DD); today when omitted. */
  initialDate?: string;
  onClose: () => void;
  /** Called with the new session's date, to open its lesson sheet. */
  onCreated: (date: string) => void;
}

/** Add a session outside the regular days: a course during the holidays, a make-up lesson, a ride… */
const ExtraLessonSheet: React.FC<Props> = ({ plannedDates, initialDate, onClose, onCreated }) => {
  const { lessons, addLesson, draftLesson } = useApp();
  const [date, setDate] = useState(initialDate ?? format(new Date(), 'yyyy-MM-dd'));
  const [kind, setKind] = useState(EXTRA_KINDS[0]);
  const existing = lessons.find((l) => l.date === date);

  const create = (close: () => void) => {
    if (!existing) {
      const lesson = draftLesson(date, true);
      addLesson(plannedDates.has(date) ? lesson : { ...lesson, extra: kind });
    }
    haptic('success');
    close();
    onCreated(date);
  };

  return (
    <Sheet onClose={onClose}>
      {(close) => (
        <>
          <div className="sheet-head">
            <div style={{ flex: 1 }}>
              <div className="eyebrow">Hors planning</div>
              <h2 style={{ textTransform: 'none' }}>Ajouter une séance</h2>
              <p>Un stage, un cours rattrapé, une balade…</p>
            </div>
            <button className="icon-btn" aria-label="Fermer" onClick={close}>
              <X size={20} />
            </button>
          </div>
          <div className="sheet-body">
            <div className="sheet-section">
              <label>
                <span className="field-label">Date</span>
                <input
                  className="input"
                  type="date"
                  value={date}
                  onChange={(e) => e.target.value && setDate(e.target.value)}
                />
              </label>
              {existing && <p className="hint">Une séance existe déjà ce jour-là : elle va s'ouvrir.</p>}
            </div>

            {!plannedDates.has(date) && !existing && (
              <div className="sheet-section">
                <span className="field-label">Type de séance</span>
                <div className="chips">
                  {EXTRA_KINDS.map((k) => (
                    <button key={k} className={`chip ${kind === k ? 'on' : ''}`} onClick={() => setKind(k)}>
                      {k}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="sheet-section">
              <button className="btn btn-primary btn-block" onClick={() => create(close)}>
                {existing ? 'Ouvrir la séance' : 'Ajouter la séance'}
              </button>
            </div>
          </div>
        </>
      )}
    </Sheet>
  );
};

export default ExtraLessonSheet;
