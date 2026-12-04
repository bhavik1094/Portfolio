import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import i18n, { languageReady } from './i18n';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { syncHomeLanguage } from './seo/homeLanguage';
import { startAnalytics } from './seo/analytics';

const root = ReactDOM.createRoot(document.getElementById('root'));
languageReady.then(() => {
  syncHomeLanguage(i18n);
  startAnalytics();
  root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
  );
});

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
