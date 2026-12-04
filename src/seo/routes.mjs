export const languages = { en: 'English', hi: 'हिन्दी', gu: 'ગુજરાતી', de: 'Deutsch', fr: 'Français', es: 'Español', ja: '日本語' };
export const locales = { en: 'en_US', hi: 'hi_IN', gu: 'gu_IN', de: 'de_DE', fr: 'fr_FR', es: 'es_ES', ja: 'ja_JP' };
export const identity = {
  name: 'Bhavik Patel', role: 'Senior Software Engineer', email: 'bmpatel1994@gmail.com',
  github: 'https://github.com/bhavik1094', linkedin: 'https://www.linkedin.com/in/bhavik-patel-6691a0158/',
};

export function route(language = 'en', project) {
  return (language === 'en' ? '' : language + '/') + (project ? 'projects/' + project + '/' : '');
}

export function homeTitle(copy) {
  return identity.name + ' | ' + copy.seo.role + ' · React & ASP.NET Core';
}

export function homeGraph(origin, language, copy) {
  const url = origin + route(language);
  const person = origin + '#person';
  const site = origin + '#website';
  return {
    '@context': 'https://schema.org', '@graph': [
      { '@type': 'WebSite', '@id': site, url: origin, name: 'Bhavik Patel', publisher: { '@id': person } },
      { '@type': 'Person', '@id': person, name: identity.name, alternateName: 'Bhavik M. Patel', jobTitle: identity.role,
        url: origin, image: origin + 'media/bhavik-patel.webp', sameAs: [identity.github, identity.linkedin],
        knowsAbout: ['React', 'TypeScript', 'ASP.NET Core', 'REST APIs', 'SQL Server', 'MongoDB'] },
      { '@type': 'ProfilePage', '@id': url + '#profile', url, name: homeTitle(copy), description: copy.seo.description,
        inLanguage: language, mainEntity: { '@id': person }, isPartOf: { '@id': site } },
    ],
  };
}
