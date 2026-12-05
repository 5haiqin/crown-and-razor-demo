import { motion, type HTMLMotionProps } from 'framer-motion';
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { SPRING_TAP } from '../../lib/motion';

export type ButtonVariant = 'gold' | 'glass' | 'outline' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

const BASE =
  'group relative isolate inline-flex select-none items-center justify-center overflow-hidden rounded-full font-semibold tracking-[0.01em] whitespace-nowrap transition-[background-color,border-color,color,box-shadow,opacity] duration-300 disabled:pointer-events-none disabled:opacity-40 [&_svg]:shrink-0';

const VARIANTS: Record<ButtonVariant, string> = {
  gold: 'bg-foil text-obsidian shadow-[0_12px_32px_-14px_rgba(212,175,99,0.7),inset_0_1px_0_rgba(255,255,255,0.5),inset_0_-1px_0_rgba(0,0,0,0.18)] hover:shadow-[0_18px_44px_-14px_rgba(212,175,99,0.85),inset_0_1px_0_rgba(255,255,255,0.55)]',
  glass: 'glass-soft border border-white/12 text-ivory hover:border-white/25 hover:bg-white/10',
  outline: 'border border-gold/45 bg-gold/[0.05] text-gold hover:border-gold hover:bg-gold/10',
  ghost: 'text-ivory/85 hover:bg-white/5 hover:text-ivory',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-11 px-4 text-[13px]',
  md: 'h-12 px-5 text-[14px]',
  lg: 'h-14 px-7 text-[15px]',
};

const buttonClasses = (variant: ButtonVariant = 'gold', size: ButtonSize = 'md', className?: string) =>
  cn(BASE, VARIANTS[variant], SIZES[size], className);

/** Slow light sweep across primary CTAs. */
function Shine() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 left-0 w-1/3 animate-btn-shine bg-gradient-to-r from-transparent via-white/60 to-transparent"
    />
  );
}

interface CommonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  shine?: boolean;
  children?: ReactNode;
}

type ButtonProps = CommonProps & Omit<HTMLMotionProps<'button'>, 'children'>;

export function Button({ variant = 'gold', size = 'md', shine = false, className, children, type = 'button', ...props }: ButtonProps) {
  return (
    <motion.button
      type={type}
      whileTap={{ scale: 0.97 }}
      transition={SPRING_TAP}
      className={buttonClasses(variant, size, className)}
      {...props}
    >
      {shine && <Shine />}
      <span className="relative inline-flex items-center gap-2">{children}</span>
    </motion.button>
  );
}

type ButtonLinkProps = CommonProps & Omit<HTMLMotionProps<'a'>, 'children'>;

export function ButtonLink({ variant = 'gold', size = 'md', shine = false, className, children, ...props }: ButtonLinkProps) {
  return (
    <motion.a whileTap={{ scale: 0.97 }} transition={SPRING_TAP} className={buttonClasses(variant, size, className)} {...props}>
      {shine && <Shine />}
      <span className="relative inline-flex items-center gap-2">{children}</span>
    </motion.a>
  );
}
