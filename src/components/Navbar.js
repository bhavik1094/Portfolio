import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { AnimatePresence, LayoutGroup, motion, useIsPresent, useMotionValueEvent, useScroll } from 'framer-motion';
import { HiArrowUpRight, HiChevronDown, HiGlobeAlt, HiMoon, HiSun } from 'react-icons/hi2';
import { useTranslation } from 'react-i18next';
import useReducedMotion from '../useReducedMotion';
import { supportedLanguages } from '../i18n';
import LanguageSelector from './LanguageSelector';
import Portrait from './Portrait';
import '../assets/Navbar.css';

const compactQuery = '(max-width: 1120px)';
const sectionIds = ['home', 'about', 'projects', 'services', 'experience', 'skills', 'education', 'contact'];
const sectionOwner = { 'working-with': 'about', process: 'services', 'engineering-mindset': 'skills', achievements: 'education', 'github-activity': 'education' };
const resumePath = `${import.meta.env.BASE_URL}Bhavik%20M%20Patel%20Resume.pdf`;
const spring = { type: 'spring', stiffness: 335, damping: 34, mass: .8 };

function NavigationLinks({ activeSection, onNavigate, editorial, reducedMotion }) {
  const { t } = useTranslation();
  const [hovered, setHovered] = useState(null);
  const [focused, setFocused] = useState(null);
  const highlighted = hovered || focused || activeSection;

  return <div className={'site-nav-links' + (editorial ? ' nav-editorial' : '')}
    onPointerLeave={() => setHovered(null)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(null); }}>
    {sectionIds.slice(1).map((id, index) =>
      <a key={id} href={'#' + id} onClick={event => onNavigate(event, id)}
        aria-current={activeSection === id ? 'location' : undefined}
        onFocus={() => setFocused(id)} onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(id); }}
        className={'site-nav-link nav-to-' + id + (id === 'contact' ? ' site-nav-contact' : '')}
        style={{ '--order': index }}>
        {highlighted === id && id !== 'contact' && (reducedMotion
          ? <span aria-hidden="true" className="nav-link-glow" />
          : <motion.span aria-hidden="true" className="nav-link-glow"
              layoutId={editorial ? 'panel-location' : 'bar-location'} transition={spring} />)}
        {editorial && <span className="nav-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>}
        <span className="nav-line-mask"><span className="site-nav-label">{t('nav.' + id)}</span></span>
        {(editorial || id === 'contact') && <span aria-hidden="true" className="nav-link-arrow"><HiArrowUpRight /></span>}
      </a>)}
  </div>;
}

function Fold({ children, reducedMotion }) {
  const present = useIsPresent();
  if (reducedMotion) return <div id="site-navigation-panel" className="site-nav-panel">
    <div className="site-nav-panel-inner">{children}</div>
  </div>;
  return <motion.div id="site-navigation-panel" className="site-nav-panel" inert={!present}
    initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={spring}>
    <div className="site-nav-panel-inner">{children}</div>
  </motion.div>;
}

