import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { highestMilestone, milestoneText } from '../utils/milestones';
import { haptic } from '../utils/haptics';
import Sheet from './Sheet';
import Art from './Art';

const KEY = 'equitrack_milestone';

/**
 * Watches the number of lessons attended and celebrates each new milestone once.
 * On first run the current level is recorded silently, so existing riders are not flooded.
 */
const Celebration: React.FC = () => {
  const { lessons } = useApp();
  const count = lessons.filter((l) => l.isPresent).length;
  const [shown, setShown] = useState<number | null>(null);

  useEffect(() => {
    const reached = highestMilestone(count);
    const saved = localStorage.getItem(KEY);
    if (saved === null) {
      localStorage.setItem(KEY, String(reached));
      return;
    }
    if (reached > Number(saved)) {
      localStorage.setItem(KEY, String(reached));
      // Let the tap that triggered it finish (sheet closing, toast…) before celebrating.
      const t = setTimeout(() => {
        haptic('success');
        setShown(reached);
      }, 450);
      return () => clearTimeout(t);
    }
  }, [count]);

  if (shown === null) return null;
  const { title, text } = milestoneText(shown);

  return (
    <Sheet onClose={() => setShown(null)}>
      {(close) => (
        <div className="celebration">
          <div className="confetti" aria-hidden="true">
            {Array.from({ length: 18 }, (_, i) => (
              <span key={i} style={{ '--c': i } as React.CSSProperties} />
            ))}
          </div>
          <Art name="celebration" className="celebration-art" />
          <div className="celebration-count">{shown}</div>
          <h2>{title}</h2>
          <p>{text}</p>
          <button className="btn btn-primary btn-block" onClick={close}>
            Continuer
          </button>
        </div>
      )}
    </Sheet>
  );
};

export default Celebration;
