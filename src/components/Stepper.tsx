import React from 'react';
import { Minus, Plus } from 'lucide-react';

interface Props {
  value: number;
  onChange: (value: number) => void;
  /** Text for the current value, e.g. "Aucune chute" / "2 chutes". */
  label: (value: number) => string;
  max?: number;
}

/** − value + counter, for small counts such as falls. */
const Stepper: React.FC<Props> = ({ value, onChange, label, max = 20 }) => (
  <div className="stepper">
    <button
      type="button"
      aria-label="Moins"
      disabled={value <= 0}
      onClick={() => onChange(Math.max(0, value - 1))}
    >
      <Minus size={18} />
    </button>
    <span className={value ? 'has-value' : ''} key={value}>
      {label(value)}
    </span>
    <button type="button" aria-label="Plus" disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}>
      <Plus size={18} />
    </button>
  </div>
);

export default Stepper;
