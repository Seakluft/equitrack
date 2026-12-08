import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const EXIT_MS = 260;

interface Props {
  onClose: () => void;
  /** Content, or a function receiving `close` (animated) for buttons inside the sheet. */
  children: React.ReactNode | ((close: () => void) => React.ReactNode);
  /** Full height, so the sheet does not jump while a list is filtered. */
  tall?: boolean;
}

// Number of sheets currently open, shared so one history entry covers them all.
let openSheets = 0;

/**
 * Bottom sheet that slides in and out. While open it holds a history entry, so the
 * Android back button (which goes back in the WebView history) closes the sheet
 * instead of the app.
 */
const Sheet: React.FC<Props> = ({ onClose, children, tall }) => {
  const [closing, setClosing] = useState(false);
  const closeRef = useRef(onClose);
  useLayoutEffect(() => {
    closeRef.current = onClose;
  });

  // Play the exit animation, then let the parent unmount the sheet.
  const close = useCallback(() => setClosing(true), []);
  useEffect(() => {
    if (!closing) return;
    const t = setTimeout(() => closeRef.current(), EXIT_MS);
    return () => clearTimeout(t);
  }, [closing]);

  useEffect(() => {
    openSheets += 1;
    if (!history.state?.sheet) history.pushState({ sheet: true }, '');
    window.addEventListener('popstate', close);
    document.body.style.overflow = 'hidden';
    return () => {
      openSheets -= 1;
      window.removeEventListener('popstate', close);
      // Deferred so a sheet that is immediately re-opened (React StrictMode) keeps the entry.
      setTimeout(() => {
        if (openSheets === 0) {
          document.body.style.overflow = '';
          if (history.state?.sheet) history.back();
        }
      }, 0);
    };
  }, [close]);

  // Rendered in <body> so animated (transformed) views never trap the fixed-position sheet.
  return createPortal(
    <>
      <div className={`sheet-backdrop ${closing ? 'is-closing' : ''}`} onClick={close} />
      <div className={`sheet ${tall ? 'sheet-tall' : ''} ${closing ? 'is-closing' : ''}`} role="dialog" aria-modal="true">
        <div className="sheet-handle" />
        {typeof children === 'function' ? children(close) : children}
      </div>
    </>,
    document.body,
  );
};

export default Sheet;
