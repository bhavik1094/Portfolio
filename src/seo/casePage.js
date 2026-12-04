import './reading.css';
import { startAnalytics } from './analytics';

const button = document.querySelector('[data-theme-toggle]');
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content = theme === 'light' ? '#f5f4f0' : '#090a0b';
  button.setAttribute('aria-pressed', String(theme === 'dark'));
}
applyTheme(document.documentElement.dataset.theme || 'dark');
button.hidden = false;
button.addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(theme);
  try { localStorage.setItem('portfolioTheme', theme); } catch { /* Session-only theme. */ }
});
try { localStorage.setItem('portfolioLanguage', document.documentElement.lang); } catch { /* Language is in the URL. */ }
startAnalytics();
