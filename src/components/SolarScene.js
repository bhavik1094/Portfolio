import React, { useState } from 'react';
import handset from '../assets/project-previews/solar-handset.webp';
import '../assets/SolarScene.css';

export default function SolarScene({ screens, expanded, fallback }) {
  const [failed, setFailed] = useState([]);
  if (!screens.home || failed.includes('home')) return fallback;

  function display(view, sizes) {
    const image = screens[view];
    if (!image || failed.includes(view)) return null;
    const phone = view === 'mobile';
    return <span className={'solar-device solar-' + view}>
      <img src={phone ? handset : image.src} srcSet={phone ? undefined : image.srcSet}
        sizes={sizes} width={phone ? 273 : image.width} height={phone ? 593 : image.height}
        alt={image.alt} loading="lazy" decoding="async" onError={() => setFailed(previous => [...previous, view])} />
    </span>;
  }

  return <span className={'solar-studio' + (expanded ? '' : ' solar-compact')}>
    <span className="solar-daylight" aria-hidden="true" />
    <span className="solar-plinth" aria-hidden="true" />
    {display('home', '(max-width: 900px) 69vw, (min-width: 1600px) 770px, 45vw')}
    {expanded && <>
      {display('about', '(min-width: 1600px) 365px, 21vw')}
      {display('systems', '(min-width: 1600px) 365px, 21vw')}
    </>}
    {display('mobile')}
  </span>;
}
