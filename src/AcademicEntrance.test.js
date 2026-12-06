import React from 'react';
import { act, cleanup, render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import Education from './components/Education';
import Achievements from './components/Achievements';
import i18n from './i18n';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test('academic entries run independently and neighbouring awards stagger once', async () => {
  await i18n.changeLanguage('en');
  vi.useFakeTimers();
  vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() });
  const observers = [];
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback) {
      observers.push(nodes => callback(nodes.map(target => ({ target, isIntersecting: true }))));
    }
    observe() {}
    unobserve() {}
    disconnect() {}
  });
  render(<><Education /><Achievements /></>);
  const degrees = [...document.querySelectorAll('.academic-entry')];
  const awards = [...document.querySelectorAll('.recognition-card')];
  expect(screen.getAllByRole('heading', { name: 'Sardar Patel University' })).toHaveLength(2);
  observers[0]([degrees[0]]);
  expect(degrees[0]).toHaveAttribute('data-entering');
  expect(degrees[1]).not.toHaveAttribute('data-entering');
  observers[1](awards);
  expect(awards.map(node => node.style.getPropertyValue('--arrival'))).toEqual(['0ms', '90ms']);
  act(() => vi.advanceTimersByTime(1500));
  observers[0](degrees);
  observers[1](awards);
  expect(document.querySelectorAll('[data-entering]')).toHaveLength(1);
  expect(degrees[1]).toHaveAttribute('data-entering');
});
