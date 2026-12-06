import React from 'react';
import { FaGithub, FaLinkedin, FaEnvelope } from 'react-icons/fa';
import { HiArrowUpRight } from 'react-icons/hi2';
import { useTranslation } from 'react-i18next';
import { useSectionEntrance } from './useAcademicEntrance';
import ScrollToTop from './ScrollToTop';
import '../assets/Footer.css';

const Footer = () => {
  const { t } = useTranslation();
  const footer = useSectionEntrance('[data-closing-block]');

  return <footer ref={footer} className="p2-footer">
    <div className="portfolio-container">
      <div className="p2-footer-top" data-closing-block="">
        <p className="p2-footer-rights">
          <a href="#home" title={t('footer.backToTop')}>© {new Date().getFullYear()} {t('footer.rights')}</a>
        </p>
        <div className="p2-footer-socials" role="group" aria-label={t('hero.socialLinks')}>
          <a href="https://github.com/bhavik1094" target="_blank" rel="noreferrer"><FaGithub aria-hidden="true" />GitHub<HiArrowUpRight aria-hidden="true" /></a>
          <a href="https://www.linkedin.com/in/bhavik-patel-6691a0158/" target="_blank" rel="noreferrer"><FaLinkedin aria-hidden="true" />LinkedIn<HiArrowUpRight aria-hidden="true" /></a>
          <a href="mailto:bmpatel1994@gmail.com"><FaEnvelope aria-hidden="true" />{t('contact.email')}</a>
        </div>
      </div>
    </div>
    <ScrollToTop />
  </footer>;
};

export default Footer;
