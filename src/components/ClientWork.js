import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { HiArrowDown, HiArrowUpRight, HiMinus, HiPlus } from 'react-icons/hi2';
import { SectionHeading } from './Editorial';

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
            <h3><button type="button" aria-expanded={open} aria-controls={`service-panel-${i}`} onClick={() => setActive(open ? -1 : i)}>
              {item.title}{open ? <HiMinus aria-hidden="true" /> : <HiPlus aria-hidden="true" />}
            </button></h3>
            <div id={`service-panel-${i}`} hidden={!open}>
              <p>{item.body}</p><ul>{tools[i].map(tech => <li key={tech}>{tech}</li>)}</ul>
            </div>
          </article>;
        })}</div>
      </div>
    </section>
    <section className="editorial-section client-process" id="process" aria-labelledby="process-title">
      <div className="portfolio-container client-spread">
        <div className="client-intro">
          <SectionHeading id="process-title" kicker={t('process.kicker')} title={t('process.title')} />
          <a className="editorial-text-link" href="#contact">{t('about.hireMe')}<HiArrowUpRight aria-hidden="true" /></a>
        </div>
        <ol className="process-list">{t('process.steps', { returnObjects: true }).map((step, i) =>
          <li key={i}><span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <div><h3>{step.title}</h3><p>{step.body}</p></div>
          </li>)}</ol>
      </div>
    </section>
  </>;
}
