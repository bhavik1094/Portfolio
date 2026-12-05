import React from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import Skills from './components/Skills';
import i18n from './i18n';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test('visible categories enter in order, then stay settled through scrolling and disclosure changes', async () => {
  await i18n.changeLanguage('en');
  vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() });
  vi.useFakeTimers();
  let intersect;
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback) { intersect = nodes => callback(nodes.map(target => ({ target, isIntersecting: true }))); }
    observe() {}
    unobserve() {}
    disconnect() {}
  });
  render(<Skills />);
  const blocks = [...document.querySelectorAll('.toolkit-group')];
  const [first, second, third] = blocks;
  expect(document.querySelectorAll('[data-skills-enter]')).toHaveLength(0);
  intersect([first, second]);
  expect(first.style.getPropertyValue('--group-delay')).toBe('0ms');
  expect(second.style.getPropertyValue('--group-delay')).toBe('120ms');
  expect(third).not.toHaveAttribute('data-skills-enter');
  fireEvent.focusIn(second.querySelector('button'));
  expect(second).not.toHaveAttribute('data-skills-enter');
  act(() => vi.advanceTimersByTime(1500));
  intersect([first, second, third]);
  expect(document.querySelectorAll('[data-skills-enter]')).toHaveLength(1);
  expect(third).toHaveAttribute('data-skills-enter');
  const button = screen.getByRole('button', { name: 'Backend' });
  fireEvent.click(button);
  expect(button).toHaveAttribute('aria-expanded', 'true');
  expect(document.getElementById(button.getAttribute('aria-controls'))).toBeVisible();
  expect(screen.getByText('React')).toBeVisible();
});
