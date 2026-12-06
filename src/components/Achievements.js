import React from 'react';
import { FaAward, FaTrophy } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { SectionHeading } from './Editorial';
import useAcademicEntrance from './useAcademicEntrance';
import '../assets/Achievements.css';

const icons = [FaTrophy, FaAward];

const Achievements = () => {
  const { t } = useTranslation();
  const achievements = t('achievements.items', { returnObjects: true });
  const section = useAcademicEntrance();
  return <section ref={section} className="editorial-section p2-achievements" id="achievements" aria-labelledby="achievements-title">
    <div className="portfolio-container">
      <SectionHeading kicker={t('achievements.kicker')} title={t('achievements.title')} id="achievements-title" />
      <div className="recognition-grid">{achievements.map((item, index) => {
        const Icon = icons[index] || FaAward;
        return <article className="recognition-card" data-academic-block="" key={index}>
          <div className="recognition-sheet">
            <div className="recognition-top"><Icon aria-hidden="true" /><p>{item.description}</p></div>
            <h3>{item.title}</h3>
          </div>
        </article>;
      })}</div>
    </div>
  </section>;
};

export default Achievements;
