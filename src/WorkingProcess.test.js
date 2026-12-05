import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { vi } from 'vitest';
import i18n from './i18n';
import WorkingProcess from './components/WorkingProcess';

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

test('native scroll selects a single stage in both directions and a marker targets its own interval', async () => {
  await i18n.changeLanguage('en');
  vi.spyOn(window, 'matchMedia').mockImplementation(query => ({
    matches: query.includes('min-width'), addEventListener: vi.fn(), removeEventListener: vi.fn(),
  }));
  vi.stubGlobal('CSS', { supports: () => true });
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback) { this.callback = callback; }
    observe() { this.callback([{ isIntersecting: true }]); }
    disconnect() {}
  });
  const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  render(<WorkingProcess />);
  const section = screen.getByRole('region', { name: i18n.t('process.title') });
  const markers = within(section).getAllByRole('button');
  expect(markers).toHaveLength(5);
  let top = 0;
  vi.spyOn(section, 'getBoundingClientRect').mockImplementation(() => ({ top, height: window.innerHeight + 1000 }));
  for (const [offset, index] of [[-320, 1], [-950, 4], [-500, 2], [0, 0]]) {
    top = offset;
    fireEvent.scroll(window);
    await waitFor(() => expect(markers[index]).toHaveAttribute('aria-current', 'step'));
    expect(section.querySelectorAll('li[data-current]')).toHaveLength(1);
    expect(document.getElementById(markers[index].getAttribute('aria-controls'))).toHaveTextContent(
      i18n.t('process.steps', { returnObjects: true })[index].body,
    );
  }
  fireEvent.click(markers[3]);
  expect(scroll).toHaveBeenCalledWith({ top: 700, behavior: 'smooth' });
});
