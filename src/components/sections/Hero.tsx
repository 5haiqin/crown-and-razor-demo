import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, CalendarCheck, Star } from 'lucide-react';
import { Fragment, useMemo, useRef } from 'react';
import { shopConfig } from '../../data/shopConfig';
import { useBookingActions } from '../../hooks/useBooking';
import { useShopClock } from '../../hooks/useShopClock';
import { EASE_LUXE } from '../../lib/motion';
import { getNextAvailableSlot, relativeDayLabel } from '../../lib/slots';
import { stripMarkup } from '../../lib/text';
import { getShopStatus } from '../../lib/time';
import { Button, ButtonLink } from '../ui/Button';
import { GoldRing } from '../ui/GoldRing';
import { LiveDot } from '../ui/LiveDot';
import { SmartImage } from '../ui/SmartImage';

interface HeadlineWord {
  text: string;
  em: boolean;
}

/** Splits a headline line into words, honouring *italic gold* markup across words. */
function parseHeadline(line: string): HeadlineWord[] {
  let inEm = false;
  return line
    .split(/\s+/)
    .filter(Boolean)
    .map((raw) => {
      let text = raw;
      let em = inEm;
      if (text.startsWith('*')) {
        em = true;
        inEm = true;
        text = text.slice(1);
      }
      if (text.endsWith('*')) {
        text = text.slice(0, -1);
        inEm = false;
      }
      return { text, em };
    });
}

