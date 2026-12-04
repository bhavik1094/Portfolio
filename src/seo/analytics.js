import { projectMetadata } from './projects.mjs';

// A host may supply a consent-aware callback. The portfolio never contacts a provider itself.
const enabled = import.meta.env.VITE_ANALYTICS_ENABLED === 'true';
const events = new Set(['page_view', 'view_work', 'showcase_view', 'case_study_open', 'live_demo', 'resume_download', 'contact_click', 'contact_success', 'github_click', 'linkedin_click']);

export function track(event, project) {
  if (!enabled || !events.has(event) || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  const adapter = window.portfolioAnalytics;
  if (adapter?.consent !== true || typeof adapter.send !== 'function') return;
  try {
    adapter.send({ event, language: document.documentElement.lang, ...(Object.hasOwn(projectMetadata, project) ? { project } : {}) });
  } catch { /* Provider failures must leave navigation and form submission intact. */ }
}

export function observeShowcase(section) {
  if (!enabled || !section || !window.IntersectionObserver) return;
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      track('showcase_view');
      observer.disconnect();
    }
  });
  observer.observe(section);
  return () => observer.disconnect();
}

export function startAnalytics() {
  if (!enabled) return;
  track('page_view', document.body.dataset.project);
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link) return;
    let name = link.dataset.event;
    if (!name && link.hasAttribute('download')) name = 'resume_download';
    if (!name && link.classList.contains('hero-work-link')) name = 'view_work';
    if (!name && (link.hash === '#contact' || link.protocol === 'mailto:')) name = 'contact_click';
    if (!name && link.hostname === 'github.com') name = 'github_click';
    if (!name && ['www.linkedin.com', 'linkedin.com'].includes(link.hostname)) name = 'linkedin_click';
    if (name) track(name, link.closest('[data-project]')?.dataset.project);
  }, { capture: true });
}
