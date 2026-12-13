import React, { useState } from 'react';
import '../assets/SmartGadgetsScene.css';

export default function SmartGadgetsScene({ screens, expanded, fallback }) {
  const [failed, setFailed] = useState([]);
  if (!screens.home || failed.includes('home')) return fallback;

  function display(view, sizes) {
    const image = screens[view];
    if (!image || failed.includes(view)) return null;
    return <span className={'gadgets-frame gadgets-' + view}>
      <img src={image.src} srcSet={image.srcSet} sizes={sizes} alt={image.alt}
        width={image.width} height={image.height} loading="lazy" decoding="async"
        onError={() => setFailed(previous => [...previous, view])} />
    </span>;
  }

  return <span className={'gadgets-studio' + (expanded ? '' : ' gadgets-compact')}>
    <span className="gadgets-floor" aria-hidden="true" />
    {display('home', '(max-width: 809px) 75vw, (min-width: 1600px) 840px, 47vw')}
    {expanded && display('featured', '(min-width: 1600px) 340px, 19vw')}
    {expanded && display('product', '(min-width: 1600px) 320px, 18vw')}
    {display('mobileHome', '(max-width: 809px) 20vw, 160px')}
  </span>;
}
