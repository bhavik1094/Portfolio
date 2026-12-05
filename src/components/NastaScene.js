import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import menuDetail400 from '../assets/project-previews/nasta-menu-detail-400.webp';
import menuDetail900 from '../assets/project-previews/nasta-menu-detail-900.webp';
import '../assets/NastaScene.css';

export default function NastaScene({ screens, expanded, fallback }) {
  const { t } = useTranslation();
  const [failed, setFailed] = useState([]);
  const omit = view => setFailed(previous => [...previous, view]);
  if (!screens.home || failed.includes('home')) return fallback;

  function display(view, sizes) {
    const image = screens[view];
    if (!image || failed.includes(view)) return null;
    return <span className={'nasta-frame nasta-' + view}>
      <img src={image.src} srcSet={image.srcSet} sizes={sizes} width={image.width} height={image.height}
        alt={image.alt} loading="lazy" decoding="async" onError={() => omit(view)} />
    </span>;
  }

  return <span className={'nasta-studio' + (expanded ? '' : ' nasta-compact')}>
    <span className="nasta-table-shadow" aria-hidden="true" />
    {display('home', '(max-width: 900px) 86vw, (min-width: 1600px) 840px, 49vw')}
    {expanded ? <span className="nasta-folio">
      {display('menu', '(min-width: 1600px) 440px, 22vw')}
      {display('party', '(min-width: 1600px) 440px, 22vw')}
    </span> : screens.menu && !failed.includes('detail') && <span className="nasta-proof">
      <img src={menuDetail400} srcSet={menuDetail400 + ' 400w, ' + menuDetail900 + ' 900w'}
        sizes="(max-width: 900px) 70vw, 460px" width="1100" height="181"
        alt={t('projects.nastaViews.detail')} loading="lazy" decoding="async" onError={() => omit('detail')} />
    </span>}
  </span>;
}
