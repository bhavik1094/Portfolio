import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { SectionHeading } from './Editorial';
import { withAcademicScores } from '../academicRecords.mjs';
import SegmentedTitle from './SegmentedTitle';
import useAcademicEntrance from './useAcademicEntrance';
import '../assets/Education.css';

export default function Education() {
  const { t, i18n } = useTranslation();
  const items = withAcademicScores(t('education.items', { returnObjects: true }));
  const locale = i18n.resolvedLanguage || i18n.language;
  const segmenter = useMemo(() => typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(locale, { granularity: 'grapheme' }) : null, [locale]);
  const section = useAcademicEntrance();

  return <section ref={section} className="editorial-section p2-education" id="education" aria-labelledby="education-title">
    <div className="portfolio-container academic-layout">
      <div data-academic-block="">
        <SectionHeading kicker={t('education.kicker')} id="education-title"
          title={<SegmentedTitle prefix="academic" text={t('education.title')} segmenter={segmenter} />} />
      </div>
      <ol className="academic-list">
        {items.map(item => <li className="academic-entry" data-academic-block="" key={item.id}>
          <p className="academic-period">{item.period}</p>
          <h3 className="academic-institution"><SegmentedTitle prefix="academic" text={item.institution} segmenter={segmenter} /></h3>
          <p className="academic-degree">{item.degree}</p>
          {item.cgpa && <dl className="academic-score"><dt>{t('education.cgpa')}</dt><dd>{item.cgpa}</dd></dl>}
        </li>)}
      </ol>
    </div>
  </section>;
}
