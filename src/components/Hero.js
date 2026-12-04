import React, { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion';
import useReducedMotion from '../useReducedMotion';
import { FaCheck, FaCopy, FaEnvelope, FaGithub, FaLinkedin } from 'react-icons/fa';
import { HiArrowDown, HiArrowDownTray, HiEye } from 'react-icons/hi2';
import { useTranslation } from 'react-i18next';
import CinematicBackdrop from './CinematicBackdrop';
import Magnetic from './Magnetic';
import ResumeModal from './ResumeModal';
import Portrait from './Portrait';
import '../assets/Hero.css';

const HeroScene = lazy(() => import('./HeroScene'));
const resumePath = `${import.meta.env.BASE_URL}Bhavik%20M%20Patel%20Resume.pdf`;
const emailAddress = 'bmpatel1994@gmail.com';
const socials = [
  { href: 'https://github.com/bhavik1094', label: 'GitHub', icon: FaGithub },
  { href: 'https://linkedin.com/in/bhavik1094', label: 'LinkedIn', icon: FaLinkedin },
  { href: `mailto:${emailAddress}`, label: 'Email', icon: FaEnvelope },
];
const ease = [0.22, 1, 0.36, 1];

// A rejected scene chunk must never prevent the accessible hero from rendering.
class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}

