import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { HiArrowDown } from 'react-icons/hi2';
import { SectionHeading } from './Editorial';
import WorkingProcess from './WorkingProcess';

const tools = [
  ['React', 'TypeScript', 'ASP.NET Core', 'SQL Server'],
  ['React', 'Zustand', 'React Hook Form', 'Zod'],
  ['ASP.NET Core', 'JWT', 'Swagger', 'MongoDB'],
  ['React', 'Next.js', 'Tailwind CSS'],
];

export default function ClientWork() {
  const { t } = useTranslation();
  const [active, setActive] = useState(0);
  return <>
    <section className="editorial-section client-services" id="services" aria-labelledby="services-title">
      <div className="portfolio-container client-spread">
        <div className="client-intro">
          <SectionHeading reveal id="services-title" kicker={t('nav.services')} title={t('services.title')} />
          <p>{t('services.intro')}</p>
          <a className="editorial-text-link" href="#process">{t('process.kicker')}<HiArrowDown aria-hidden="true" /></a>
        </div>
        <div className="service-index">{t('services.items', { returnObjects: true }).map((item, i) => {
          const open = active === i;
          return <article key={i} className={open ? 'service-open' : ''}>
            <h3><button type="button" id={`service-heading-${i}`} aria-expanded={open} aria-controls={`service-panel-${i}`}
              onClick={() => setActive(current => current === i ? -1 : i)}>
              {item.title}<span className="service-toggle-mark" aria-hidden="true" />
            </button></h3>
            <div id={`service-panel-${i}`} className="service-panel" role="region"
              aria-labelledby={`service-heading-${i}`} aria-hidden={!open} inert={!open}>
              <div className="service-panel-clip">
                <div className="service-details">
                  <div className="service-description"><p>{item.body}</p></div>
                  <ul>{tools[i].map((tech, index) =>
                    <li key={tech} style={{ '--tag-index': index }}>{tech}</li>)}</ul>
                </div>
              </div>
            </div>
          </article>;
        })}</div>
      </div>
    </section>
    <WorkingProcess />
  </>;
}
