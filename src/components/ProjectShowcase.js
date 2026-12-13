import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { HiArrowLeft, HiArrowRight, HiArrowDown, HiArrowUpRight } from 'react-icons/hi2';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const easeBetween = (start, end, value) => {
  const t = clamp((value - start) / (end - start), 0, 1);
  return t * t * (3 - 2 * t);
};

// Framing and reflected light follow document position in either direction.
const shotSettings = {
  silver: { device: 'notebook', yaw: -6, pitch: 2, light: [156, 148, 198] },
  copper: { device: 'display', yaw: -7, pitch: 1, light: [183, 135, 95] },
  sage:   { device: 'display', yaw: -3, pitch: 1, light: [152, 144, 172] },
  violet: { device: 'display', yaw: -2, pitch: 1, light: [110, 112, 177] },
  solar:  { device: 'display', yaw: -4, pitch: 1, light: [209, 164, 103] },
  sand:   { device: 'display', yaw: 3, pitch: -1, light: [206, 143, 81] },
  titanium: { device: 'display', yaw: -5, pitch: 2, light: [104, 166, 148] },
};

/** A native sticky rail: scroll keeps its normal direction and is never intercepted. */
const ProjectShowcase = ({ projects, activeId, onActiveIdChange, onOpen, t, filters, renderArtwork, renderCopy, endRef }) => {
  const railRef = useRef(null);
  const stageRef = useRef(null);
  const planeRefs = useRef([]);
  const progressBarRef = useRef(null);
  const activeIdRef = useRef(activeId);
  const changeRef = useRef(onActiveIdChange);
  const indexRef = useRef(Math.max(0, projects.findIndex((project) => project.id === activeId)));
  const insideRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(indexRef.current);
  const signature = projects.map(({ id }) => id).join('|');
  const project = projects[Math.min(activeIndex, projects.length - 1)];
  activeIdRef.current = activeId;
  changeRef.current = onActiveIdChange;

  useLayoutEffect(() => {
    const rail = railRef.current;
    const index = Math.max(0, projects.findIndex((item) => item.id === activeIdRef.current));
    indexRef.current = index;
    setActiveIndex(index);
    if (rail && insideRef.current) {
      const top = window.scrollY + rail.getBoundingClientRect().top;
      const travel = Math.max(0, rail.offsetHeight - window.innerHeight);
      window.scrollTo({ top: top + (projects.length > 1 ? index / (projects.length - 1) * travel : 0), behavior: 'instant' });
    }
    // A changed identity set means a filter was applied; language changes keep it intact.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return undefined;
    let frame = 0;
    let visible = true;
    const renderProgress = () => {
      frame = 0;
      if (document.hidden || !visible) return;
      const rect = rail.getBoundingClientRect();
      const travel = Math.max(1, rect.height - window.innerHeight);
      const progress = clamp(-rect.top / travel, 0, 1);
      const position = progress * Math.max(0, projects.length - 1);
      const index = Math.round(position);
      insideRef.current = rect.top <= 0 && rect.bottom >= window.innerHeight;
      if (index !== indexRef.current) {
        indexRef.current = index;
        setActiveIndex(index);
        changeRef.current(projects[index].id);
      }
      progressBarRef.current?.style.setProperty('transform', `scaleX(${(position + 1) / projects.length})`);
      const cut = position - index;
      const first = Math.floor(position);
      const from = shotSettings[projects[first].tone].light;
      const to = shotSettings[projects[Math.ceil(position)].tone].light;
      const mix = easeBetween(.1, .9, position - first);
      stageRef.current.style.setProperty('--scene-light', from.map((v, i) => Math.round(v + (to[i] - v) * mix)).join(','));
      const handoff = easeBetween(.18, .50, Math.abs(cut));
      stageRef.current.style.setProperty('--copy-travel', `${-Math.sign(cut) * handoff * 12}px`);
      stageRef.current.style.setProperty('--copy-alpha', String(1 - handoff * .19));
      planeRefs.current.forEach((plane, planeIndex) => {
        if (!plane) return;
        const distance = planeIndex - position;
        const depth = Math.abs(distance);
        if (depth >= .86) {
          if (plane.style.visibility !== 'hidden') plane.style.visibility = 'hidden';
          return;
        }
        plane.style.visibility = 'visible';
        const { yaw, pitch } = shotSettings[projects[planeIndex].tone];
        const incoming = distance > 0;
        const travel = easeBetween(.055, .86, depth);
        const arc = Math.sin(Math.PI * travel);
        const x = travel * (incoming ? 65 : -21);
        const z = travel * (incoming ? -265 : -720);
        plane.style.opacity = String(1 - easeBetween(incoming ? .40 : .16, incoming ? .85 : .70, depth));
        plane.style.zIndex = incoming ? '2' : '1';
        plane.style.transform = `translate3d(${x}%, ${travel * (incoming ? 4 : -3) - arc * 2}%, ${z}px) rotateY(${yaw + travel * (incoming ? -23 : 25)}deg) rotateX(${pitch + arc * 3}deg)`;
        plane.style.setProperty('--glint', `${43 + distance * 72}%`);
        plane.style.setProperty('--floor-scale', String(1 - travel * .30));
        const device = projects[planeIndex].sceneDevice;
        if (device && planeIndex === projects.length - 1) {
          // The final pullback starts only once the sticky stage is leaving the viewport.
          const release = easeBetween(0, .85, 1 - rect.bottom / window.innerHeight);
          plane.style.setProperty(`--${device}-release`, String(release));
        }
        if (device) {
          const entry = clamp(rect.top / window.innerHeight, 0, 1);
          plane.style.setProperty(`--${device}-travel`, String(Math.max(travel, entry)));
        }
      });
    };
    const schedule = () => { if (!frame && !document.hidden && visible) frame = window.requestAnimationFrame(renderProgress); };
    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
    }, { rootMargin: '200px' });
    observer?.observe(rail);
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
    resize?.observe(rail);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    document.addEventListener('visibilitychange', schedule);
    renderProgress();
    return () => {
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
      resize?.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      document.removeEventListener('visibilitychange', schedule);
    };
  }, [signature, projects]);

  const navigate = (nextIndex) => {
    const rail = railRef.current;
    if (!rail) return;
    const index = clamp(nextIndex, 0, projects.length - 1);
    const top = window.scrollY + rail.getBoundingClientRect().top;
    const travel = Math.max(0, rail.offsetHeight - window.innerHeight);
    window.scrollTo({ top: top + (projects.length > 1 ? index / (projects.length - 1) * travel : 0), behavior: 'smooth' });
  };

  const handleKeyDown = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey
      || (event.target !== event.currentTarget && event.target.closest('a, button, input, textarea, select, [contenteditable]'))) return;
    const destinations = { ArrowRight: activeIndex + 1, ArrowDown: activeIndex + 1, ArrowLeft: activeIndex - 1, ArrowUp: activeIndex - 1, Home: 0, End: projects.length - 1 };
    if (Object.hasOwn(destinations, event.key)) {
      // At either end, arrow keys resume their normal document scrolling.
      if (destinations[event.key] < 0 || destinations[event.key] >= projects.length) return;
      event.preventDefault();
      navigate(destinations[event.key]);
    }
  };

  const skip = (event) => {
    if (!endRef.current) return;
    event.preventDefault();
    endRef.current.scrollIntoView({ behavior: 'instant', block: 'start' });
    endRef.current.focus({ preventScroll: true });
  };

  const tilt = (event) => {
    if (event.pointerType !== 'mouse' || !stageRef.current) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    stageRef.current.style.setProperty('--pointer-x', `${(event.clientX - rect.left) / rect.width * 2 - 1}`);
    stageRef.current.style.setProperty('--pointer-y', `${(event.clientY - rect.top) / rect.height * 2 - 1}`);
  };
  const resetTilt = () => {
    stageRef.current?.style.setProperty('--pointer-x', '0');
    stageRef.current?.style.setProperty('--pointer-y', '0');
  };

  return <div ref={railRef} className="work-scroll-rail" style={{ height: `${100 + Math.max(0, projects.length - 1) * 92}svh` }}>
    <div ref={stageRef} className={`work-stage work-scene-${project.tone}`} role="region" aria-label={t('projects.showcaseLabel')} aria-describedby="work-showcase-help" tabIndex={0} onKeyDown={handleKeyDown}>
      <p className="sr-only" id="work-showcase-help">{t('projects.showcaseHelp')}</p>
      <div className="work-stage-header">
        {filters}
        <a className="work-skip" href="#projects-end" onClick={skip}>{t('projects.skipShowcase')}<HiArrowDown aria-hidden="true" /></a>
      </div>
      <article className="work-scene">
          <div className="work-scene-copy">
            <span className="work-scene-index" aria-hidden="true">{String(activeIndex + 1).padStart(2, '0')}<span> / {String(projects.length).padStart(2, '0')}</span></span>
            {renderCopy(project, true)}
          </div>
        <button className="work-scene-visual" type="button" onClick={() => onOpen(project.id)} aria-label={`${t('projects.viewDetails')}: ${project.title}`} onPointerMove={tilt} onPointerLeave={resetTilt}>
          <div className="work-stage-halo" aria-hidden="true" />
          <div className="work-scene-perspective" aria-hidden="true">
            {projects.map((item, index) => <div className={`work-device-plane device-${item.sceneDevice || shotSettings[item.tone].device}`} ref={(element) => { planeRefs.current[index] = element; }} key={item.id}>
              <div className="work-plane-tilt">
                {item.sceneDevice ? renderArtwork(item, index === 0) : <>
                <div className="work-device-shell"><div className="work-device-screen">{renderArtwork(item, index === 0)}</div></div>
                <div className="work-device-support"><span /></div>
                <div className="work-device-shadow" />
                </>}
              </div>
            </div>)}
          </div>
          <span className="work-scene-open">{t('projects.viewDetails')}<HiArrowUpRight aria-hidden="true" /></span>
        </button>
      </article>
      <div className="work-stage-footer">
        <span className="work-scroll-hint"><span />{t('projects.scrollHint')}</span>
        <div className="work-stage-progress"><span ref={progressBarRef} style={{ transform: `scaleX(${1 / projects.length})` }} /><span className="sr-only" role="status">{t('projects.projectPosition', { current: activeIndex + 1, total: projects.length })}</span></div>
        <div className="work-stage-controls"><button type="button" onClick={() => navigate(activeIndex - 1)} disabled={activeIndex === 0} aria-label={t('projects.previousProject')}><HiArrowLeft aria-hidden="true" /></button><button type="button" onClick={() => navigate(activeIndex + 1)} disabled={activeIndex === projects.length - 1} aria-label={t('projects.nextProject')}><HiArrowRight aria-hidden="true" /></button></div>
      </div>
    </div>
  </div>;
};

export default ProjectShowcase;
