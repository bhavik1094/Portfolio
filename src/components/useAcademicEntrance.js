import { useLayoutEffect, useRef } from 'react';
import useReducedMotion from '../useReducedMotion';

// The documents are readable by default. Add motion only after an actual
// intersection, then return the headings to their original, unsplit lettering.
export default function useAcademicEntrance() {
  return useSectionEntrance('[data-academic-block]');
}

export function useSectionEntrance(selector) {
  const section = useRef(null);
  const seen = useRef(new WeakSet());
  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    const nodes = section.current.querySelectorAll(selector);
    if (reduced || typeof IntersectionObserver !== 'function') {
      nodes.forEach(node => seen.current.add(node));
      return;
    }
    const timers = new Map();
    const finish = node => {
      node.removeAttribute('data-entering');
      node.style.removeProperty('--arrival');
      clearTimeout(timers.get(node));
      timers.delete(node);
    };
    let observer;
    try {
      observer = new IntersectionObserver(entries => {
        let order = 0;
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting || seen.current.has(target)) continue;
          seen.current.add(target);
          observer.unobserve(target);
          const delay = order++ * 90;
          target.style.setProperty('--arrival', delay + 'ms');
          target.setAttribute('data-entering', '');
          timers.set(target, setTimeout(() => finish(target), delay + 1250));
        }
      }, { rootMargin: '0px 0px -24px 0px' });
      nodes.forEach(node => { if (!seen.current.has(node)) observer.observe(node); });
    } catch {
      observer?.disconnect();
      timers.forEach((_, node) => finish(node));
      return;
    }
    return () => {
      observer.disconnect();
      timers.forEach((_, node) => finish(node));
    };
  }, [reduced, selector]);
  return section;
}