const Hero = () => {
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [canRenderScene, setCanRenderScene] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [sceneFailed, setSceneFailed] = useState(false);
  const sectionRef = useRef(null);
  const copyTimer = useRef(null);
  const { t, i18n } = useTranslation();
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30, mass: 0.5 });
  const portraitY = useTransform(smoothProgress, [0, 1], [0, -24]);
  const sceneEnabled = canRenderScene && !reducedMotion && !sceneFailed;
  const handleSceneReady = useCallback(() => setSceneReady(true), []);
  const handleSceneFailure = useCallback(() => { setSceneFailed(true); setSceneReady(false); }, []);
  const tech = t('hero.tech', { returnObjects: true });
  const capabilities = t('hero.avatarPills', { returnObjects: true });

  useEffect(() => {
    if (!sceneEnabled) setSceneReady(false);
  }, [sceneEnabled]);

  useEffect(() => {
    const query = window.matchMedia('(min-width: 810px) and (hover: hover) and (pointer: fine) and (forced-colors: none)');
    const connection = navigator.connection;
    const update = () => {
      const constrained = connection?.saveData || (navigator.deviceMemory && navigator.deviceMemory <= 4)
        || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
      setCanRenderScene(query.matches && !constrained);
    };
    update();
    query.addEventListener('change', update);
    connection?.addEventListener?.('change', update);
    return () => {
      query.removeEventListener('change', update);
      connection?.removeEventListener?.('change', update);
      clearTimeout(copyTimer.current);
    };
  }, []);

  const reveal = (delay = 0) => ({
    initial: reducedMotion ? false : { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reducedMotion ? 0 : 0.9, delay: reducedMotion ? 0 : delay, ease },
  });

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(emailAddress);
      setIsCopied(true);
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setIsCopied(false), 3000);
    } catch {
      window.location.href = `mailto:${emailAddress}`;
    }
  };

  return (
    <section className="editorial-hero cinematic-hero" id="home" ref={sectionRef} aria-labelledby="hero-title" data-scene={sceneEnabled && sceneReady ? 'ready' : 'fallback'}>
      <CinematicBackdrop reducedMotion={Boolean(reducedMotion)} />
      <div className="portfolio-container hero-composition">
        <motion.div className="hero-topline" {...reveal()}>
          <p className="hero-status"><span aria-hidden="true" />{t('hero.badge')}</p>
        </motion.div>
        <div className="hero-stage" data-language={i18n.resolvedLanguage}>
          <div className="hero-identity">
            <motion.p className="hero-profession" {...reveal(0.08)}><span>{t('hero.avatarRole')}</span><span>{t('hero.avatarStack')}</span></motion.p>
            <div className="hero-name-stage">
              <div className="hero-name-sculpture" aria-hidden="true">
                {sceneEnabled && <SceneBoundary onFailure={handleSceneFailure}><Suspense fallback={null}>
                  <HeroScene onReady={handleSceneReady} onError={handleSceneFailure} />
                </Suspense></SceneBoundary>}
              </div>
              <h1 id="hero-title" className="hero-title" aria-label="Bhavik Patel">
                <motion.span className="hero-name-word" {...reveal(0.12)}>BHAVIK</motion.span>
                <motion.span className="hero-name-word hero-name-surname" {...reveal(0.23)}>PATEL<span className="hero-name-period" aria-hidden="true">.</span></motion.span>
              </h1>
            </div>
            <motion.div className="hero-introduction" {...reveal(0.35)}>
              <h2 className="hero-designation">{t('hero.displayFirst')} <span>{t('hero.displaySecond')}</span></h2>
              <p className="hero-positioning">{t('hero.headline')}</p>
              <div className="hero-primary-actions">
                <Magnetic><a className="hero-work-link" href="#projects">{t('hero.viewProjects')}</a></Magnetic>
                <Magnetic><a className="hero-hire-link" href="#contact">{t('about.hireMe')}</a></Magnetic>
              </div>
            </motion.div>
          </div>
          <motion.figure className="hero-portrait" {...reveal(0.2)}>
            <motion.div className="hero-portrait-parallax" style={canRenderScene && !reducedMotion ? { y: portraitY } : undefined}>
              <a className="hero-portrait-window" href="#contact" aria-label={t('hero.contactMe')}>
                <Portrait alt="Bhavik Patel" width="1086" height="1448" fetchPriority="high" decoding="async" />
              </a>
            </motion.div>
            <figcaption><span>Bhavik Patel</span><span>{t('hero.avatarRole')}</span></figcaption>
          </motion.figure>
        </div>
        <motion.div className="hero-detail-row" {...reveal(0.45)}>
          <div className="hero-detail-copy">
            <p className="hero-description">{t('hero.subtext')}</p>
            <ul className="hero-capabilities" aria-label={t('hero.avatarRole')}>{capabilities.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
          <div className="hero-utilities">
            <div className="hero-resume-actions">
              <Magnetic><button type="button" className="hero-preview-button" onClick={() => setIsResumeOpen(true)}><HiEye aria-hidden="true" />{t('hero.previewResume')}</button></Magnetic>
              <a className="hero-utility-link" href={resumePath} download title={t('hero.downloadResume')}><HiArrowDownTray aria-hidden="true" /><span className="sr-only">{t('hero.downloadResume')}</span></a>
            </div>
            <div className="hero-connect-row">
              <div className="hero-social-links" aria-label={t('hero.socialLinks')}>{socials.map(({ href, label, icon: Icon }) => <a href={href} key={label} aria-label={label} title={label} target={href.startsWith('https') ? '_blank' : undefined} rel={href.startsWith('https') ? 'noopener noreferrer' : undefined}><Icon aria-hidden="true" /></a>)}</div>
              <button type="button" className="hero-copy-button" onClick={copyEmail} title={isCopied ? t('hero.copied') : t('hero.copyEmail')}>{isCopied ? <FaCheck aria-hidden="true" /> : <FaCopy aria-hidden="true" />}<span className="sr-only">{isCopied ? t('hero.copied') : t('hero.copyEmail')}</span></button>
            </div>
          </div>
        </motion.div>
        <div className="hero-baseline">
          <ul className="hero-tech-list" aria-label={t('hero.avatarStack')}>{tech.map((item) => <li key={item}>{item}</li>)}</ul>
          <a className="hero-scroll-link" href="#about">{t('hero.scrollLabel')}<HiArrowDown aria-hidden="true" /></a>
        </div>
      </div>
      <div className="hero-announcement sr-only" role="status">{isCopied ? `${t('hero.emailCopied')}: ${emailAddress}` : ''}</div>
      <AnimatePresence>{isCopied && <motion.div className="editorial-toast" aria-hidden="true" {...reveal()} exit={{ opacity: 0 }}><FaCheck />{t('hero.emailCopied')}<span>{emailAddress}</span></motion.div>}</AnimatePresence>
      <ResumeModal isOpen={isResumeOpen} onClose={() => setIsResumeOpen(false)} />
    </section>
  );
};

export default Hero;
