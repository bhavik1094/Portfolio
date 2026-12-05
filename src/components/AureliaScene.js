import React, { useState } from 'react';
import '../assets/AureliaScene.css';

export default function AureliaScene({ screens, expanded, fallback }) {
  const [unavailable, setUnavailable] = useState([]);
  if (!screens.dashboard || unavailable.includes(screens.dashboard.src)) return fallback;

  function monitor(view, sizes) {
    const image = screens[view];
    if (!image || unavailable.includes(image.src)) return null;
    return <span className={'aurelia-monitor aurelia-' + view}>
      <img src={image.src} srcSet={image.srcSet} sizes={sizes} width={image.width} height={image.height}
        alt={view === 'dashboard' ? image.alt : ''} loading="lazy" decoding="async"
        onError={() => setUnavailable(previous => [...previous, image.src])} />
    </span>;
  }

  return <span className={'aurelia-rig' + (expanded ? '' : ' aurelia-compact')}>
    <span className="aurelia-base" aria-hidden="true" />
    <span className="aurelia-mast" aria-hidden="true" />
    {monitor('dashboard', '(max-width: 900px) 85vw, (min-width: 1600px) 770px, 45vw')}
    {expanded && <>
      {monitor('users', '(min-width: 1600px) 420px, 24vw')}
      {monitor('orders', '(min-width: 1600px) 420px, 24vw')}
    </>}
  </span>;
}
