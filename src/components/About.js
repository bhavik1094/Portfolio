import React, { useEffect, useRef } from 'react';
import { animate, motion, useInView, useMotionValue, useTransform } from 'framer-motion';
import useReducedMotion from '../useReducedMotion';
import { HiArrowUpRight } from 'react-icons/hi2';
import { useTranslation } from 'react-i18next';
import { Reveal, SectionHeading } from './Editorial';
import '../assets/About.css';
import Portrait from './Portrait';

const AboutStat = ({ text }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.7 });
  const reducedMotion = useReducedMotion();
  const match = text.match(/^(\d+)(\+?)\s*(.*)$/u);
  const target = match ? Number(match[1]) : 0;
  const count = useMotionValue(reducedMotion ? target : 0);
  const display = useTransform(count, (value) => `${Math.round(value)}${match?.[2] || ''}`);

  useEffect(() => {
    if (reducedMotion) { count.set(target); return undefined; }
    if (!inView || !target) return undefined;
    const controls = animate(count, target, { duration: 1.4, ease: [0.22, 1, 0.36, 1] });
    return () => controls.stop();
  }, [inView, reducedMotion, target, count, text]);

  return <div className={`about-stat${match ? '' : ' about-stat-text'}`} ref={ref}>
    <span className="sr-only">{text}</span>
    {match ? <div aria-hidden="true"><motion.strong>{display}</motion.strong><span>{match[3]}</span></div>
      : <strong aria-hidden="true">{text}</strong>}
  </div>;
};

const About = () => {
  const { t } = useTranslation();
  const stats = t('about.stats', { returnObjects: true });
  const paragraphs = t('about.paragraphs', { returnObjects: true });

  return <section className="editorial-section p2-about" id="about" aria-labelledby="about-title">
    <div className="portfolio-container">
      <SectionHeading kicker={t('hero.avatarRole')} title={t('about.title')} id="about-title" />
      <div className="about-editorial-grid">
        <Reveal className="about-biography" variant="slide">
          {paragraphs.map((paragraph, index) => <p className={index === 0 ? 'about-lead' : undefined} key={paragraph}>{paragraph}</p>)}
        </Reveal>
        <Reveal className="about-visual" variant="depth">
          <figure className="about-portrait">
            <span className="about-portrait-rule" aria-hidden="true" />
            <Portrait alt="Bhavik Patel" width="1086" height="1448" loading="lazy" decoding="async" />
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
