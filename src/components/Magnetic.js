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
      if (event.pointerType === 'touch') return;
      const rect = event.currentTarget.getBoundingClientRect();
      targetX.set((event.clientX - rect.left - rect.width / 2) * strength);
      targetY.set((event.clientY - rect.top - rect.height / 2) * strength);
    } : undefined} onPointerLeave={reset} onBlur={reset}>{children}</motion.span>;
};

export default Magnetic;
