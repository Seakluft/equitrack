import React from 'react';

// Three nail holes per branch, placed on the centre line of the shoe (mirrored on the right).
const HOLES = [
  [9.9, 46.6],
  [8.2, 32.7],
  [16.2, 13.3],
];

/** The EquiTrack mark: a horseshoe with its nail holes cut out. */
const Horseshoe: React.FC<{ size?: number; className?: string }> = ({ size = 20, className }) => {
  const id = React.useId();
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <mask id={id}>
          <rect width="64" height="64" fill="white" />
          {HOLES.flatMap(([x, y]) => [
            <rect key={`l${y}`} x={x - 1.1} y={y - 2} width="2.2" height="4" rx="1.1" fill="black" />,
            <rect key={`r${y}`} x={64 - x - 1.1} y={y - 2} width="2.2" height="4" rx="1.1" fill="black" />,
          ])}
        </mask>
      </defs>
      <path
        d="M15 57 C 7 46, 6 29, 12 19 C 17 10, 25 7, 32 7 C 39 7, 47 10, 52 19 C 58 29, 57 46, 49 57"
        fill="none"
        stroke="currentColor"
        strokeWidth="8.5"
        strokeLinecap="round"
        mask={`url(#${id})`}
      />
    </svg>
  );
};

export default Horseshoe;
