import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { readContentList } from '../readContentList';
import { useTranslation } from 'react-i18next';
import { SectionHeading } from './Editorial';
import SegmentedTitle from './SegmentedTitle';
import useReducedMotion from '../useReducedMotion';
import useNearViewport from '../useNearViewport';
import marks from '../assets/technology-marks.svg';
import '../assets/Skills.css';

const technologies = {
  React: ['react', '#149eca'], TypeScript: ['typescript', '#3178c6'],
  JavaScript: ['javascript', '#e0ae24'], Tailwind: ['tailwind', '#06b6d4'],
  HTML: ['html', '#e34f26'], CSS: ['css', '#1572b6'],
  'ASP.NET Core': ['dotnet', '#7653c6'], 'C#': ['csharp', '#9876c9'],
  'REST APIs': ['api'], 'Entity Framework': ['model'], JWT: ['jwt', '#bd6bb9'],
  'SQL Server': ['sql', '#b4504a'], MongoDB: ['mongodb', '#319a5d'], MySQL: ['mysql', '#367591'],
  Git: ['git', '#ed583b'], Docker: ['docker', '#2496ed'], 'Azure DevOps': ['azure', '#1687cf'],
  Postman: ['postman', '#ef6945'], Swagger: ['swagger', '#79a92e'],
  OpenAI: ['openai'], LangChain: ['langchain'], Ollama: ['ollama'], 'Prompt Engineering': ['prompt'],
};

function useSkillsEntrance(sectionRef) {
  const reduced = useReducedMotion();
  const visited = useRef(new WeakSet());
  useLayoutEffect(() => {
    const section = sectionRef.current;
    const blocks = [...section.querySelectorAll('.editorial-heading, .toolkit-group')];
    if (reduced || typeof IntersectionObserver !== 'function') {
      blocks.forEach(block => visited.current.add(block));
      return;
    }
    let observer;
    const timers = new Map();
    const settle = block => {
      clearTimeout(timers.get(block));
      timers.delete(block);
      block.removeAttribute('data-skills-enter');
      block.style.removeProperty('--group-delay');
    };
    try {
      observer = new IntersectionObserver(entries => {
        let order = 0;
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting || visited.current.has(target)) continue;
          visited.current.add(target);
          observer.unobserve(target);
          // Groups sharing a desktop row arrive in reading order.
          const delay = target.matches('.toolkit-group') ? order++ * 120 : 0;
          target.style.setProperty('--group-delay', delay + 'ms');
          target.setAttribute('data-skills-enter', '');
          timers.set(target, setTimeout(() => settle(target), delay + 1250));
        }
      }, { rootMargin: '0px 0px -12px 0px' });
      blocks.filter(block => !visited.current.has(block)).forEach(block => observer.observe(block));
    } catch {
      observer?.disconnect();
      timers.forEach((_, block) => settle(block));
      return;
    }
    const followFocus = event => {
      const block = event.target.closest('.toolkit-group, .editorial-heading');
      if (!block) return;
      visited.current.add(block);
      observer.unobserve(block);
      settle(block);
    };
    section.addEventListener('focusin', followFocus);
    return () => {
      observer.disconnect();
      timers.forEach((_, block) => settle(block));
      section.removeEventListener('focusin', followFocus);
    };
  }, [sectionRef, reduced]);
}

export default function Skills() {
  const { t, i18n } = useTranslation();
  const groups = readContentList(i18n, 'skills.groups');
  const [activeGroup, setActiveGroup] = useState(0);
  const [section, loadMarks] = useNearViewport();
  const locale = i18n.resolvedLanguage || i18n.language;
  const segmenter = useMemo(() => typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(locale, { granularity: 'grapheme' }) : null, [locale]);
  useSkillsEntrance(section);

  return <section ref={section} className="editorial-section p2-skills" id="skills" aria-labelledby="skills-title">
    <div className="portfolio-container">
      <SectionHeading kicker={t('skills.kicker')} id="skills-title"
        title={<SegmentedTitle prefix="toolkit" text={t('skills.title')} segmenter={segmenter} />} />
      <div className="toolkit-groups">
        {groups.map((group, index) => {
          const expanded = activeGroup === index;
          const practiceId = 'skill-practice-' + index;
          return <article className="toolkit-group" key={group.items[0]}>
            <div className="toolkit-group-heading">
              <h3><button type="button" aria-expanded={expanded} aria-controls={practiceId}
                onClick={() => setActiveGroup(expanded ? -1 : index)}>
                <span className="toolkit-category">{group.title}</span>
                <span className="toolkit-toggle" aria-hidden="true">{expanded ? '−' : '+'}</span>
              </button></h3>
            </div>
            <ul className="toolkit-items">{group.items.map((skill, itemIndex) => {
              const [symbol, ink] = technologies[skill] || ['prompt'];
              return <li key={skill} style={{ '--item-order': itemIndex, '--logo-ink': ink }}>
                <span className="toolkit-mark" aria-hidden="true">
                  <svg focusable="false"><use href={loadMarks ? marks + '#' + symbol : undefined} /></svg>
                </span>
                <span className="toolkit-label">{skill}</span>
              </li>;
            })}</ul>
            <p className="skill-practice" id={practiceId} hidden={!expanded}>{group.practice}</p>
          </article>;
        })}
      </div>
    </div>
  </section>;
}