/** Headline words with a global reveal order (computed once, config is static). */
const HEADLINE = (() => {
  let order = 0;
  return shopConfig.hero.headline.map((line) => parseHeadline(line).map((word) => ({ ...word, order: order++ })));
})();
const HEADLINE_LABEL = shopConfig.hero.headline.map(stripMarkup).join(' ');

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.9, ease: EASE_LUXE },
});

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { openBooking } = useBookingActions();
  const clock = useShopClock();
  const status = getShopStatus(clock);
  const next = useMemo(() => getNextAvailableSlot(clock), [clock]);
  const { hero, rating } = shopConfig;

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const backgroundY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const backgroundScale = useTransform(scrollYProgress, [0, 1], [1, 1.1]);
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  return (
    <section
      ref={ref}
      id="top"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-svh items-end overflow-hidden"
    >
      {/* Cinematic background with scroll parallax */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 -z-30 will-change-transform"
        style={reduce ? undefined : { y: backgroundY, scale: backgroundScale }}
      >
        <motion.div
          className="absolute inset-0"
          initial={{ scale: 1.14, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 2.4, ease: EASE_LUXE }}
        >
          <SmartImage
            src={hero.image.src}
            alt={hero.image.alt}
            priority
            widths={[640, 960, 1280, 1920, 2560]}
            sizes="100vw"
            wrapperClassName="h-full w-full"
            className="object-[50%_42%]"
            fallback={<div className="bg-fallback absolute inset-0" />}
          />
        </motion.div>
      </motion.div>

      {/* Scrims */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-[linear-gradient(180deg,rgba(11,11,13,0.85)_0%,rgba(11,11,13,0.32)_22%,rgba(11,11,13,0.4)_48%,rgba(11,11,13,0.9)_78%,#0b0b0d_100%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-[radial-gradient(120%_75%_at_0%_100%,rgba(11,11,13,0.85),transparent_62%)]"
      />
      {/* Wider screens: keep the copy column legible over busy photos */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 hidden bg-[linear-gradient(90deg,rgba(11,11,13,0.72)_0%,rgba(11,11,13,0.45)_38%,transparent_68%)] md:block"
      />

      {/* Ambient champagne glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[40%] -z-10 aspect-square w-[125vw] max-w-[1100px] -translate-x-1/2 -translate-y-1/2"
      >
        <div className="h-full w-full animate-glow rounded-full bg-[radial-gradient(closest-side,rgba(212,175,99,0.2),rgba(212,175,99,0.07)_42%,transparent_72%)]" />
      </div>

      <motion.div
        style={reduce ? undefined : { y: contentY, opacity: contentOpacity }}
        className="mx-auto w-full max-w-6xl px-5 pb-[8.25rem] pt-28 sm:px-8 md:pb-24"
      >
        <motion.p
          {...fadeUp(0.2)}
          className="glass-soft inline-flex h-9 items-center gap-2.5 rounded-full border border-white/12 pl-3 pr-4 text-[12.5px] font-medium text-ivory/90"
        >
          <LiveDot live={status.isOpen} />
          <span className="inline-flex items-center gap-1">
            <Star aria-hidden="true" className="h-3.5 w-3.5 fill-gold text-gold" />
            <span className="font-semibold text-ivory">{rating.score}</span>
          </span>
          <span aria-hidden="true" className="text-gold/70">
            •
          </span>
          <span>{status.label}</span>
        </motion.p>

        <h1
          id="hero-title"
          aria-label={HEADLINE_LABEL}
          className="display-em mt-6 font-display text-[clamp(3.05rem,13.6vw,7.5rem)] font-medium leading-[0.9] tracking-[-0.02em] text-ivory"
        >
          {HEADLINE.map((words, lineIndex) => (
            <span key={lineIndex} aria-hidden="true" className="block">
              {words.map((word, wordIndex) => (
                <Fragment key={wordIndex}>
                  {wordIndex > 0 && ' '}
                  <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-bottom">
                    <motion.span
                      className="inline-block"
                      initial={{ y: '112%' }}
                      animate={{ y: '0%' }}
                      transition={{ duration: 1.2, delay: 0.35 + word.order * 0.08, ease: EASE_LUXE }}
                    >
                      {word.em ? <em>{word.text}</em> : word.text}
                    </motion.span>
                  </span>
                </Fragment>
              ))}
            </span>
          ))}
        </h1>

        <motion.p
          {...fadeUp(0.75)}
          className="mt-6 max-w-[30rem] text-[15.5px] leading-relaxed text-ivory/75 sm:text-[17px]"
        >
          {hero.subheadline}
        </motion.p>

        <motion.div {...fadeUp(0.9)} className="mt-8 flex gap-3">
          <Button
            size="lg"
            shine
            className="flex-1 px-4 text-[14px] sm:flex-none sm:px-7 sm:text-[15px]"
            onClick={() => openBooking()}
          >
            <CalendarCheck className="hidden h-[18px] w-[18px] sm:block" />
            {hero.primaryCta}
          </Button>
          <ButtonLink
            href="#services"
            variant="glass"
            size="lg"
            className="flex-1 px-4 text-[14px] sm:flex-none sm:px-7 sm:text-[15px]"
          >
            {hero.secondaryCta}
            <ArrowDown className="h-4 w-4" />
          </ButtonLink>
        </motion.div>

        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="mt-10 flex items-center gap-3 text-ash"
        >
          <span className="relative block h-10 w-px overflow-hidden bg-white/15">
            <span className="absolute inset-x-0 top-0 h-1/2 animate-scroll-cue bg-gradient-to-b from-transparent via-gold to-transparent" />
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.32em]">Scroll to explore</span>
        </motion.div>
      </motion.div>

      {/* Desktop: next available chair (the mobile bottom bar covers this on phones) */}
      {next && (
        <div className="pointer-events-none absolute inset-x-0 bottom-24 hidden lg:block">
          <div className="mx-auto flex max-w-6xl justify-end px-8">
            <motion.div
              {...fadeUp(1.15)}
              className="glass pointer-events-auto relative w-[300px] rounded-3xl border border-white/10 p-6"
            >
              <GoldRing />
              <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.28em] text-ash">
                <LiveDot />
                Next available chair
              </p>
              <p className="mt-4 font-display text-[2.2rem] font-medium leading-none text-ivory">
                {relativeDayLabel(next.day)}, <span className="text-foil italic">{next.slot.label}</span>
              </p>
              <p className="mt-2 text-[13px] text-ash">With the first available master</p>
              <Button
                className="mt-5 w-full"
                onClick={() => openBooking({ dateKey: next.day.key, slotMinutes: next.slot.minutes })}
              >
                Reserve this slot
              </Button>
            </motion.div>
          </div>
        </div>
      )}
    </section>
  );
}
