import { motion, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { useEffect } from 'react';

const SPRING = { stiffness: 220, damping: 28, mass: 0.6 };

/** Number that springs to its new value (pass a stable, module-level `format`). */
export function AnimatedNumber({ value, format }: { value: number; format: (value: number) => string }) {
  const reduce = useReducedMotion();
  const spring = useSpring(value, SPRING);
  const text = useTransform(spring, (v) => format(Math.round(v)));

  useEffect(() => {
    if (reduce) spring.jump(value);
    else spring.set(value);
  }, [value, reduce, spring]);

  return <motion.span className="tabular-nums">{text}</motion.span>;
}
