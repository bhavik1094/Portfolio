import React, { useLayoutEffect, useRef, useState } from 'react';
import { readContentList } from '../readContentList';
import { useTranslation } from 'react-i18next';
import { HiArrowDown, HiArrowUpRight } from 'react-icons/hi2';
import useReducedMotion from '../useReducedMotion';
import { SectionHeading } from './Editorial';
import '../assets/WorkingProcess.css';

const desktop = '(min-width: 901px) and (min-height: 650px) and (hover: hover) and (pointer: fine)';
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const number = index => String(index + 1).padStart(2, '0');
const readingLine = .55;

// Five drafting studies: a point of focus, a system map, a flow, a test and a handover.
const studies = [
  <><path d="M49 57 134 22l74 32-85 38z M49 57v9l74 34 85-37v-9" /><path className="study-accent" d="m70 55 24-10m-24 10 21 10m96-10-21-9m21 9-23 10m-55 9 15 7 19-8" /><ellipse className="study-accent" cx="129" cy="57" rx="14" ry="6" /><path className="study-guide" d="M129 28v58M87 57h84" /></>,
  <><path d="m128 29 23 10-23 10-23-10z M75 79l22 10-22 10-22-10z M182 79l22 10-22 10-22-10z" /><path className="study-accent" d="M128 49v9L75 80m53-22 54 22m-54-22v40" /><path d="m128 98 18 8-18 8-18-8z" /></>,
  <><path d="m46 78 77 32 86-38-76-32z M46 78v6l77 33 86-38v-7" /><path className="study-fill" d="m46 58 77 33 86-38-76-32z" /><path className="study-accent" d="m67 58 21 9 26-12-21-9z m51-3 42-18m-35 23 41-18" /><path className="study-guide" d="M46 61v14m77 17v15m86-51v13" /></>,
  <><path d="M61 39h131v62H61z M61 51h131" /><path className="study-guide" d="M76 66h45m-45 11h31m-31 11h41" /><path className="study-fill" d="m155 54 23 8v17c0 12-13 21-23 26-10-5-23-14-23-26V62z" /><path className="study-accent" d="m144 78 8 8 16-18" /></>,
  <><path className="study-fill" d="m66 53 62-27 62 27-62 28z" /><path d="M66 53v32l62 28 62-28V53m-62 28v32" /><path className="study-accent" d="m91 42 62 28v15l12-5V65l-62-28" /><path className="study-guide" d="m76 79 22 10m-22-4 14 6" /></>,
];

function Study({ index }) {
  return <svg className="process-study" aria-hidden="true" focusable="false" viewBox="0 0 256 144" fill="none">
    <g className="study-guide"><path d="M27 20h9m-4.5-4.5v9M218 120h9m-4.5-4.5v9" /></g>
    <g strokeLinejoin="round" strokeLinecap="round">{studies[index]}</g>
  </svg>;
}

