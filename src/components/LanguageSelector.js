import React, { useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { HiArrowLeft, HiCheck } from 'react-icons/hi2';
import { useTranslation } from 'react-i18next';
import { supportedLanguages } from '../i18n';

export default function LanguageSelector({ onBack, onSelect, reducedMotion }) {
  const { t, i18n } = useTranslation();
  const selected = Math.max(0, supportedLanguages.findIndex(item => item.value === i18n.resolvedLanguage));
  const [focused, setFocused] = useState(selected);
  const options = useRef([]);

  useLayoutEffect(() => { options.current[selected]?.focus({ preventScroll: true }); }, [selected]);

  const move = (event, index) => {
    const count = supportedLanguages.length;
    const positions = { ArrowDown: (index + 1) % count, ArrowUp: (index + count - 1) % count, Home: 0, End: count - 1 };
    if (event.key in positions) {
      event.preventDefault();
      options.current[positions[event.key]]?.focus();
    }
  };

  return <div className="nav-language-page">
    <div className="nav-language-heading">
      <h2>{t('language.label')}</h2>
      <button type="button" className="nav-back" onClick={onBack}><HiArrowLeft aria-hidden="true" />{t('nav.back')}</button>
    </div>
    <div role="listbox" id="nav-languages" aria-label={t('language.ariaLabel')} className="nav-language-list">
      {supportedLanguages.map(({ value, nativeLabel }, index) =>
        <button type="button" role="option" key={value} lang={value}
          aria-selected={selected === index} tabIndex={focused === index ? 0 : -1}
          ref={node => { options.current[index] = node; }}
          onFocus={() => setFocused(index)} onKeyDown={event => move(event, index)}
          onClick={() => onSelect(value)} className="nav-option" style={{ '--order': index }}>
          {focused === index && (reducedMotion ? <span className="nav-option-glow" aria-hidden="true" />
            : <motion.span layoutId="nav-language-choice" className="nav-option-glow" aria-hidden="true"
                transition={{ type: 'spring', stiffness: 450, damping: 37 }} />)}
          <span className="nav-language-code" aria-hidden="true">{value.toUpperCase()}</span>
          <span>{nativeLabel}</span>
          {selected === index && <HiCheck className="nav-option-check" aria-hidden="true" />}
        </button>)}
    </div>
  </div>;
}
