import { motion, useReducedMotion } from 'framer-motion';
import { useMemo } from 'react';
import { seededRng } from '../../lib/random';

const COLORS = ['#F6E4AD', '#D4AF63', '#A8823A', '#F5F2EB', '#ECD18F', '#C9A457'];
const COUNT = 34;
const EASE_OUT = [0.16, 1, 0.3, 1] as const;

/** One-shot gold confetti burst (transform + opacity only). */
export function CelebrationBurst({ seed }: { seed: string }) {
  const reduce = useReducedMotion();
  const particles = useMemo(() => {
    const rng = seededRng(`burst:${seed}`);
    return Array.from({ length: COUNT }, (_, i) => {
      const angle = (i / COUNT) * Math.PI * 2 + (rng() - 0.5) * 0.5;
      const distance = 70 + rng() * 120;
      const size = 4 + rng() * 5;
      return {
        id: i,
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance * 0.75 - 30,
        rotate: (rng() - 0.5) * 720,
        width: size,
        height: rng() > 0.45 ? size * 1.9 : size,
        round: rng() > 0.6,
        color: COLORS[i % COLORS.length],
        delay: rng() * 0.12,
      };
    });
  }, [seed]);

  if (reduce) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-0 w-0">
      <motion.span
        className="absolute -left-28 -top-28 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(241,220,160,0.6),rgba(212,175,99,0.15)_55%,transparent)]"
        initial={{ scale: 0.2, opacity: 1 }}
        animate={{ scale: 1.7, opacity: 0 }}
        transition={{ duration: 1.2, ease: EASE_OUT }}
      />
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className="absolute"
          style={{
            width: p.width,
            height: p.height,
            left: -p.width / 2,
            top: -p.height / 2,
            background: p.color,
            borderRadius: p.round ? 9999 : 1.5,
          }}
          initial={{ x: 0, y: 0, scale: 0.3, opacity: 1, rotate: 0 }}
          animate={{ x: p.x, y: [0, p.y, p.y + 90], scale: [0.3, 1, 0.85], opacity: [1, 1, 0], rotate: p.rotate }}
          transition={{
            x: { duration: 1.3, delay: p.delay, ease: EASE_OUT },
            y: { duration: 1.7, delay: p.delay, times: [0, 0.4, 1], ease: ['easeOut', 'easeIn'] },
            scale: { duration: 1.7, delay: p.delay, times: [0, 0.25, 1] },
            opacity: { duration: 1.7, delay: p.delay, times: [0, 0.65, 1] },
            rotate: { duration: 1.7, delay: p.delay, ease: 'easeOut' },
          }}
        />
      ))}
    </div>
  );
}
