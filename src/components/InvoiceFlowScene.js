import React, { useState } from 'react';
import '../assets/InvoiceFlowScene.css';

export default function InvoiceFlowScene({ screens, dashboardAlt, fallback }) {
  const [failed, setFailed] = useState([]);
  if (failed.includes(screens.dashboard.src)) return fallback;

  const layer = (view) => {
    const screen = screens[view];
    if (!screen || failed.includes(screen.src)) return null;
    const dashboard = view === 'dashboard';
    return <span className={'invoice-layer invoice-' + view}>
      <img src={screen.src} srcSet={screen.srcSet} width={screen.width} height={screen.height}
        sizes={dashboard ? '(max-width: 900px) 75vw, (min-width: 1600px) 780px, 46vw' : '(max-width: 900px) 35vw, 24vw'}
        alt={dashboard ? dashboardAlt : ''} decoding="async" loading={dashboard ? 'eager' : 'lazy'} onError={() => setFailed(previous => [...previous, screen.src])} />
    </span>;
  };

  return <span className="invoice-studio">
    <span className="invoice-floor" aria-hidden="true" />
    {layer('customers')}
    {layer('reports')}
    {layer('builder')}
    {layer('dashboard')}
    {layer('document')}
    {layer('mobile')}
  </span>;
}
