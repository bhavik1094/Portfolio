import { useSyncExternalStore } from 'react';

const preference = '(prefers-reduced-motion: reduce)';
const current = () => window.matchMedia(preference).matches;
const subscribe = (notify) => {
  const media = window.matchMedia(preference);
  media.addEventListener('change', notify);
  return () => media.removeEventListener('change', notify);
};

// A preference change also tears down media and pinned scenes on the open page.
export default function useReducedMotion() {
  return useSyncExternalStore(subscribe, current, () => true);
}
