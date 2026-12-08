import React from 'react';
import type { Horse } from '../types';
import { ART } from '../assets/art';

const HorseAvatar: React.FC<{ horse?: Horse; size?: number }> = ({ horse, size = 40 }) => (
  <img
    className="avatar"
    src={horse?.iconUrl || ART['horse-default']}
    alt={horse?.name ?? ''}
    width={size}
    height={size}
    style={{ width: size, height: size }}
  />
);

export default HorseAvatar;
