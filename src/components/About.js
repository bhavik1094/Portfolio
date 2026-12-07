import React from 'react';
import { HiArrowUpRight } from 'react-icons/hi2';
import { useTranslation } from 'react-i18next';
import { Reveal, SectionHeading } from './Editorial';
import '../assets/About.css';
import Portrait from './Portrait';
import useNearViewport from '../useNearViewport';

const AboutStat = ({ text }) => {
  const match = text.match(/^(\d+)(\+?)\s*(.*)$/u);
  return <div className={`about-stat${match ? '' : ' about-stat-text'}`}>
    <span className="sr-only">{text}</span>
    {match ? <div aria-hidden="true"><strong>{match[1]}{match[2]}</strong><span>{match[3]}</span></div>
      : <strong aria-hidden="true">{text}</strong>}
  </div>;
};

const About = () => {
  const { t } = useTranslation();
  const [portraitRef, loadPortrait] = useNearViewport(250);
  const stats = t('about.stats', { returnObjects: true });
  const paragraphs = t('about.paragraphs', { returnObjects: true });

  return <section className="editorial-section p2-about" id="about" aria-labelledby="about-title">
    <div className="portfolio-container">
      <SectionHeading reveal kicker={t('hero.avatarRole')} title={t('about.title')} id="about-title" />
      <div className="about-editorial-grid">
        <Reveal className="about-biography" variant="slide">
          {paragraphs.map((paragraph, index) => <p className={index === 0 ? 'about-lead' : undefined} key={paragraph}>{paragraph}</p>)}
          <a href="#services" className="editorial-text-link">{t('nav.services')}<HiArrowUpRight aria-hidden="true" /></a>
        </Reveal>
        <Reveal className="about-visual" variant="depth">
          <figure className="about-portrait" ref={portraitRef}>
            {loadPortrait && <Portrait sizes="(max-width: 809px) 90vw, 510px" alt="Bhavik Patel" width="1086" height="1448" loading="lazy" decoding="async" />}
            <figcaption><span>Bhavik Patel</span><small>{t('hero.avatarStack')}</small></figcaption>
          </figure>
          <div className="about-portrait-footer"><p className="about-availability"><span aria-hidden="true" />{t('about.badge')}</p>
            <a href="#contact" className="editorial-text-link">{t('about.hireMe')}<HiArrowUpRight aria-hidden="true" /></a></div>
        </Reveal>
      </div>
      <Reveal className="about-statistics" delay={0.12} variant="line">{stats.map((stat) => <AboutStat key={stat} text={stat} />)}</Reveal>
    </div>
  </section>;
};

export default About;
