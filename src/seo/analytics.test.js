import { afterEach, expect, test, vi } from 'vitest';

afterEach(() => {
  delete window.portfolioAnalytics;
  delete navigator.globalPrivacyControl;
  vi.unstubAllEnvs();
  vi.resetModules();
});

test('the default build sends no analytics, even with an adapter', async () => {
  vi.stubEnv('VITE_ANALYTICS_ENABLED', '');
  const send = vi.fn();
  window.portfolioAnalytics = { consent: true, send };
  const { track } = await import('./analytics');
  track('page_view');
  expect(send).not.toHaveBeenCalled();
});

test('analytics requires consent, honours privacy signals and whitelists payload fields', async () => {
  vi.stubEnv('VITE_ANALYTICS_ENABLED', 'true');
  const send = vi.fn();
  window.portfolioAnalytics = { consent: false, send };
  const { track } = await import('./analytics');
  track('page_view');
  window.portfolioAnalytics.consent = true;
  track('visitor@example.com');
  track('contact_success', 'visitor@example.com');
  track('live_demo', 'invoiceflow-ui');
  Object.defineProperty(navigator, 'globalPrivacyControl', { configurable: true, value: true });
  track('page_view');
  expect(send.mock.calls.map(([payload]) => payload)).toEqual([
    { event: 'contact_success', language: document.documentElement.lang },
    { event: 'live_demo', project: 'invoiceflow-ui', language: document.documentElement.lang },
  ]);
});
