import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import Hero from '../src/components/Hero';

export default async function renderOpening(lang, copy) {
  const i18n = createInstance();
  await i18n.init({ lng: lang, resources: { [lang]: { translation: copy } }, interpolation: { escapeValue: false } });
  return renderToStaticMarkup(React.createElement(I18nextProvider, { i18n }, React.createElement(Hero)));
}
