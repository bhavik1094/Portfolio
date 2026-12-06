export const profileUrl = 'https://github.com/bhavik1094';
export const repositoryFeed = 'https://api.github.com/users/bhavik1094/repos?sort=pushed&per_page=6';
export const selectedRepositories = [
  { name: 'ai-taskflow-ui', descriptionKey: 'github.taskflowDescription', language: 'TypeScript', url: profileUrl + '/ai-taskflow-ui' },
  { name: 'Portfolio', descriptionKey: 'github.portfolioDescription', language: 'JavaScript', url: profileUrl + '/Portfolio' },
];

const cacheKey = 'portfolio.github.bhavik1094.v1';
const retryKey = cacheKey + '.retryAt';
const minute = 60000;

function read(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}

function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* The public feed also works without storage. */ }
}

const count = value => Number.isSafeInteger(value) && value >= 0 ? value : undefined;

function publicRepos(rows) {
  if (!Array.isArray(rows)) return [];
  return rows.filter(row => row && !row.fork && !row.private && typeof row.name === 'string' && row.name.trim() &&
    /^https:\/\/github\.com\/bhavik1094\/(?!\.{1,2}$)[\w.-]+$/i.test(row.html_url)).slice(0, 4).map(row => ({
    name: row.name, url: row.html_url, language: typeof row.language === 'string' ? row.language : '',
    description: typeof row.description === 'string' ? row.description : '',
    stars: count(row.stargazers_count), forks: count(row.forks_count),
  }));
}

export function readRepositorySnapshot(now = Date.now()) {
  const saved = read(cacheKey);
  if (!Number.isSafeInteger(saved?.time) || saved.time > now || now - saved.time > 7 * 24 * 60 * minute) return null;
  const repos = publicRepos(saved.rows);
  return repos.length ? { repos, time: saved.time, status: 'cached' } : null;
}

// Called only on approach. A fresh snapshot and GitHub's cooldown survive
// reloads; expired data is usable for a week if a refresh fails.
export async function loadRepositories(signal, snapshot) {
  const now = Date.now();
  if (snapshot && now - snapshot.time < 15 * minute) return snapshot;
  const cooldown = read(retryKey);
  if (cooldown?.until > now) return snapshot || {
    repos: selectedRepositories, status: cooldown.limited ? 'limited' : 'fallback',
  };
  try {
    const response = await fetch(repositoryFeed, { signal, credentials: 'omit' });
    if (!response.ok) {
      const retryAfter = response.headers?.get('retry-after');
      const remaining = response.headers?.get('x-ratelimit-remaining');
      const limited = response.status === 429 || (response.status === 403 && (
        retryAfter != null || remaining === '0' || /rate limit/i.test((await response.json()).message)
      ));
      if (limited) {
        const seconds = Number(retryAfter);
        const reset = Number(response.headers?.get('x-ratelimit-reset')) * 1000;
        const until = Math.max(Date.now() + minute, Date.now() + (seconds || 0) * 1000, reset || 0);
        write(retryKey, { until, limited: true });
        return snapshot || { repos: selectedRepositories, status: 'limited' };
      }
      throw new Error('Repository feed unavailable');
    }
    const data = await response.json();
    const repos = publicRepos(data);
    if (!repos.length) throw new Error('No public repositories');
    const time = Date.now();
    const rows = repos.map(repo => ({ name: repo.name, html_url: repo.url, language: repo.language,
      description: repo.description, stargazers_count: repo.stars, forks_count: repo.forks }));
    write(cacheKey, { time, rows });
    return { repos, time, status: 'latest' };
  } catch (error) {
    if (signal.aborted) throw error;
    write(retryKey, { until: Date.now() + minute, limited: false });
    return snapshot || { repos: selectedRepositories, status: 'fallback' };
  }
}
