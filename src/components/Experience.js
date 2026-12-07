import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { readContentList } from '../readContentList';
import { useTranslation } from 'react-i18next';
import { FaReact, FaServer, FaDatabase, FaDocker, FaCloud, FaCode, FaMicrochip, FaBrain } from 'react-icons/fa';
import { HiSparkles } from 'react-icons/hi';
import useReducedMotion from '../useReducedMotion';
import SegmentedTitle from './SegmentedTitle';
import '../assets/Experience.css';

const techIcons = {
  'ASP.NET Core': FaServer, 'ASP.NET': FaServer, React: FaReact, MongoDB: FaDatabase,
  Docker: FaDocker, 'Azure DevOps': FaCloud, 'SQL Server': FaDatabase, SQL: FaDatabase,
  OpenAI: FaMicrochip, LangChain: FaBrain, 'C#': FaCode, 'Web Forms': FaCode,
};

function useCareerEntrance(sectionRef) {
  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    const section = sectionRef.current;
    const blocks = [...section.querySelectorAll('[data-career-block]')];
    if (reduced || typeof IntersectionObserver !== 'function') {
      blocks.forEach(block => { block.dataset.entrance = 'settled'; });
      return;
    }

    let observer;
    const timers = new Map();
    const settle = block => {
      clearTimeout(timers.get(block));
      timers.delete(block);
      block.dataset.entrance = 'settled';
      observer?.unobserve(block);
    };
    const revealDestination = target => {
      if (!section.contains(target)) return;
      const block = target.closest('[data-career-block]');
      settle(blocks[0]);
      settle(block && block !== blocks[0] ? block : blocks[1]);
    };
    const followHash = () => revealDestination(document.getElementById(window.location.hash.slice(1)));
    const followFocus = event => revealDestination(event.target);

    try {
      observer = new IntersectionObserver(entries => {
        for (const { target, isIntersecting, boundingClientRect } of entries) {
          if (target.dataset.entrance === 'settled' || target.dataset.entrance === 'playing') continue;
          if (boundingClientRect.bottom <= 0) {
            settle(target);
          } else if (isIntersecting) {
            target.dataset.entrance = 'playing';
            observer.unobserve(target);
            // Release the split layer after the last stagger, even in a background tab.
            timers.set(target, setTimeout(() => settle(target), target === blocks[0] ? 1200 : 2200));
          } else {
            // Arm offscreen content only after the observer has actually delivered.
            target.dataset.entrance = 'waiting';
          }
        }
      }, { rootMargin: '0px 0px -56px 0px' });
      for (const block of blocks) {
        if (block.dataset.entrance === 'settled') continue;
        observer.observe(block);
      }
    } catch {
      observer?.disconnect();
      blocks.forEach(block => { block.dataset.entrance = 'settled'; });
      return;
    }
    followHash();
    revealDestination(document.activeElement);
    section.addEventListener('focusin', followFocus);
    window.addEventListener('hashchange', followHash);
    return () => {
      observer.disconnect();
      timers.forEach(clearTimeout);
      for (const block of blocks) {
        if (block.dataset.entrance === 'playing') block.dataset.entrance = 'settled';
        if (block.dataset.entrance === 'waiting') delete block.dataset.entrance;
      }
      section.removeEventListener('focusin', followFocus);
      window.removeEventListener('hashchange', followHash);
    };
  }, [sectionRef, reduced]);
}

function Experience() {
  const { t, i18n } = useTranslation();
  const roles = readContentList(i18n, 'experience.roles');
  const locale = i18n.resolvedLanguage || i18n.language;
  const segmenter = useMemo(() => typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(locale, { granularity: 'grapheme' }) : null, [locale]);
  const section = useRef(null);
  useCareerEntrance(section);

  return <section ref={section} className="editorial-section p2-experience" id="experience" aria-labelledby="experience-title">
    <div className="portfolio-container">
      <div className="editorial-heading" data-career-block="">
        <div className="editorial-heading-title">
          <p className="editorial-eyebrow">{t('experience.kicker')}</p>
          <h2 id="experience-title"><SegmentedTitle prefix="career" text={t('experience.title')} segmenter={segmenter} /></h2>
        </div>
      </div>
      <ol className="career-list">
        {roles.map(role => <li className="career-entry" key={role.company} data-career-block=""
          id={'experience-' + role.company.toLowerCase().replace(/[^a-z0-9]+/g, '-')}>
          <span className="career-track" aria-hidden="true" />
          <div className="career-identity">
            <p className="career-period">{role.period}</p>
            <h3><SegmentedTitle prefix="career" text={role.company} segmenter={segmenter} /></h3>
            <p className="career-role"><span>{role.role}</span></p>
            {(role.type || role.location) && <p className="career-meta">{[role.type, role.location].filter(Boolean).join(' · ')}</p>}
            <ul className="career-technologies">
              {role.tech.map((tech, index) => {
                const Icon = techIcons[tech] || HiSparkles;
                return <li key={tech} style={{ '--order': index }}><Icon aria-hidden="true" />{tech}</li>;
              })}
            </ul>
          </div>
          <ul className="career-impact">{role.points.map((point, index) =>
            <li key={point} style={{ '--order': index }}><span>{point}</span></li>)}</ul>
        </li>)}
      </ol>
    </div>
  </section>;
}

export default Experience;