export default function WorkingProcess() {
  const { t, i18n } = useTranslation();
  const steps = readContentList(i18n, 'process.steps');
  const count = steps.length;
  const reduced = useReducedMotion();
  const section = useRef(null);
  const stage = useRef(null);
  const list = useRef(null);
  const line = useRef(null);
  const [layout, setLayout] = useState('static');
  const [active, setActive] = useState(0);
  const [furthest, setFurthest] = useState(0);

  useLayoutEffect(() => {
    if (reduced || !window.IntersectionObserver || !window.ResizeObserver) {
      setLayout('static');
      return;
    }
    const query = window.matchMedia(desktop);
    const update = () => setLayout(query.matches && window.CSS?.supports('position', 'sticky') ? 'pinned' : 'vertical');
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, [reduced]);

  useLayoutEffect(() => {
    if (layout === 'static') return;
    const pinned = layout === 'pinned';
    const rail = section.current;
    const chapters = list.current;
    const fill = line.current;
    let offsets = [];
    let frame = 0;
    let last = -1;

    function paint() {
      frame = 0;
      let index, progress;
      if (pinned) {
        const bounds = rail.getBoundingClientRect();
        const travel = Math.max(1, bounds.height - window.innerHeight);
        const position = clamp(-bounds.top / travel, 0, 1) * count;
        index = Math.min(count - 1, Math.floor(position));
        progress = clamp((position - .5) / (count - 1), 0, 1);
      } else {
        const position = window.innerHeight * readingLine - chapters.getBoundingClientRect().top;
        const next = offsets.findIndex(offset => offset > position);
        index = next === -1 ? count - 1 : Math.max(0, next - 1);
        progress = clamp((position - offsets[0]) / Math.max(1, offsets[count - 1] - offsets[0]), 0, 1);
      }
      fill.style.transform = pinned ? `scaleX(${progress})` : `scaleY(${progress})`;
      if (index !== last) {
        last = index;
        setActive(index);
        if (!pinned) setFurthest(previous => Math.max(previous, index));
      }
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
    function measure() {
      if (pinned) {
        const top = Math.min(0, window.innerHeight - stage.current.offsetHeight);
        rail.style.setProperty('--process-sticky-top', top + 'px');
      } else {
        offsets = Array.from(chapters.children, item => item.offsetTop + item.querySelector('button').offsetHeight / 2);
        fill.parentElement.style.top = offsets[0] + 'px';
        fill.parentElement.style.height = (offsets[count - 1] - offsets[0]) + 'px';
      }
      schedule();
    }
    const resize = new ResizeObserver(measure);
    resize.observe(stage.current);
    resize.observe(chapters);
    const observer = new IntersectionObserver(([entry]) => {
      window.removeEventListener('scroll', schedule);
      if (entry.isIntersecting) window.addEventListener('scroll', schedule, { passive: true });
      schedule();
    }, { rootMargin: '150px' });
    observer.observe(rail);
    window.addEventListener('resize', measure);
    measure();
    return () => {
      observer.disconnect();
      resize.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', measure);
      cancelAnimationFrame(frame);
    };
  }, [layout, count, i18n.resolvedLanguage]);

  function goTo(index) {
    const rail = section.current.getBoundingClientRect();
    const item = list.current.children[index];
    const destination = layout === 'pinned'
      ? rail.top + (index + .5) / count * (rail.height - window.innerHeight)
      : item.getBoundingClientRect().top + item.querySelector('button').offsetHeight / 2 - window.innerHeight * readingLine + 1;
    window.scrollTo({ top: window.scrollY + destination, behavior: 'smooth' });
  }

  function indicator(step, index) {
    return <button type="button" className="process-stop" aria-label={number(index) + ' · ' + step.title}
      aria-controls={'process-copy-' + index} aria-current={index === active ? 'step' : undefined}
      data-complete={index < active || undefined} onClick={() => goTo(index)}>
      <span className="process-marker">{number(index)}</span>
      {layout === 'pinned' && <span className="process-stop-title">{step.title}</span>}
    </button>;
  }

  return <section id="process" ref={section} className="editorial-section client-process" data-layout={layout} aria-labelledby="process-title">
    <div className="process-stage" ref={stage}>
      <div className="portfolio-container process-layout">
        <header className="process-heading">
          <SectionHeading id="process-title" kicker={t('process.kicker')} title={t('process.title')} />
          <a className="editorial-text-link" href="#contact">{t('about.hireMe')}<HiArrowUpRight aria-hidden="true" /></a>
        </header>
        <div className="process-chapters">
          {layout === 'vertical' && <div className="process-track" aria-hidden="true"><span ref={line} /></div>}
          <ol className="process-list" ref={list} style={layout === 'pinned' ? { '--study-shift': (active * 8) + 'px' } : undefined}>
            {steps.map((step, i) => <li key={i} data-current={i === active || undefined} data-read={i <= furthest || undefined}>
              {layout === 'vertical' ? indicator(step, i) : <span className="process-number" aria-hidden="true">{number(i)}</span>}
              <div className="process-copy" id={'process-copy-' + i}>
                <h3><span>{step.title}</span></h3><p>{step.body}</p>
              </div>
              {layout === 'pinned' && <Study index={i} />}
            </li>)}
          </ol>
        </div>
        {layout === 'pinned' && <>
          <div className="process-stops" role="group" aria-label={t('process.kicker')}>
            <div className="process-track" aria-hidden="true"><span ref={line} /></div>
            {steps.map((step, i) => <React.Fragment key={i}>{indicator(step, i)}</React.Fragment>)}
          </div>
          <a className="process-skip editorial-text-link" href="#experience">{t('nav.experience')}<HiArrowDown aria-hidden="true" /></a>
        </>}
      </div>
    </div>
  </section>;
}
