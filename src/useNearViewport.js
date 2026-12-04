import { useEffect, useRef, useState } from 'react';

// Start once on approach. Keep already loaded content available on reverse scroll.
export default function useNearViewport(margin = 650) {
  const ref = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const bounds = element.getBoundingClientRect();
    if (!window.IntersectionObserver || (bounds.top <= innerHeight + margin && bounds.bottom >= -margin)) {
      setNear(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setNear(true); observer.disconnect(); }
    }, { rootMargin: margin + 'px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, [margin]);
  return [ref, near];
}
