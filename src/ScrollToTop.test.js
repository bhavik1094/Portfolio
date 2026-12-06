import React, { Profiler } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import i18n from './i18n';
import ScrollToTop from './components/ScrollToTop';

let root, pageHeight, frame, resize, disconnect;
beforeEach(() => {
  root = document.documentElement;
  pageHeight = 3000;
  root.scrollTop = 0;
  vi.spyOn(root, 'scrollHeight', 'get').mockImplementation(() => pageHeight);
  vi.spyOn(root, 'clientHeight', 'get').mockReturnValue(1000);
  vi.stubGlobal('requestAnimationFrame', vi.fn(callback => { frame = callback; return 1; }));
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  disconnect = vi.fn();
  vi.stubGlobal('ResizeObserver', class {
    constructor(callback) { resize = callback; }
    observe() {}
    disconnect() { disconnect(); }
  });
});
afterEach(() => { cleanup(); root.scrollTop = 0; vi.restoreAllMocks(); vi.unstubAllGlobals(); });

test('the ring tracks real scroll range in both directions and after content resizes without rendering each frame', () => {
  const renders = vi.fn();
  const { container, unmount } = render(<Profiler id="dial" onRender={renders}><ScrollToTop /></Profiler>);
  const arc = container.querySelector('circle[pathLength]');
  const offset = () => Number(arc.getAttribute('stroke-dashoffset'));
  const move = top => { root.scrollTop = top; fireEvent.scroll(window); act(() => frame()); };
  expect(offset()).toBe(100);
  expect(container.querySelector('button')).toHaveAttribute('inert');
  move(1000);
  expect(screen.getByRole('button', { name: i18n.t('footer.backToTop') })).toHaveAttribute('tabindex', '0');
  expect(offset()).toBe(50);
  const renderCount = renders.mock.calls.length;
  move(2000);
  expect(offset()).toBe(0);
  move(1500);
  expect(offset()).toBe(25);
  pageHeight = 4000;
  resize();
  act(() => frame());
  expect(offset()).toBe(50);
  expect(renders).toHaveBeenCalledTimes(renderCount);
  pageHeight = 900;
  resize();
  act(() => frame());
  expect(offset()).toBe(100);
  expect(container.querySelector('button')).toHaveAttribute('inert');
  fireEvent.scroll(window);
  unmount();
  expect(disconnect).toHaveBeenCalled();
  expect(cancelAnimationFrame).toHaveBeenCalledWith(1);
});

test('ordinary scrolling preserves focus and keyboard activation returns focus to the start', () => {
  render(<main id="main-content" tabIndex={-1}><a href="#home">Home</a><ScrollToTop /></main>);
  const link = screen.getByRole('link');
  link.focus();
  root.scrollTop = 900;
  fireEvent.scroll(window);
  fireEvent.scroll(window);
  expect(requestAnimationFrame).toHaveBeenCalledTimes(1);
  act(() => frame());
  expect(link).toHaveFocus();
  fireEvent.click(screen.getByRole('button'), { detail: 0 });
  expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'instant' });
  expect(screen.getByRole('main')).toHaveFocus();
});
