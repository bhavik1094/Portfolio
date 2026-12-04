import React from 'react';
import { motion } from 'framer-motion';
import useReducedMotion from '../useReducedMotion';
import '../assets/Editorial.css';

const elements = { div: motion.div, article: motion.article, li: motion.li };

const entrances = {
  slide: { x: -16 },
  depth: { scale: 0.98, y: 12 },
  line: { y: 0 },
};

const AnimatedReveal = ({ as, delay, variant, children, ...props }) => {
  const reducedMotion = useReducedMotion();
  if (reducedMotion) {
    const StaticElement = as;
    return <StaticElement {...props}>{children}</StaticElement>;
  }
  const Element = elements[as] || motion.div;
  return <Element {...props} initial={reducedMotion ? false : 'hidden'} whileInView="visible"
    variants={{ hidden: { opacity: variant === 'line' ? 1 : 0, ...entrances[variant] }, visible: { opacity: 1, y: 0, x: 0, scale: 1 } }}
    viewport={{ once: true, amount: 0.08 }}
    transition={{ duration: reducedMotion ? 0 : 0.9, delay: reducedMotion ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}>
    {children}
  </Element>;
};

export const Reveal = ({ as: Element = 'div', delay = 0, variant, children, ...props }) => variant
  ? <AnimatedReveal as={Element} delay={delay} variant={variant} {...props}>{children}</AnimatedReveal>
  : <Element {...props}>{children}</Element>;

export const SectionHeading = ({ kicker, title, id, tabIndex, reveal = false }) => <Reveal className="editorial-heading" variant={reveal ? 'line' : undefined}>
  <div className="editorial-heading-title">
    <p className="editorial-eyebrow">{kicker}</p>
    <h2 id={id} tabIndex={tabIndex}>{reveal
      ? <motion.span variants={{ hidden: { y: '.34em', opacity: .45 }, visible: { y: 0, opacity: 1 } }} transition={{ duration: .62, ease: [0.18, .74, .23, 1] }}>{title}</motion.span>
      : <span>{title}</span>}</h2>
  </div>
</Reveal>;
