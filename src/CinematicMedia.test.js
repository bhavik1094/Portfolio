import React from 'react';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { vi } from 'vitest';
import CinematicBackdrop from './components/CinematicBackdrop';
import HeroScene from './components/HeroScene';

vi.mock('three', async (importOriginal) => ({
  ...await importOriginal(),
  WebGLRenderer: vi.fn(function unavailableRenderer() { throw new Error('WebGL unavailable'); }),
}));

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

test('an unavailable WebGL context returns control to the semantic hero without a broken canvas', () => {
  const onError = vi.fn();
  const onReady = vi.fn();
  const { container, unmount } = render(<HeroScene onReady={onReady} onError={onError} />);
  expect(onError).toHaveBeenCalledTimes(1);
  expect(onReady).not.toHaveBeenCalled();
  expect(container.querySelector('canvas')).toBeNull();
  expect(() => unmount()).not.toThrow();
});

test('procedural background pauses outside the viewport, in hidden tabs, and for reduced motion', () => {
  const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
  const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  const observers = [];
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback) { this.callback = callback; observers.push(this); }
    observe() {}
    disconnect() {}
  });
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
  const { container, rerender } = render(<CinematicBackdrop reducedMotion={false} />);
  const backdrop = container.querySelector('.cinematic-backdrop');
  act(() => observers.at(-1).callback([{ isIntersecting: true }]));
  expect(backdrop).toHaveAttribute('data-active', 'true');
  expect(play).toHaveBeenCalled();
  act(() => observers.at(-1).callback([{ isIntersecting: false }]));
  expect(backdrop).toHaveAttribute('data-active', 'false');
  expect(pause).toHaveBeenCalled();
  act(() => observers.at(-1).callback([{ isIntersecting: true }]));
  hidden.mockReturnValue(true);
  fireEvent(document, new Event('visibilitychange'));
  expect(backdrop).toHaveAttribute('data-active', 'false');
  hidden.mockReturnValue(false);
  rerender(<CinematicBackdrop reducedMotion />);
  act(() => observers.at(-1).callback([{ isIntersecting: true }]));
  expect(backdrop).toHaveAttribute('data-active', 'false');
  expect(container.querySelector('video')).toBeNull();
});
