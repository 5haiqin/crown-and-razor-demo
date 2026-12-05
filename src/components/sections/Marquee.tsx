import { shopConfig } from '../../data/shopConfig';

function Spark() {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0 text-gold/70" aria-hidden="true" focusable="false">
      <path d="M8 0c.6 4.6 2.8 6.9 8 8-5.2 1.1-7.4 3.4-8 8-.6-4.6-2.8-6.9-8-8 5.2-1.1 7.4-3.4 8-8Z" fill="currentColor" />
    </svg>
  );
}

/** Slow editorial ribbon of outlined serif words (transform-only animation). */
export function Marquee() {
  const words = shopConfig.brand.marquee;
  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden py-8 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)] sm:py-12"
    >
      <div className="flex w-max animate-marquee">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center">
            {words.map((word) => (
              <span key={`${copy}-${word}`} className="flex items-center">
                <span className="text-outline px-6 font-display text-[2.6rem] font-medium italic leading-none sm:px-9 sm:text-[4.2rem]">
                  {word}
                </span>
                <Spark />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
