import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import useReducedMotion from '../useReducedMotion';
import '../assets/ScrollToTop.css';

const pointerMotion = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

function tiltFace(event) {
  if (event.pointerType !== 'mouse' || !window.matchMedia(pointerMotion).matches) return;
  const button = event.currentTarget;
  const { left, top, width, height } = button.getBoundingClientRect();
  const tilt = (distance, size) => Math.max(-1, Math.min(1, distance * 2 / size - 1)) * 5;
  button.style.setProperty('--tilt-x', -tilt(event.clientY - top, height) + 'deg');
  button.style.setProperty('--tilt-y', tilt(event.clientX - left, width) + 'deg');
}

function resetTilt(event) {
  event.currentTarget.style.removeProperty('--tilt-x');
  event.currentTarget.style.removeProperty('--tilt-y');
}

export default function ScrollToTop() {
  const ring = useRef(null);
  const trip = useRef(null);
  const [visible, setVisible] = useState(false);
  const reduced = useReducedMotion();
  const { t } = useTranslation();

  useEffect(() => {
    const root = document.scrollingElement || document.documentElement;
    const arc = ring.current;
    let frame = null;
    let shown = false;
    const update = () => {
      frame = null;
      const travel = Math.max(0, root.scrollHeight - root.clientHeight);
      const offset = Math.min(travel, Math.max(0, root.scrollTop));
      const remaining = travel > 0 ? (travel - offset) / travel : 1;
      arc.setAttribute('stroke-dashoffset', (100 * remaining).toFixed(3));
      const returning = trip.current && !trip.current.signal.aborted;
      const next = offset > (returning ? 0 : Math.min(400, travel / 2));
      if (next !== shown) {
        shown = next;
        setVisible(next);
      }
      if (offset === 0) trip.current?.abort();
    };
    const schedule = () => {
      if (frame === null) frame = requestAnimationFrame(update);
    };
    update();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null;
    observer?.observe(document.body);
    observer?.observe(root);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('pageshow', schedule);
    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('pageshow', schedule);
      if (frame !== null) cancelAnimationFrame(frame);
      trip.current?.abort();
    };
  }, []);

  const goToTop = event => {
    trip.current?.abort();
    if (event.detail === 0) document.getElementById('main-content')?.focus({ preventScroll: true });
    if (!reduced) {
      event.currentTarget.querySelector('.scroll-top-arrow').animate?.(
        [{ translate: '0 0' }, { translate: '0 -3px', offset: .4 }, { translate: '0 0' }],
        { duration: 240, easing: 'ease-out' },
      );
      const controller = new AbortController();
      trip.current = controller;
      const options = { passive: true, once: true, signal: controller.signal };
      const interrupt = () => {
        controller.abort();
        window.scrollTo({ top: window.scrollY, behavior: 'instant' });
      };
      for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
        window.addEventListener(type, interrupt, options);
      }
      document.addEventListener('scrollend', () => controller.abort(), options);
    }
    window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' });
  };

  return <button type="button" className="p2-footer-scroll" data-visible={visible || undefined}
    inert={!visible} tabIndex={visible ? 0 : -1} aria-label={t('footer.backToTop')} title={t('footer.backToTop')}
    onClick={goToTop} onPointerMove={tiltFace} onPointerLeave={resetTilt} onBlur={resetTilt}>
    <span className="scroll-top-face" aria-hidden="true">
      <svg className="scroll-top-ring" viewBox="0 0 56 56" fill="none" focusable="false">
        <circle className="scroll-top-track" cx="28" cy="28" r="24" />
        <circle className="scroll-top-arc" ref={ring} cx="28" cy="28" r="24"
          pathLength="100" strokeDasharray="100" strokeDashoffset="100" transform="rotate(-90 28 28)" />
      </svg>
      <svg className="scroll-top-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" focusable="false">
        <path d="M12 19V5m-6 6 6-6 6 6" />
      </svg>
    </span>
  </button>;
}
