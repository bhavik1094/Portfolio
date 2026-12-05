import React, { useState } from 'react';
import '../assets/InvoxaScene.css';

export default function InvoxaScene({ screens, showPanels, fallback }) {
  const [failed, setFailed] = useState([]);
  if (!screens.dashboard || failed.includes(screens.dashboard.src)) return fallback;

  function layer(view, sizes) {
    const screen = screens[view];
    if (!screen || failed.includes(screen.src)) return null;
    return <span className={'invoxa-layer invoxa-' + view}>
      <img src={screen.src} srcSet={screen.srcSet} sizes={sizes} width={screen.width} height={screen.height}
        alt={view === 'dashboard' ? screen.alt : ''} loading="lazy" decoding="async"
        onError={() => setFailed(previous => [...previous, screen.src])} />
    </span>;
  }

  return <span className={'invoxa-studio' + (showPanels ? '' : ' invoxa-compact')}>
    <span className="invoxa-floor" aria-hidden="true" />
    {showPanels && <>
      {layer('settings', '20vw')}
      {layer('products', '15vw')}
      {layer('clients', '15vw')}
    </>}
    {layer('dashboard', '(max-width: 900px) 72vw, (min-width: 1600px) 800px, 48vw')}
    {layer('mobile', '125px')}
  </span>;
}
