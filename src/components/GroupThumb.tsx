import React from 'react';
import { GROUP_ART, type DisciplineGroup } from '../disciplines';
import Art from './Art';

/** Small round crop of a discipline family's illustration, used instead of emojis. */
const GroupThumb: React.FC<{ group: DisciplineGroup; size?: number }> = ({ group, size = 32 }) => (
  <Art name={GROUP_ART[group]} className="thumb" style={{ width: size, height: size }} />
);

export default GroupThumb;
