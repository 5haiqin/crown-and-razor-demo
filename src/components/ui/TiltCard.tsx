import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useRef, type PointerEvent, type ReactNode } from 'react';
import { cn } from '../../lib/cn';

interface TiltCardProps {
  children: ReactNode;
  /** Put the border radius here; inner layers inherit it. */
  className?: string;
  /** Maximum tilt in degrees. */
  max?: number;
  glare?: boolean;
}

const TILT_SPRING = { stiffness: 180, damping: 18, mass: 0.6 };

/** Pointer / touch responsive 3D tilt (perspective 1000px) with a moving gold glare. */
export function TiltCard({ children, className, max = 9, glare = true }: TiltCardProps) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const rotateX = useSpring(0, TILT_SPRING);
  const rotateY = useSpring(0, TILT_SPRING);
  const glareX = useMotionValue(0);
  const glareY = useMotionValue(0);
  const glareOpacity = useSpring(0, { stiffness: 200, damping: 30 });

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (reduce || !el) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    rotateY.set((px - 0.5) * 2 * max);
    rotateX.set((0.5 - py) * 2 * max);
    glareX.set(event.clientX - rect.left);
    glareY.set(event.clientY - rect.top);
    glareOpacity.set(1);
  };

  const reset = () => {
    rotateX.set(0);
    rotateY.set(0);
    glareOpacity.set(0);
  };

  return (
    <div className={cn('[perspective:1000px]', className)}>
      <motion.div
        ref={ref}
        onPointerMove={handleMove}
        onPointerDown={handleMove}
        onPointerUp={reset}
        onPointerLeave={reset}
        onPointerCancel={reset}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative h-full rounded-[inherit]"
      >
        {children}
        {glare && !reduce && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
            <motion.div
              style={{ x: glareX, y: glareY, opacity: glareOpacity }}
              className="absolute -left-40 -top-40 h-80 w-80 rounded-full bg-[radial-gradient(closest-side,rgba(241,220,160,0.16),rgba(241,220,160,0.05)_55%,transparent)]"
            />
          </div>
        )}
      </motion.div>
    </div>
  );
}
