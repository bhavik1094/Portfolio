import { track } from '../seo/analytics';
import React, { useEffect, useRef, useState } from 'react';
import { FaGithub, FaCopy, FaCheck } from 'react-icons/fa';
import { HiArrowUpRight } from 'react-icons/hi2';
import { AnimatePresence, motion } from 'framer-motion';
import useReducedMotion from '../useReducedMotion';
import { useTranslation } from 'react-i18next';
import { Reveal, SectionHeading } from './Editorial';
import '../assets/Contact.css';

const emailAddress = 'bmpatel1994@gmail.com';
const emptyForm = { name: '', email: '', message: '' };

export const contactEmailUrl = ({ name, email, message }) => `mailto:${emailAddress}?subject=${encodeURIComponent(`Portfolio Contact from ${name}`)}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`)}`;

const Contact = () => {
  const [form, setForm] = useState(emptyForm);
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [invalidField, setInvalidField] = useState('');
  const pending = useRef(false);
  const mounted = useRef(true);
  const request = useRef(null);
  const copyTimer = useRef(null);
  const { t } = useTranslation();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      request.current?.abort();
      clearTimeout(copyTimer.current);
    };
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setInvalidField('');
    setFeedback('');
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(emailAddress);
      if (!mounted.current) return;
      setIsCopied(true);
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setIsCopied(false), 3000);
    } catch {
      if (mounted.current) window.location.href = `mailto:${emailAddress}`;
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (pending.current) return;
    const missing = Object.keys(form).find(key => !form[key].trim());
    if (missing) {
      setInvalidField(missing);
      event.currentTarget.elements.namedItem(missing)?.focus();
      return;
    }

    pending.current = true;
    setIsSubmitting(true);
    setInvalidField('');
    setFeedback('');
    const controller = new AbortController();
    request.current = controller;
    const timeout = setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch('https://formsubmit.co/ajax/bmpatel1994@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          message: form.message,
          _subject: `Portfolio Contact from ${form.name}`,
        }),
      });
      const receipt = response.ok ? await response.json() : null;
      if (!mounted.current) return;
      const accepted = receipt?.success === true || receipt?.success === 'true';
      if (accepted && !/activat|confirm your email/i.test(receipt.message || '')) {
        track('contact_success');
        setFeedback('sent');
        setForm(emptyForm);
      } else setFeedback('fallback');
    } catch {
      if (mounted.current) setFeedback('fallback');
    } finally {
      pending.current = false;
      clearTimeout(timeout);
      if (mounted.current) {
        setIsSubmitting(false);
      }
    }
  };

  return <section className="editorial-section p2-contact" id="contact" aria-labelledby="contact-title">
    <div className="portfolio-container">
      <SectionHeading reveal kicker={t('contact.kicker')} title={t('contact.title')} id="contact-title" tabIndex={-1} />
      <div className="p2-contact-layout">
        <Reveal className="p2-contact-direct">
          <p>{t('contact.description')}</p>
          <div className="p2-contact-email-row">
            <a href={`mailto:${emailAddress}`} className="p2-contact-email">{emailAddress}</a>
            <button type="button" className="p2-contact-copy" onClick={handleCopyEmail}
              aria-label={isCopied ? t('hero.copied') : t('hero.copyEmail')}
              title={isCopied ? t('hero.copied') : t('hero.copyEmail')}>
              {isCopied ? <FaCheck aria-hidden="true" /> : <FaCopy aria-hidden="true" />}
            </button>
          </div>
          <div className="p2-contact-socials">
            <a href="https://www.linkedin.com/in/bhavik-patel-6691a0158/" target="_blank" rel="noreferrer" className="p2-contact-intro-link">
              {t('contact.introLink')}<HiArrowUpRight aria-hidden="true" />
            </a>
            <a href="https://github.com/bhavik1094" target="_blank" rel="noreferrer"><FaGithub aria-hidden="true" />{t('contact.github')}<HiArrowUpRight aria-hidden="true" /></a>
          </div>
        </Reveal>

        <Reveal delay={0.08} className="p2-contact-form-wrap">
          <form className="p2-contact-form" onSubmit={handleSubmit} aria-busy={isSubmitting} aria-label={t('contact.send')}>
            <div className="p2-contact-field">
              <label htmlFor="contact-name">{t('contact.namePlaceholder')}</label>
              <input id="contact-name" type="text" name="name" autoComplete="name" value={form.name} onChange={handleChange} readOnly={isSubmitting} aria-invalid={invalidField === 'name' || undefined} aria-describedby={invalidField === 'name' ? 'contact-error' : undefined} required />
            </div>
            <div className="p2-contact-field">
              <label htmlFor="contact-email">{t('contact.emailPlaceholder')}</label>
              <input id="contact-email" type="email" name="email" autoComplete="email" value={form.email} onChange={handleChange} readOnly={isSubmitting} aria-invalid={invalidField === 'email' || undefined} aria-describedby={invalidField === 'email' ? 'contact-error' : undefined} required />
            </div>
            <div className="p2-contact-field">
              <label htmlFor="contact-message">{t('contact.messagePlaceholder')}</label>
              <p id="contact-brief" className="contact-brief">{t('contact.brief')}</p>
              <textarea id="contact-message" name="message" rows="4" value={form.message} onChange={handleChange} readOnly={isSubmitting} aria-invalid={invalidField === 'message' || undefined} aria-describedby={invalidField === 'message' ? 'contact-brief contact-error' : 'contact-brief'} required />
            </div>
            {invalidField && <p id="contact-error" className="p2-contact-error" role="alert">{t('contact.requiredError')}</p>}
            <div className="p2-contact-submit-row">
              <button type="submit" className="p2-contact-submit" disabled={isSubmitting}>
                {isSubmitting ? t('contact.sending', 'Sending…') : feedback === 'sent' ? t('contact.sent') : t('contact.send')}
                {feedback === 'sent' ? <FaCheck aria-hidden="true" /> : <HiArrowUpRight aria-hidden="true" />}
              </button>
              <p className="p2-contact-feedback" role="status" aria-live="polite">
                {feedback === 'sent' ? t('contact.sent') : feedback === 'fallback' ? t('contact.fallbackNotice') : ''}
              </p>
              {feedback === 'fallback' && <a className="editorial-text-link" href={contactEmailUrl(form)}>{t('contact.openDraft')}<HiArrowUpRight aria-hidden="true" /></a>}
            </div>
          </form>
        </Reveal>
      </div>
    </div>
    <p className="sr-only" role="status">{isCopied ? `${t('hero.emailCopied')}: ${emailAddress}` : ''}</p>
    <AnimatePresence>{isCopied && <motion.div className="p2-contact-toast" aria-hidden="true"
      initial={reducedMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.2 }}><FaCheck />{t('hero.emailCopied')}<strong>{emailAddress}</strong></motion.div>}</AnimatePresence>
  </section>;
};

export default Contact;
