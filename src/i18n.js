import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en/common.json';
import { pathLanguage } from './seo/homeLanguage';
const dictionaries = import.meta.glob(['./locales/*/common.json', '!./locales/en/common.json'], { import: 'default' });

export const supportedLanguages = [
  { value: 'en', label: 'English', nativeLabel: 'English', flag: '🇺🇸', dir: 'ltr' },
  { value: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', flag: '🇮🇳', dir: 'ltr' },
  { value: 'gu', label: 'Gujarati', nativeLabel: 'ગુજરાતી', flag: '🇮🇳', dir: 'ltr' },
  { value: 'de', label: 'German', nativeLabel: 'Deutsch', flag: '🇩🇪', dir: 'ltr' },
  { value: 'fr', label: 'French', nativeLabel: 'Français', flag: '🇫🇷', dir: 'ltr' },
  { value: 'es', label: 'Spanish', nativeLabel: 'Español', flag: '🇪🇸', dir: 'ltr' },
  { value: 'ja', label: 'Japanese', nativeLabel: '日本語', flag: '🇯🇵', dir: 'ltr' },
];

const supportedCodes = supportedLanguages.map((language) => language.value);

const getInitialLanguage = () => {
  const explicit = pathLanguage();
  if (explicit) return explicit;
  let savedLanguage;
  try {
    savedLanguage = localStorage.getItem('portfolioLanguage');
  } catch { /* Browser language remains available when storage is blocked. */ }

  if (savedLanguage && supportedCodes.includes(savedLanguage)) {
    return savedLanguage;
  }

  const browserLanguage = navigator.language?.split('-')[0];
  return supportedCodes.includes(browserLanguage) ? browserLanguage : 'en';
};

const applyDocumentLanguage = (languageCode) => {
  const language = supportedLanguages.find((item) => item.value === languageCode) || supportedLanguages[0];
  document.documentElement.lang = language.value;
  document.documentElement.dir = language.dir;
};

export const languageReady = i18n
  .use({
    type: 'backend',
    read(code, namespace, done) {
      const load = dictionaries[`./locales/${code}/common.json`];
      if (!load) return done(new Error('Missing dictionary: ' + code), false);
      load().then(data => done(null, data), error => done(error, false));
    },
  })
  .use(initReactI18next)
  .init({
    resources: { en: { common: en } },
    partialBundledLanguages: true,
    initImmediate: false,
    load: 'languageOnly',
    lng: getInitialLanguage(),
    fallbackLng: 'en',
    supportedLngs: supportedCodes,
    ns: ['common'],
    defaultNS: 'common',
    interpolation: {
      escapeValue: false,
    },
    returnObjects: true,
  });

applyDocumentLanguage(i18n.language);

i18n.on('languageChanged', (languageCode) => {
  const resolved = i18n.resolvedLanguage || languageCode;
  applyDocumentLanguage(resolved);
  try {
    localStorage.setItem('portfolioLanguage', resolved);
  } catch { /* Language switching still works without persistence. */ }
});

export default i18n;
