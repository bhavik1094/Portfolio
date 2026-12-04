import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import useReducedMotion from '../useReducedMotion';
import '../assets/Magnetic.css';

/** Pointer-only attraction on a wrapper; the child keeps its own press/hover motion. */
const Magnetic = ({ children, className = '', strength = 0.12 }) => {
  const reducedMotion = useReducedMotion();
  const [finePointer, setFinePointer] = useState(false);
  const targetX = useMotionValue(0);
  const targetY = useMotionValue(0);
  const x = useSpring(targetX, { stiffness: 240, damping: 24, mass: 0.3 });
  const y = useSpring(targetY, { stiffness: 240, damping: 24, mass: 0.3 });
  useEffect(() => {
    const query = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setFinePointer(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const active = finePointer && !reducedMotion;
  const reset = () => { targetX.set(0); targetY.set(0); };
  return <motion.span className={`magnetic ${className}`} style={active ? { x, y } : undefined}
    onPointerMove={active ? (event) => {
      if (event.pointerType !== 'mouse') return;
      const rect = event.currentTarget.getBoundingClientRect();
      const offset = (distance) => Math.max(-4, Math.min(4, distance * strength));
      targetX.set(offset(event.clientX - rect.left - rect.width / 2));
      targetY.set(offset(event.clientY - rect.top - rect.height / 2));
    } : undefined} onPointerLeave={reset} onFocus={reset} onBlur={reset}>{children}</motion.span>;
};

export default Magnetic;