const Navbar = ({ darkMode, setDarkMode, sectionsReady = true }) => {
  const { t, i18n } = useTranslation();
  const reducedMotion = useReducedMotion();
  const [panel, setPanel] = useState('closed');
  const [smallScreen, setSmallScreen] = useState(() => window.matchMedia(compactQuery).matches);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const navRef = useRef(null);
  const toggleRef = useRef(null);
  const languageRef = useRef(null);
  const returnToLanguage = useRef(false);
  const focusFirst = useRef(false);
  const themeReveal = useRef(null);
  const pendingScroll = useRef(null);
  const { scrollY, scrollYProgress } = useScroll();
  const compact = smallScreen || scrolled;
  const isOpen = panel !== 'closed';
  const languagesOpen = panel === 'language';

  useEffect(() => () => pendingScroll.current?.abort(), []);

  useMotionValueEvent(scrollY, 'change', value => {
    setScrolled(value > 160);
    if (value < 60) setActiveSection('home');
  });

  useEffect(() => {
    const query = window.matchMedia(compactQuery);
    const update = () => setSmallScreen(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);


  useEffect(() => {
    const visible = new Set();
    let observer;
    let resizeFrame;
    const observeSections = () => {
      observer?.disconnect();
      visible.clear();
      const height = document.documentElement.clientHeight || window.innerHeight;
      const topInset = Math.min(100, Math.max(0, height - 2));
      // IntersectionObserver percentages resolve against width, including vertical
      // margins. Use height-derived pixels so wide screens retain a visible band.
      const bottomInset = Math.max(0, height - Math.max(topInset + 1, Math.round(height * 0.4)));
      const sections = Array.from(document.querySelectorAll('main section[id]')).filter(({ id }) => sectionIds.includes(id) || sectionOwner[id]).reverse();
      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => entry.isIntersecting ? visible.add(entry.target.id) : visible.delete(entry.target.id));
        const current = sections.find((section) => visible.has(section.id));
        if (current) setActiveSection(sectionOwner[current.id] || current.id);
      }, { rootMargin: `-${topInset}px 0px -${bottomInset}px 0px`, threshold: 0 });
      sections.forEach((section) => observer.observe(section));
    };
    const onResize = () => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(observeSections);
    };
    observeSections();
    window.addEventListener('resize', onResize);
    return () => { observer?.disconnect(); cancelAnimationFrame(resizeFrame); window.removeEventListener('resize', onResize); };
  }, [sectionsReady]);

  useLayoutEffect(() => {
    if (panel === 'menu' && !compact) setPanel('closed');
  }, [compact, panel]);

  useLayoutEffect(() => {
    if (returnToLanguage.current && !languagesOpen) {
      returnToLanguage.current = false;
      languageRef.current?.focus({ preventScroll: true });
    } else if (focusFirst.current && panel === 'menu') {
      focusFirst.current = false;
      navRef.current?.querySelector('.nav-editorial a')?.focus({ preventScroll: true });
    }
  }, [panel, languagesOpen]);

  useLayoutEffect(() => {
    if (!isOpen) return undefined;
    const main = document.getElementById('main-content');
    const alreadyInert = main?.hasAttribute('inert');
    main?.setAttribute('inert', '');
    return () => { if (!alreadyInert) main?.removeAttribute('inert'); };
  }, [isOpen]);

  const leaveLanguage = () => {
    returnToLanguage.current = true;
    setPanel(compact ? 'menu' : 'closed');
  };

  useEffect(() => {
    if (!isOpen) return undefined;
    const dismiss = () => {
      setPanel('closed');
      (compact ? toggleRef : languageRef).current?.focus({ preventScroll: true });
    };
    const keydown = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (languagesOpen) {
          returnToLanguage.current = true;
          setPanel(compact ? 'menu' : 'closed');
        } else dismiss();
      } else if (event.key === 'Tab') {
        const controls = [...navRef.current.querySelectorAll('a[href], button:not([disabled]):not([tabindex="-1"])')]
          .filter(el => !el.closest('[inert]') && el.getClientRects().length);
        const first = controls[0], last = controls.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    const outside = event => {
      if (navRef.current?.contains(event.target)) return;
      // A press on the scrim would otherwise move focus to the body after dismissal.
      if (event.target.closest?.('.nav-scrim')) event.preventDefault();
      dismiss();
    };
    document.addEventListener('keydown', keydown);
    document.addEventListener('pointerdown', outside);
    return () => { document.removeEventListener('keydown', keydown); document.removeEventListener('pointerdown', outside); };
  }, [isOpen, languagesOpen, compact]);

  const navigate = (event, id) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    flushSync(() => { setPanel('closed'); setActiveSection(id); });
    const section = document.getElementById(id);
    if (!section) return;
    pendingScroll.current?.abort();
    const controller = new AbortController();
    pendingScroll.current = controller;
    const cancel = () => controller.abort();
    const options = { once: true, passive: true, signal: controller.signal };
    for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
      window.addEventListener(type, cancel, options);
    }
    // Perform native fragment navigation before focusing the destination heading.
    // Letting the click default run afterward resets keyboard focus in Chromium.
    event.preventDefault();
    if (window.location.hash !== '#' + id) window.location.hash = id;
    const destination = section.querySelector('h1, h2') || section;
    destination.tabIndex = -1;
    destination.setAttribute('data-navigation-focus', '');
    destination.focus({ preventScroll: true });
    // Scroll after the browser has released the expanded capsule's page lock.
    requestAnimationFrame(() => {
      if (controller.signal.aborted) return;
      const documentTop = section.getBoundingClientRect().top + window.scrollY;
      document.addEventListener('scrollend', () => {
        // Late content above a section can move its anchor during a smooth scroll.
        const shifted = Math.abs(section.getBoundingClientRect().top + window.scrollY - documentTop) > 2;
        if (shifted && document.activeElement === destination) {
          section.scrollIntoView?.({ block: 'start', behavior: 'instant' });
        }
        cancel();
      }, options);
      section.scrollIntoView?.({ block: 'start' });
    });
  };

  const toggleTheme = event => {
    const change = () => setDarkMode(value => !value);
    if (reducedMotion || !document.startViewTransition) { change(); return; }
    themeReveal.current?.skipTransition();
    const rect = event.currentTarget.getBoundingClientRect();
    const root = document.documentElement;
    root.style.setProperty('--theme-x', rect.left + rect.width / 2 + 'px');
    root.style.setProperty('--theme-y', rect.top + rect.height / 2 + 'px');
    root.classList.add('nav-theme-reveal');
    const reveal = document.startViewTransition(() => flushSync(change));
    themeReveal.current = reveal;
    reveal.ready.catch(() => { /* A later press may skip this reveal. */ });
    reveal.finished.finally(() => {
      if (themeReveal.current !== reveal) return;
      themeReveal.current = null;
      root.classList.remove('nav-theme-reveal');
      root.style.removeProperty('--theme-x');
      root.style.removeProperty('--theme-y');
    });
  };

  const controls = <div className="site-nav-controls">
    <button type="button" role="combobox" className="site-language__control" ref={languageRef}
      aria-label={t('language.ariaLabel')} aria-expanded={languagesOpen} aria-haspopup="listbox"
      aria-controls={languagesOpen ? 'nav-languages' : undefined}
      onKeyDown={e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setPanel('language'); } }}
      onClick={() => languagesOpen ? leaveLanguage() : setPanel('language')}>
      <HiGlobeAlt aria-hidden="true" /><span lang={i18n.resolvedLanguage}>{compact
        ? supportedLanguages.find(l => l.value === i18n.resolvedLanguage)?.nativeLabel
        : i18n.resolvedLanguage?.toUpperCase()}</span><HiChevronDown aria-hidden="true" />
    </button>
    <button type="button" className="site-theme-toggle" onClick={toggleTheme}
      aria-label={t('nav.toggleTheme')} aria-pressed={darkMode} title={t('nav.toggleTheme')}>
      <span key={String(darkMode)}>{darkMode ? <HiSun aria-hidden="true" /> : <HiMoon aria-hidden="true" />}</span>
    </button>
    <a href={resumePath} download className="site-resume-link" aria-label={t('hero.downloadResume')}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
        <path className="nav-download-shaft" d="M12 3v11m-4-4 4 4 4-4"/><path d="M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>
      </svg><span>{t('nav.resume')}</span>
    </a>
  </div>;
  const linkProps = { activeSection, onNavigate: navigate, reducedMotion };
  const pointerLight = event => {
    if (event.pointerType !== 'mouse' || reducedMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const offset = (event.clientX - rect.left) / rect.width - .5;
    event.currentTarget.style.setProperty('--nav-drift', (offset * 18).toFixed(1) + 'px');
  };
  const PanelPresence = reducedMotion ? React.Fragment : AnimatePresence;
  return <LayoutGroup id="portfolio-navigation">
    <motion.div className="site-scroll-progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
    {reducedMotion ? (isOpen && <div className="nav-scrim" aria-hidden="true" />)
      : <AnimatePresence>{isOpen && <motion.div className="nav-scrim" aria-hidden="true"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, pointerEvents: 'none' }}
      transition={{ duration: .24 }} />}</AnimatePresence>}
    <header className={'site-header' + (compact ? ' is-compact' : '') + (isOpen ? ' is-open' : '')} ref={navRef}>
      <nav className="site-nav" aria-label={t('nav.mainLabel')} onPointerMove={pointerLight}
        onPointerLeave={event => event.currentTarget.style.removeProperty('--nav-drift')}>
        <div className="site-nav-top">
          <div className="nav-brand-block">
            <a className="site-brand" href="#home" onClick={event => navigate(event, 'home')} aria-label="Bhavik Patel">
              <Portrait alt="" width="36" height="36" />{!compact && <span className="nav-identity"><strong>Bhavik Patel</strong></span>}
            </a>
            {compact && <a className="nav-identity nav-identity-link" href="#contact" aria-label={t('nav.contact') + ' · ' + t('nav.availability')} onClick={event => navigate(event, 'contact')}>
              <strong>Bhavik Patel</strong><span className="site-nav-availability"><i aria-hidden="true"/>{t('nav.availability')}</span>
            </a>}
          </div>
          {compact ? <button ref={toggleRef} type="button" className="site-menu-toggle" aria-expanded={isOpen}
            aria-controls="site-navigation-panel" aria-label={t('nav.toggleNavigation')}
            onClick={event => { focusFirst.current = !isOpen && event.detail === 0; setPanel(isOpen ? 'closed' : 'menu'); }}>
            <span className="nav-strokes" aria-hidden="true"><i/><i/></span>
          </button> : <><NavigationLinks {...linkProps} />{controls}</>}
        </div>
        <PanelPresence {...(reducedMotion ? {} : { initial: false })}>
          {isOpen && <Fold reducedMotion={reducedMotion} key="fold">
            <div key={panel} className={'nav-view nav-view-' + panel}>
              {languagesOpen ? <LanguageSelector reducedMotion={reducedMotion} onBack={leaveLanguage}
                onSelect={value => { i18n.changeLanguage(value); leaveLanguage(); }} />
                : <NavigationLinks editorial {...linkProps} />}
            </div>
            {compact && controls}
          </Fold>}
        </PanelPresence>
      </nav>
    </header>
  </LayoutGroup>;
};
export default Navbar;
