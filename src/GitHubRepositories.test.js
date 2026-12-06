import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { loadRepositories, readRepositorySnapshot, repositoryFeed } from './components/githubRepositories';

const row = { name: 'example', html_url: 'https://github.com/bhavik1094/example',
  language: 'JavaScript', stargazers_count: 0, forks_count: 3 };
const respond = rows => ({ ok: true, json: async () => rows });
const load = () => loadRepositories(new AbortController().signal, readRepositorySnapshot());

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  vi.stubGlobal('fetch', vi.fn());
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); localStorage.clear(); });

test('a fresh public snapshot avoids another request and distinguishes zero from missing counts', async () => {
  fetch.mockResolvedValue(respond([row, { ...row, fork: true }, { ...row, private: true },
    { ...row, html_url: 'https://example.com/unrelated' },
    { ...row, name: 'partial', html_url: 'https://github.com/bhavik1094/partial', stargazers_count: null, forks_count: -2 }]));
  const live = await load();
  expect(fetch).toHaveBeenCalledWith(repositoryFeed, { credentials: 'omit', signal: expect.any(AbortSignal) });
  expect(live.status).toBe('latest');
  expect(live.repos.map(r => [r.name, r.stars, r.forks])).toEqual([['example', 0, 3], ['partial', undefined, undefined]]);
  expect(await load()).toEqual({ ...live, status: 'cached' });
  expect(fetch).toHaveBeenCalledTimes(1);
});

test('a stale result survives a rate limit, honours the reset, then refreshes successfully', async () => {
  fetch.mockResolvedValueOnce(respond([row]));
  const live = await load();
  vi.advanceTimersByTime(16 * 60000);
  const reset = Date.now() + 5 * 60000;
  fetch.mockResolvedValueOnce({ ok: false, status: 403,
    headers: new Headers({ 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': String(Math.ceil(reset / 1000)) }) });
  expect(await load()).toEqual({ ...live, status: 'cached' });
  vi.advanceTimersByTime(2 * 60000);
  expect((await load()).status).toBe('cached');
  expect(fetch).toHaveBeenCalledTimes(2);
  vi.advanceTimersByTime(4 * 60000);
  fetch.mockResolvedValueOnce(respond([{ ...row, forks_count: 4 }]));
  expect((await load()).repos[0].forks).toBe(4);
  vi.advanceTimersByTime(8 * 24 * 60 * 60000);
  expect(readRepositorySnapshot()).toBeNull();
});

test('Retry-After also protects a cold visit without inventing counts', async () => {
  fetch.mockResolvedValueOnce({ ok: false, status: 429, headers: new Headers({ 'retry-after': '120' }) });
  expect((await load()).status).toBe('limited');
  vi.advanceTimersByTime(90000);
  const fallback = await load();
  expect(fallback.status).toBe('limited');
  expect(fallback.repos.every(r => r.stars == null && r.forks == null)).toBe(true);
  expect(fetch).toHaveBeenCalledTimes(1);
});
