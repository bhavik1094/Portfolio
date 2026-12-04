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

export const Reveal = ({ as = 'div', delay = 0, variant, children, ...props }) => {
  const reducedMotion = useReducedMotion();
  if (!variant || reducedMotion) {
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

export const SectionHeading = ({ kicker, title, id }) => <Reveal className="editorial-heading" variant="line">
  <div className="editorial-heading-title">
    <p className="editorial-eyebrow">{kicker}</p>
    <h2 id={id}><motion.span variants={{ hidden: { y: '118%' }, visible: { y: 0 } }} transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}>{title}</motion.span></h2>
  </div>
</Reveal>;
