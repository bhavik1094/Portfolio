import { homeGraph, homeTitle, languages, locales, route } from './routes.mjs';

const base = import.meta.env.BASE_URL;
export function pathLanguage() {
  const slug = location.pathname.slice(base.length).replace(/\/$/, '');
  return Object.hasOwn(languages, slug) ? slug : undefined;
}

export function syncHomeLanguage(i18n) {
  const english = document.querySelector('link[hreflang="x-default"]');
  if (!english) return;
  const update = () => {
    const code = i18n.resolvedLanguage || 'en';
    const dictionary = i18n.getResourceBundle(code, 'common');
    const path = base + route(code);
    if (location.pathname !== path) history.replaceState(history.state, '', path + location.search + location.hash);
    const url = english.href + route(code);
    document.title = homeTitle(dictionary);
    const tags = { 'description': dictionary.seo.description, 'og:title': document.title, 'twitter:title': document.title,
      'og:description': dictionary.seo.description, 'twitter:description': dictionary.seo.description, 'og:url': url, 'og:locale': locales[code] };
    for (const [key, value] of Object.entries(tags)) document.querySelector(`meta[name="${key}"], meta[property="${key}"]`).content = value;
    document.querySelector('link[rel="canonical"]').href = url;
    document.querySelector('script[type="application/ld+json"]').textContent = JSON.stringify(homeGraph(english.href, code, dictionary));
  };
  update();
  i18n.on('languageChanged', update);
}
