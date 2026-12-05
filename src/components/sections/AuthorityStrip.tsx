import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { shopConfig } from '../../data/shopConfig';
import { formatNumber } from '../../lib/format';
import { EASE_LUXE } from '../../lib/motion';
import { Reveal } from '../ui/Reveal';

function CountUp({ value, suffix = '' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -40px 0px' });
  const reduce = useReducedMotion();
  const count = useMotionValue(0);
  const text = useTransform(count, (v) => `${formatNumber(Math.round(v))}${suffix}`);

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      count.set(value);
      return;
    }
    const controls = animate(count, value, { duration: 1.8, ease: EASE_LUXE });
    return () => controls.stop();
  }, [inView, reduce, value, count]);

  return (
    <motion.span ref={ref} className="tabular-nums">
      {text}
    </motion.span>
  );
}

/** Authority & hygiene strip right under the hero. */
export function AuthorityStrip() {
  return (
    <section aria-label="Studio highlights" className="relative border-y border-hairline bg-surface/50">
      <ul className="mx-auto grid max-w-6xl grid-cols-3 divide-x divide-hairline">
        {shopConfig.stats.map((stat, index) => (
          <li key={stat.id} className="px-2 py-7 sm:py-10">
            <Reveal delay={index * 0.08} y={14} className="flex flex-col items-center text-center">
              <span className="flex h-10 items-center font-display text-[2.2rem] font-semibold leading-none sm:h-14 sm:text-[3.2rem]">
                {stat.value !== undefined ? (
                  <span className="text-foil">
                    <span className="sr-only">
                      {formatNumber(stat.value)}
                      {stat.suffix}
                    </span>
                    <span aria-hidden="true">
                      <CountUp value={stat.value} suffix={stat.suffix} />
                    </span>
                  </span>
                ) : (
                  <ShieldCheck aria-hidden="true" className="h-9 w-9 text-gold sm:h-11 sm:w-11" strokeWidth={1.3} />
                )}
              </span>
              <span className="mt-3 max-w-[8.5rem] font-mono text-[9.5px] uppercase leading-[1.55] tracking-[0.2em] text-ash sm:max-w-none sm:text-[11px]">
                {stat.label}
              </span>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
