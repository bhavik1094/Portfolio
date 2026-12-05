import React from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import Experience from './components/Experience';
import i18n from './i18n';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  window.history.replaceState(null, '', window.location.pathname);
});

function allowMotion() {
  vi.spyOn(window, 'matchMedia').mockReturnValue({
    matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn(),
  });
}

test('each employer plays once on entry, finishes without scrolling, and can be revealed immediately by focus or a fragment', async () => {
  await i18n.changeLanguage('en');
  allowMotion();
  vi.useFakeTimers();
  let intersect;
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback) {
      this.callback = callback;
      intersect = target => callback([{ target, isIntersecting: true, boundingClientRect: { bottom: 500 } }]);
    }
    observe(target) { this.callback([{ target, isIntersecting: false, boundingClientRect: { bottom: 1500 } }]); }
    unobserve() {}
    disconnect() {}
  });
  render(<Experience />);
  const [first, second, third] = [...document.querySelectorAll('.career-entry')];
  intersect(first);
  expect(first.dataset.entrance).toBe('playing');
  expect(second.dataset.entrance).toBe('waiting');
  act(() => vi.advanceTimersByTime(2500));
  intersect(first);
  expect(first.dataset.entrance).toBe('settled');
  window.history.replaceState(null, '', '#' + third.id);
  fireEvent(window, new Event('hashchange'));
  expect(third.dataset.entrance).toBe('settled');
  fireEvent.focusIn(second.querySelector('h3'));
  expect(second.dataset.entrance).toBe('settled');
});

test.each(['hi', 'gu', 'ja'])('keeps the complete accessible heading and shapes %s title units safely', async locale => {
  await i18n.changeLanguage(locale);
  render(<Experience />);
  const title = i18n.t('experience.title');
  const heading = screen.getByRole('heading', { name: title });
  expect(heading.textContent).toBe(title);
  const glyphs = [...heading.querySelectorAll('[data-glyph]')].map(el => el.dataset.glyph);
  expect(glyphs).toEqual(locale === 'ja' ? ['経', '験'] : [title]);
  expect(heading.closest('[data-career-block]').dataset.entrance).toBe('settled');
});

test('keeps the career timeline readable when viewport observation fails to initialize', async () => {
  await i18n.changeLanguage('en');
  allowMotion();
  vi.stubGlobal('IntersectionObserver', class {
    observe() { throw new Error('Observation unavailable'); }
    disconnect() {}
  });
  render(<Experience />);
  expect(document.querySelectorAll('#experience [data-entrance="settled"]')).toHaveLength(4);
  expect(screen.getByRole('heading', { name: 'Valcz India Pvt Ltd' })).toBeVisible();
});
