import React, { startTransition, useEffect, useLayoutEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import useReducedMotion from './useReducedMotion';
import { useTranslation } from 'react-i18next';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import CurrentlyWorkingWith from './components/CurrentlyWorkingWith';
import Projects from './components/Projects';
import ClientWork from './components/ClientWork';
import Experience from './components/Experience';
import Skills from './components/Skills';
import EngineeringMindset from './components/EngineeringMindset';
import Education from './components/Education';
import Achievements from './components/Achievements';
import GitHubActivity from './components/GitHubActivity';
import Contact from './components/Contact';
import Footer from './components/Footer';
import './assets/premium.css';
import './assets/foundation.css';
import './assets/ClientExperience.css';

const getInitialTheme = () => {
  try {
    return localStorage.getItem('portfolioTheme') !== 'light';
  } catch {
    return true;
  }
};

function App() {
  const [darkMode, setDarkMode] = useState(getInitialTheme);
  const [sectionsReady, setSectionsReady] = useState(false);
  const { t } = useTranslation();
  const reducedMotion = useReducedMotion();

  // Commit the opening first. React can yield while it constructs the longer editorial page.
  useEffect(() => { startTransition(() => setSectionsReady(true)); }, []);
  useLayoutEffect(() => {
    if (sectionsReady && window.location.hash.length > 1) {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    }
  }, [sectionsReady]);

  useEffect(() => {
    document.body.classList.toggle('dark', darkMode);
    document.documentElement.dataset.theme = darkMode ? 'dark' : 'light';
    document.documentElement.style.colorScheme = darkMode ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', darkMode ? '#090a0b' : '#f5f4f0');
    try {
      localStorage.setItem('portfolioTheme', darkMode ? 'dark' : 'light');
    } catch { /* Theme switching still works when storage is unavailable. */ }
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.dataset.reducedMotion = reducedMotion ? 'true' : 'false';
  }, [reducedMotion]);

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'never'}>
      <a className="skip-link" href="#main-content">{t('nav.skipContent')}</a>
      <Navbar darkMode={darkMode} setDarkMode={setDarkMode} sectionsReady={sectionsReady} />
      <main id="main-content" tabIndex={-1}>
          <Hero />
          {sectionsReady && <><About />
          <CurrentlyWorkingWith />
          <Projects />
          <ClientWork />
          <Experience />
          <Skills />
          <EngineeringMindset />
          <Education />
          <Achievements />
          <GitHubActivity />
          <Contact />
          <Footer /></>}
      </main>
    </MotionConfig>
  );
}

export default App;
