import React, { useState } from 'react';
import '../assets/LuxoraScene.css';

// Back to front. The compact layout brings the two mobile captures together.
const layers = ['checkout', 'collection', 'cart', 'home', 'product', 'mobileProduct', 'mobileHome'];

export default function LuxoraScene({ screens, fallback }) {
  const [failed, setFailed] = useState([]);
  if (failed.includes(screens.home.src)) return fallback;

  return <span className="luxora-campaign">
    <span className="luxora-floor" aria-hidden="true" />
    {layers.map(view => {
      const screen = screens[view];
      if (!screen || failed.includes(screen.src)) return null;
      return <span key={view} className={`luxora-frame luxora-${view}`}>
        <img src={screen.src} alt={screen.alt} loading="lazy" decoding="async"
          onError={() => setFailed(previous => [...previous, screen.src])} />
      </span>;
    })}
  </span>;
}
