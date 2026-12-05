import { AnimatePresence, motion, type Variants } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { LookbookItem } from '../../data/shopConfig';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll';
import { buildSrcSet, imageAtWidth } from '../../lib/images';
import { EASE_LUXE } from '../../lib/motion';
import { SmartImage } from '../ui/SmartImage';

interface LookbookLightboxProps {
  items: readonly LookbookItem[];
  startIndex: number;
  onClose: () => void;
}

const WIDTHS = [768, 1080, 1440, 1920] as const;
const pad = (n: number) => String(n).padStart(2, '0');

const slide: Variants = {
  enter: (direction: number) => ({ x: direction > 0 ? '45%' : '-45%', opacity: 0, scale: 0.96 }),
  center: { x: 0, opacity: 1, scale: 1 },
  exit: (direction: number) => ({ x: direction > 0 ? '-45%' : '45%', opacity: 0, scale: 0.96 }),
};

const arrowClass =
  'grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/[0.06] text-ivory transition-colors hover:border-gold/60 hover:text-gold';

/** Full-screen, swipeable lookbook viewer (Esc / arrow keys / phone Back all work). */
export function LookbookLightbox({ items, startIndex, onClose }: LookbookLightboxProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const count = items.length;
  const [[index, direction], setPage] = useState<[number, number]>([startIndex, 0]);
  const item = items[index];

  useLockBodyScroll(true);
  useFocusTrap(ref, true, onClose);

  const paginate = useCallback(
    (dir: 1 | -1) => setPage(([current]) => [(current + dir + count) % count, dir]),
    [count],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') paginate(1);
      else if (event.key === 'ArrowLeft') paginate(-1);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [paginate]);

  // Warm up the neighbouring photos so swiping feels instant.
  useEffect(() => {
    for (const step of [1, -1]) {
      const neighbour = items[(index + step + count) % count];
      const img = new Image();
      img.sizes = '100vw';
      img.srcset = buildSrcSet(neighbour.src, WIDTHS) ?? '';
      img.src = imageAtWidth(neighbour.src, 1080);
    }
  }, [index, count, items]);

  return createPortal(
    <motion.dialog
      ref={ref}
      open
      aria-modal="true"
      aria-label={`Lookbook, ${item.tag}`}
      tabIndex={-1}
      className="fixed inset-0 z-[70] flex h-auto max-h-none w-auto max-w-none flex-col bg-obsidian text-ivory outline-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: EASE_LUXE }}
    >
      <div className="flex items-center justify-between px-4 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-8">
        <p className="font-mono text-[11px] tracking-[0.24em] text-ash" aria-live="polite">
          <span className="text-ivory">{pad(index + 1)}</span> / {pad(count)}
        </p>
        <button type="button" onClick={onClose} aria-label="Close lookbook" className={arrowClass}>
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="relative flex-1 overflow-hidden">
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={index}
            custom={direction}
            variants={slide}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { type: 'spring', stiffness: 280, damping: 32 },
              opacity: { duration: 0.25 },
              scale: { duration: 0.4, ease: EASE_LUXE },
            }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.85}
            onDragEnd={(_, info) => {
              const power = info.offset.x + info.velocity.x * 0.25;
              if (power < -90) paginate(1);
              else if (power > 90) paginate(-1);
            }}
            className="absolute inset-0 cursor-grab touch-pan-y px-3 active:cursor-grabbing sm:px-24"
          >
            <SmartImage
              src={item.src}
              alt={item.alt}
              widths={WIDTHS}
              sizes="100vw"
              priority
              wrapperClassName="h-full w-full"
              className="object-contain"
              fallbackLabel={item.tag}
            />
          </motion.div>
        </AnimatePresence>

        <div className="pointer-events-none absolute inset-y-0 left-4 right-4 hidden items-center justify-between sm:flex">
          <button type="button" onClick={() => paginate(-1)} aria-label="Previous photo" className={`${arrowClass} pointer-events-auto`}>
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => paginate(1)} aria-label="Next photo" className={`${arrowClass} pointer-events-auto`}>
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 sm:px-8">
        <div className="mx-auto flex max-w-3xl items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-gold">{item.tag}</p>
            <p className="mt-2 font-display text-[1.45rem] italic leading-snug text-ivory sm:text-[1.7rem]">{item.caption}</p>
          </div>
          <div className="flex shrink-0 gap-2 sm:hidden">
            <button type="button" onClick={() => paginate(-1)} aria-label="Previous photo" className={arrowClass}>
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => paginate(1)} aria-label="Next photo" className={arrowClass}>
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </motion.dialog>,
    document.body,
  );
}
