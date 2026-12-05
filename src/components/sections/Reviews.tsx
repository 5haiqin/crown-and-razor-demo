import { useReducedMotion } from 'framer-motion';
import { ArrowUpRight, BadgeCheck, ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { shopConfig } from '../../data/shopConfig';
import { cn } from '../../lib/cn';
import { formatNumber, initialsOf } from '../../lib/format';
import { Reveal } from '../ui/Reveal';
import { SectionHeading } from '../ui/SectionHeading';
import { Stars } from '../ui/Stars';

const { reviews, rating, address } = shopConfig;

const arrowClass =
  'grid h-11 w-11 place-items-center rounded-full border border-white/12 text-ivory/85 transition-colors hover:border-gold/60 hover:text-gold disabled:pointer-events-none disabled:opacity-30';

export function Reviews() {
  const reduce = useReducedMotion();
  const scrollerRef = useRef<HTMLUListElement>(null);
  const frame = useRef(0);
  const [active, setActive] = useState(0);

  const measure = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (max <= 0) return setActive(0);
    if (el.scrollLeft >= max - 4) return setActive(reviews.length - 1);
    const [first, second] = Array.from(el.children) as HTMLElement[];
    const stride = first && second ? second.offsetLeft - first.offsetLeft : el.clientWidth;
    setActive(Math.min(reviews.length - 1, Math.max(0, Math.round(el.scrollLeft / stride))));
  }, []);

  const onScroll = () => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(measure);
  };

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const goTo = (index: number) => {
    const el = scrollerRef.current;
    const item = el?.children[index] as HTMLElement | undefined;
    if (!el || !item) return;
    const paddingLeft = parseFloat(getComputedStyle(el).paddingLeft) || 0;
    el.scrollTo({ left: item.offsetLeft - paddingLeft, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="relative py-16 sm:py-28">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 sm:px-8 md:flex-row md:items-end md:justify-between">
        <SectionHeading
          index="05"
          eyebrow="Word on the Street"
          id="reviews-title"
          title={`Rated *${rating.score.toFixed(1)}* by ${address.city}.`}
          intro="Real words from the men in our chairs."
        />
        <Reveal delay={0.1} className="flex items-center gap-5">
          <p className="text-foil font-display text-[4.4rem] font-semibold leading-none tracking-[-0.02em]">
            {rating.score.toFixed(1)}
          </p>
          <div>
            <Stars rating={rating.score} className="[&_svg]:h-4 [&_svg]:w-4" />
            <p className="mt-1.5 text-[13px] text-ash">
              {formatNumber(rating.count)} reviews on {rating.platform}
            </p>
            <a
              href={rating.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1 text-[13px] font-semibold text-gold transition-colors hover:text-gold-light"
            >
              Read on {rating.platform}
              <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
            </a>
          </div>
        </Reveal>
      </div>

      <ul
        ref={scrollerRef}
        onScroll={onScroll}
        aria-label={`${rating.platform} reviews`}
        className="no-scrollbar relative mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-px-5 px-5 pb-2 sm:scroll-px-[max(2rem,calc((100%_-_72rem)/2_+_2rem))] sm:px-[max(2rem,calc((100%_-_72rem)/2_+_2rem))]"
      >
        {reviews.map((review, index) => (
          <li key={review.id} className="w-[86vw] max-w-[400px] shrink-0 snap-start">
            <Reveal delay={index * 0.06} className="h-full">
              <article className="flex h-full flex-col rounded-3xl border border-hairline bg-surface p-6 sm:p-7">
                <div className="flex items-center justify-between gap-3">
                  <Stars rating={review.rating} />
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-ash">{review.date}</span>
                </div>
                <blockquote className="mt-5 flex-1">
                  <Quote aria-hidden="true" className="mb-3 h-6 w-6 fill-gold/15 text-gold/45" />
                  <p className="font-display text-[1.3rem] leading-[1.38] text-ivory/90">{review.text}</p>
                </blockquote>
                <footer className="mt-6 flex items-center gap-3 border-t border-hairline pt-5">
                  <span
                    aria-hidden="true"
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-foil text-[13px] font-bold text-obsidian shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]"
                  >
                    {initialsOf(review.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[14.5px] font-semibold text-ivory">{review.name}</p>
                    <p className="mt-0.5 truncate font-mono text-[10.5px] uppercase tracking-[0.14em] text-gold/85">
                      {review.service}
                    </p>
                  </div>
                </footer>
                <p className="mt-4 inline-flex items-center gap-1.5 self-start rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-semibold text-ivory/80">
                  <BadgeCheck aria-hidden="true" className="h-3.5 w-3.5 text-live" />
                  Verified {rating.platform} Review
                </p>
              </article>
            </Reveal>
          </li>
        ))}
      </ul>

      <div className="mx-auto mt-6 flex max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <div className="flex items-center">
          {reviews.map((review, index) => (
            <button
              key={review.id}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`Show review ${index + 1} of ${reviews.length}`}
              aria-current={index === active ? 'true' : undefined}
              className="grid h-11 w-7 place-items-center"
            >
              <span
                className={cn(
                  'block h-1.5 rounded-full transition-all duration-500',
                  index === active ? 'w-6 bg-gold' : 'w-1.5 bg-white/25',
                )}
              />
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => goTo(Math.max(0, active - 1))}
            disabled={active === 0}
            aria-label="Previous review"
            className={arrowClass}
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => goTo(Math.min(reviews.length - 1, active + 1))}
            disabled={active === reviews.length - 1}
            aria-label="Next review"
            className={arrowClass}
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
