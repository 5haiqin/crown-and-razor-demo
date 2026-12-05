import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowLeft, ArrowRight, Maximize2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { shopConfig } from '../../data/shopConfig';
import { useOverlayHistory } from '../../hooks/useOverlayHistory';
import { Reveal } from '../ui/Reveal';
import { SectionHeading } from '../ui/SectionHeading';
import { SmartImage } from '../ui/SmartImage';
import { LookbookLightbox } from './LookbookLightbox';

const items = shopConfig.lookbook;
const pad = (n: number) => String(n).padStart(2, '0');

const controlClass =
  'grid h-11 w-11 place-items-center rounded-full border border-white/12 text-ivory/85 transition-colors hover:border-gold/60 hover:text-gold';

export function Lookbook() {
  const reduce = useReducedMotion();
  const scrollerRef = useRef<HTMLUListElement>(null);
  const { scrollXProgress } = useScroll({ container: scrollerRef });
  const progress = useTransform(scrollXProgress, [0, 1], [0.1, 1]);
  const lightbox = useOverlayHistory('crLightbox');
  const [startIndex, setStartIndex] = useState(0);

  const openAt = (index: number) => {
    setStartIndex(index);
    lightbox.open();
  };

  const step = (direction: 1 | -1) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const first = scroller.firstElementChild as HTMLElement | null;
    const distance = first ? first.offsetWidth + 16 : scroller.clientWidth * 0.8;
    scroller.scrollBy({ left: direction * distance, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <section
      id="lookbook"
      aria-labelledby="lookbook-title"
      className="relative bg-[linear-gradient(180deg,transparent,rgba(20,20,24,0.7)_22%,rgba(20,20,24,0.7)_78%,transparent)] py-16 sm:py-28"
    >
      <div className="mx-auto flex max-w-6xl items-end justify-between gap-8 px-5 sm:px-8">
        <SectionHeading
          index="02"
          eyebrow="The Lookbook"
          id="lookbook-title"
          title="Fresh from *the chair.*"
          intro="Swipe through recent work from the studio. Tap any frame to view it full screen."
        />
        <div className="hidden shrink-0 gap-2 md:flex">
          <button type="button" onClick={() => step(-1)} aria-label="Scroll lookbook back" className={controlClass}>
            <ArrowLeft className="h-[18px] w-[18px]" />
          </button>
          <button type="button" onClick={() => step(1)} aria-label="Scroll lookbook forward" className={controlClass}>
            <ArrowRight className="h-[18px] w-[18px]" />
          </button>
        </div>
      </div>

      <Reveal className="mt-12" y={36}>
        <ul
          ref={scrollerRef}
          aria-label="Lookbook gallery"
          className="no-scrollbar relative flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-px-5 px-5 sm:gap-4 sm:scroll-px-[max(2rem,calc((100%_-_72rem)/2_+_2rem))] sm:px-[max(2rem,calc((100%_-_72rem)/2_+_2rem))]"
        >
          {items.map((item, index) => (
            <li key={item.id} className="w-[76vw] max-w-[340px] shrink-0 snap-start sm:w-[340px]">
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => openAt(index)}
                aria-label={`${item.tag}: view full screen`}
                className="group relative block aspect-[4/5] w-full overflow-hidden rounded-[22px] border border-white/10 bg-surface text-left"
              >
                <SmartImage
                  src={item.src}
                  alt={item.alt}
                  widths={[400, 640, 900]}
                  sizes="(min-width: 640px) 340px, 76vw"
                  wrapperClassName="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                  fallbackLabel={item.tag}
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,11,13,0.35)_0%,transparent_28%,transparent_45%,rgba(11,11,13,0.92)_100%)]"
                />
                <span className="absolute left-3.5 top-3.5 rounded-full border border-white/15 bg-obsidian/60 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory">
                  {item.tag}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute right-3.5 top-3.5 grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-obsidian/60 text-ivory/90 transition-colors group-hover:text-gold"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </span>
                <span className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                  <span className="font-display text-[1.3rem] italic leading-tight text-ivory">{item.caption}</span>
                  <span aria-hidden="true" className="shrink-0 font-mono text-[10px] tracking-[0.2em] text-gold/80">
                    {pad(index + 1)}
                  </span>
                </span>
              </motion.button>
            </li>
          ))}
        </ul>
      </Reveal>

      <div className="mx-auto mt-8 flex max-w-6xl items-center gap-5 px-5 sm:px-8">
        <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-ash">
          {pad(items.length)} looks
        </span>
        <div aria-hidden="true" className="relative h-px flex-1 overflow-hidden bg-white/10">
          <motion.div style={{ scaleX: progress }} className="absolute inset-0 origin-left bg-foil" />
        </div>
        <div className="flex gap-2 md:hidden">
          <button type="button" onClick={() => step(-1)} aria-label="Scroll lookbook back" className={controlClass}>
            <ArrowLeft className="h-[18px] w-[18px]" />
          </button>
          <button type="button" onClick={() => step(1)} aria-label="Scroll lookbook forward" className={controlClass}>
            <ArrowRight className="h-[18px] w-[18px]" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {lightbox.isOpen && (
          <LookbookLightbox key="lightbox" items={items} startIndex={startIndex} onClose={lightbox.close} />
        )}
      </AnimatePresence>
    </section>
  );
}
