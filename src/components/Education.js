import React from 'react';
import { useTranslation } from 'react-i18next';
import { FaGraduationCap } from 'react-icons/fa';
import { Reveal, SectionHeading } from './Editorial';
import '../assets/Education.css';

const Education = () => {
  const { t } = useTranslation();
  const items = t('education.items', { returnObjects: true });
  return <section className="editorial-section p2-education" id="education" aria-labelledby="education-title">
    <div className="portfolio-container">
      <SectionHeading kicker={t('education.kicker')} title={t('education.title')} id="education-title" />
      <div className="academic-list">
        {items.map((item, index) => <Reveal as="article" className="academic-entry" key={item.degree} delay={index * 0.06}>
          <div className="academic-meta">
            <FaGraduationCap aria-hidden="true" />
            <p className="academic-period">{item.period}</p>
            {item.cgpa && <dl className="academic-score"><div><dt>{t('education.cgpa')}</dt><dd>{item.cgpa}</dd></div></dl>}
          </div>
          <div className="academic-content">
            <h3>{item.degree}</h3>
            <p className="academic-institution">{item.institution}</p>
          </div>
        </Reveal>)}
      </div>
    </div>
  </section>;
};

export default Education;
