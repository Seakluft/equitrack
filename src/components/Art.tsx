import React, { useState } from 'react';
import { PREVIEWS } from '../assets/art/previews';
import { ART, type ArtName } from '../assets/art';

interface Props {
  name: ArtName;
  className?: string;
  alt?: string;
  style?: React.CSSProperties;
}

/**
 * A bundled illustration that "blurs up": a tiny blurred preview is shown at once,
 * and the full image fades in over it once decoded.
 */
const Art: React.FC<Props> = ({ name, className = '', alt = '', style }) => {
  const [loaded, setLoaded] = useState(false);
  return (
    <span className={`art ${loaded ? 'is-loaded' : ''} ${className}`} style={{ ...style, backgroundImage: `url(${PREVIEWS[name]})` }}>
      <img src={ART[name]} alt={alt} decoding="async" onLoad={() => setLoaded(true)} draggable={false} />
    </span>
  );
};

export default Art;
