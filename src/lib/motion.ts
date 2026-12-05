import type { Transition } from 'framer-motion';

export const EASE_LUXE = [0.22, 1, 0.36, 1] as const;
export const EASE_IN = [0.4, 0, 1, 1] as const;

export const SPRING_PILL: Transition = { type: 'spring', stiffness: 420, damping: 34, mass: 0.8 };
export const SPRING_TAP: Transition = { type: 'spring', stiffness: 520, damping: 30 };
export const SPRING_SHEET: Transition = { type: 'spring', stiffness: 340, damping: 36, mass: 0.9 };
