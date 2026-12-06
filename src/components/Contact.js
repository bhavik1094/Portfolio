import { track } from '../seo/analytics';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FaGithub, FaLinkedinIn } from 'react-icons/fa';
import { HiArrowRight, HiArrowUpRight, HiCheck, HiDocumentDuplicate, HiExclamationCircle, HiClock } from 'react-icons/hi2';
import { useTranslation } from 'react-i18next';
import { SectionHeading } from './Editorial';
import Magnetic from './Magnetic';
import SegmentedTitle from './SegmentedTitle';
import { useSectionEntrance } from './useAcademicEntrance';
import '../assets/Contact.css';

const emailAddress = 'bmpatel1994@gmail.com';
const emptyForm = { name: '', email: '', message: '' };
const fields = Object.keys(emptyForm);

export const contactEmailUrl = ({ name, email, message }) => `mailto:${emailAddress}?subject=${encodeURIComponent(`Portfolio Contact from ${name}`)}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`)}`;

const Contact = () => {
  const [form, setForm] = useState(emptyForm);
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copyState, setCopyState] = useState('');
  const isCopied = copyState === 'copied';
  const [invalidField, setInvalidField] = useState('');
  const pending = useRef(false);
  const mounted = useRef(true);
  const request = useRef(null);
  const copyTimer = useRef(null);
  const emailLink = useRef(null);
  const { t, i18n } = useTranslation();
  const section = useSectionEntrance('[data-closing-block]');
  const locale = i18n.resolvedLanguage || i18n.language;
  const segmenter = useMemo(() => typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(locale, { granularity: 'grapheme' }) : null, [locale]);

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
    if (name === invalidField) setInvalidField('');
    setFeedback('');
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(emailAddress);
      if (!mounted.current) return;
      setCopyState('copied');
    } catch {
      if (!mounted.current) return;
      const range = document.createRange();
      range.selectNodeContents(emailLink.current);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      setCopyState('manual');
    }
    clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopyState(''), 4000);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (pending.current) return;
    const controls = event.currentTarget.elements;
    const invalid = fields.find(key => !form[key].trim() || !controls.namedItem(key).validity.valid);
    if (invalid) {
      setFeedback('');
      setInvalidField(invalid);
      controls.namedItem(invalid).focus();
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

  const state = isSubmitting ? 'sending' : feedback || 'idle';
  const submitLabel = { idle: 'send', sending: 'sending', sent: 'sent', fallback: 'retry' }[state];
  const SubmitIcon = isSubmitting ? HiClock : feedback === 'sent' ? HiCheck : HiArrowRight;
  return <section ref={section} className="editorial-section p2-contact" id="contact" aria-labelledby="contact-title">
    <div className="portfolio-container p2-contact-layout">
      <div className="p2-contact-direct" data-closing-block="">
        <SectionHeading kicker={t('contact.kicker')} id="contact-title" tabIndex={-1}
          title={<SegmentedTitle text={t('contact.title')} segmenter={segmenter} prefix="contact" />} />
        <p>{t('contact.description')}</p>
        <div className="p2-contact-email-row">
          <a ref={emailLink} href={`mailto:${emailAddress}`} className="p2-contact-email">{emailAddress}</a>
          <button type="button" className="p2-contact-copy" data-copied={isCopied || undefined} onClick={handleCopyEmail}
            aria-label={isCopied ? t('hero.copied') : t('hero.copyEmail')}
            title={isCopied ? t('hero.copied') : t('hero.copyEmail')}>
            {isCopied ? <HiCheck aria-hidden="true" /> : <HiDocumentDuplicate aria-hidden="true" />}
          </button>
        </div>
        <span className="contact-copy-status" role="status">
          {isCopied ? t('hero.emailCopied') : copyState === 'manual' ? t('contact.manualCopy') : ''}
        </span>
        <div className="p2-contact-socials">
          <a href="https://www.linkedin.com/in/bhavik-patel-6691a0158/" target="_blank" rel="noreferrer" className="p2-contact-intro-link">
            <FaLinkedinIn aria-hidden="true" /><span>{t('contact.introLink')}</span><HiArrowUpRight aria-hidden="true" />
          </a>
          <a href="https://github.com/bhavik1094" target="_blank" rel="noreferrer"><FaGithub aria-hidden="true" /><span>{t('contact.github')}</span><HiArrowUpRight aria-hidden="true" /></a>
        </div>
      </div>

      <form className="p2-contact-form" onSubmit={handleSubmit} noValidate aria-busy={isSubmitting} aria-label={t('contact.send')}>
        {fields.map(name => {
          const id = 'contact-' + name;
          const message = name === 'message';
          const invalid = name === invalidField;
          const describedBy = [message && 'contact-brief', invalid && 'contact-error'].filter(Boolean).join(' ');
          const props = { id, name, value: form[name], onChange: handleChange, readOnly: isSubmitting,
            required: true, 'aria-invalid': invalid || undefined, 'aria-describedby': describedBy || undefined };
          return <div key={name} className="p2-contact-field" data-closing-block="">
            <label htmlFor={id}>{t('contact.' + name + 'Placeholder')}</label>
            {message && <p id="contact-brief" className="contact-brief">{t('contact.brief')}</p>}
            {message ? <textarea {...props} rows={4} /> :
              <input {...props} type={name === 'email' ? 'email' : 'text'} autoComplete={name} />}
            {invalid && <p className="p2-contact-error" id="contact-error" role="alert">
              {t(name === 'email' && form.email.trim() ? 'contact.invalidEmail' : 'contact.requiredError')}
            </p>}
          </div>;
        })}
        <div className="p2-contact-submit-row" data-state={state}>
          <Magnetic className="contact-magnet" strength={0.055}>
            <button type="submit" className="p2-contact-submit" disabled={isSubmitting}>
              <span>{t('contact.' + submitLabel)}</span><SubmitIcon aria-hidden="true" />
            </button>
          </Magnetic>
          <p className="p2-contact-feedback" role="status" aria-atomic="true">
            {feedback === 'sent' && <><HiCheck aria-hidden="true" />{t('contact.sent')}</>}
            {feedback === 'fallback' && <><HiExclamationCircle aria-hidden="true" />{t('contact.fallbackNotice')}</>}
          </p>
          {feedback === 'fallback' && <a className="editorial-text-link" href={contactEmailUrl(form)}>{t('contact.openDraft')}<HiArrowUpRight aria-hidden="true" /></a>}
        </div>
      </form>
    </div>
  </section>;
};

export default Contact;
