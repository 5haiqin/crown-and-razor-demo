import { AnimatePresence, motion, useReducedMotion, type Variants } from 'framer-motion';
import { ArrowRight, Clock3, Plus } from 'lucide-react';
import { useRef, useState, type KeyboardEvent } from 'react';
import { shopConfig, type Service, type ServiceCategoryId } from '../../data/shopConfig';
import { useBookingActions } from '../../hooks/useBooking';
import { cn } from '../../lib/cn';
import { formatDuration, formatPrice } from '../../lib/format';
import { EASE_LUXE, SPRING_PILL } from '../../lib/motion';
import { Button } from '../ui/Button';
import { GoldRing } from '../ui/GoldRing';
import { Reveal } from '../ui/Reveal';
import { SectionHeading } from '../ui/SectionHeading';
import { SmartImage } from '../ui/SmartImage';
import { TiltCard } from '../ui/TiltCard';

const { categories, services } = shopConfig;
const featured = services.find((service) => service.featured);

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
  exit: { opacity: 0, transition: { duration: 0.16 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE_LUXE } },
};

/** The big 3D signature card (Featured Combo). */
function FeaturedService({ service }: { service: Service }) {
  const { openBooking } = useBookingActions();
  return (
    <TiltCard className="rounded-[28px]" max={7}>
      <article className="relative overflow-hidden rounded-[28px] border border-white/10 bg-surface shadow-[0_40px_90px_-40px_rgba(0,0,0,0.95)]">
        <div className="relative aspect-[16/11]">
          <SmartImage
            src={shopConfig.featuredImage.src}
            alt={shopConfig.featuredImage.alt}
            widths={[480, 768, 1080]}
            sizes="(min-width: 1024px) 500px, 100vw"
            wrapperClassName="absolute inset-0"
            fallbackLabel={service.name}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(180deg,rgba(20,20,24,0)_30%,rgba(20,20,24,0.55)_65%,#141418_100%)]"
          />
        </div>

        <div className="relative -mt-16 px-6 pb-6 sm:px-8 sm:pb-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-gold">Signature Combo</p>
          <h3 className="mt-3 font-display text-[2.55rem] font-medium leading-[0.95] tracking-[-0.01em] text-ivory sm:text-[2.9rem]">
            {service.name}
          </h3>

          {service.includes && (
            <ul aria-label="Includes" className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-2">
              {service.includes.map((item, index) => (
                <li key={item} className="flex items-center gap-2">
                  {index > 0 && (
                    <span aria-hidden="true" className="font-display text-lg text-gold/70">
                      +
                    </span>
                  )}
                  <span className="rounded-full border border-gold/25 bg-gold/[0.06] px-3 py-1 text-[12.5px] font-semibold text-ivory/90">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <p className="mt-4 text-[14.5px] leading-relaxed text-ash">{service.description}</p>

          <div className="mt-6 flex items-end justify-between gap-4 border-t border-hairline pt-5">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-ash">Duration</p>
              <p className="mt-1.5 inline-flex items-center gap-1.5 font-mono text-[14px] text-ivory">
                <Clock3 aria-hidden="true" className="h-3.5 w-3.5 text-gold/80" />
                {formatDuration(service.duration)}
              </p>
            </div>
            <p className="text-foil text-[2.5rem] font-extrabold leading-none tracking-[-0.02em]">
              {formatPrice(service.price)}
            </p>
          </div>

          <Button
            size="lg"
            shine
            className="mt-6 w-full"
            onClick={() => openBooking({ serviceId: service.id })}
            aria-label={`Book ${service.name}`}
          >
            Book This Ritual
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
        <GoldRing />
      </article>

      {service.badge && (
        <span
          className="pointer-events-none absolute right-5 top-5 rounded-full bg-foil px-3.5 py-2 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-obsidian shadow-[0_14px_30px_-10px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.55)]"
          style={{ transform: 'translateZ(48px)' }}
        >
          ★ {service.badge}
        </span>
      )}
    </TiltCard>
  );
}

function ServiceCard({ service }: { service: Service }) {
  const { openBooking } = useBookingActions();
  return (
    <article className="relative flex flex-col gap-4 rounded-2xl border border-hairline bg-surface p-5 transition-colors duration-300 hover:border-gold/30 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          {service.badge && (
            <span className="mb-2.5 inline-flex items-center rounded-full border border-gold/35 bg-gold/10 px-2.5 py-1 text-[9.5px] font-extrabold uppercase tracking-[0.18em] text-gold">
              ★ {service.badge}
            </span>
          )}
          <h3 className="font-display text-[1.6rem] font-medium leading-[1.05] text-ivory">{service.name}</h3>
          {service.includes && (
            <p className="mt-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-gold/85">
              {service.includes.join(' + ')}
            </p>
          )}
          <p className="mt-2 text-[14px] leading-snug text-ash">{service.description}</p>
        </div>
        <p className="shrink-0 pt-1 text-[1.2rem] font-bold tracking-[-0.01em] text-ivory">{formatPrice(service.price)}</p>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-hairline pt-4">
        <span className="inline-flex items-center gap-2 font-mono text-[12px] text-ash">
          <Clock3 aria-hidden="true" className="h-3.5 w-3.5 text-gold/80" />
          {formatDuration(service.duration)}
        </span>
        <Button
          variant="outline"
          size="sm"
          className="px-4"
          onClick={() => openBooking({ serviceId: service.id })}
          aria-label={`Book ${service.name}`}
        >
          <Plus className="h-4 w-4" />
          Book
        </Button>
      </div>
    </article>
  );
}

function CategoryTabs({
  active,
  onChange,
}: {
  active: ServiceCategoryId;
  onChange: (id: ServiceCategoryId) => void;
}) {
  const reduce = useReducedMotion();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef(new Map<ServiceCategoryId, HTMLButtonElement>());

  const select = (id: ServiceCategoryId, focus = false) => {
    onChange(id);
    const tab = tabRefs.current.get(id);
    const scroller = scrollerRef.current;
    if (tab && scroller && scroller.scrollWidth > scroller.clientWidth) {
      scroller.scrollTo({
        left: tab.offsetLeft - (scroller.clientWidth - tab.offsetWidth) / 2,
        behavior: reduce ? 'auto' : 'smooth',
      });
    }
    if (focus) tab?.focus({ preventScroll: true });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const ids = categories.map((category) => category.id);
    const index = ids.indexOf(active);
    let next: number;
    if (event.key === 'ArrowRight') next = (index + 1) % ids.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + ids.length) % ids.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = ids.length - 1;
    else return;
    event.preventDefault();
    select(ids[next], true);
  };

  return (
    <div
      ref={scrollerRef}
      className="no-scrollbar relative -mx-5 overflow-x-auto px-5 [mask-image:linear-gradient(90deg,transparent,#000_20px,#000_calc(100%_-_20px),transparent)] sm:mx-0 sm:px-0 sm:[mask-image:none]"
    >
      <div
        role="tablist"
        aria-label="Service categories"
        className="relative inline-flex min-w-max gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1"
      >
        {categories.map((category) => {
          const selected = category.id === active;
          return (
            <button
              key={category.id}
              ref={(el) => {
                if (el) tabRefs.current.set(category.id, el);
                else tabRefs.current.delete(category.id);
              }}
              type="button"
              role="tab"
              id={`services-tab-${category.id}`}
              aria-selected={selected}
              aria-controls="services-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => select(category.id)}
              onKeyDown={onKeyDown}
              className={cn(
                'relative h-11 rounded-full px-5 text-[13.5px] font-semibold transition-colors duration-300',
                selected ? 'text-obsidian' : 'text-ash hover:text-ivory',
              )}
            >
              {selected && (
                <motion.span
                  layoutId="services-tab-pill"
                  transition={SPRING_PILL}
                  className="absolute inset-0 rounded-full bg-foil shadow-[0_8px_22px_-10px_rgba(212,175,99,0.8),inset_0_1px_0_rgba(255,255,255,0.5)]"
                />
              )}
              <span className="relative">{category.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ServiceMenu() {
  const [active, setActive] = useState<ServiceCategoryId>(categories[0]?.id ?? 'haircuts');
  const visible = services.filter((service) => service.category === active);

  return (
    <section id="services" aria-labelledby="services-title" className="relative py-16 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          index="01"
          eyebrow="The Menu"
          id="services-title"
          title="Rituals, *by the minute.*"
          intro="Honest prices and exact timings. Tap + Book on anything and we will hold the chair for you."
        />

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-14">
          {featured && (
            <Reveal className="min-w-0 lg:sticky lg:top-28 lg:self-start">
              <FeaturedService service={featured} />
            </Reveal>
          )}

          <Reveal delay={0.1} className="min-w-0">
            <CategoryTabs active={active} onChange={setActive} />
            <div
              role="tabpanel"
              id="services-panel"
              aria-labelledby={`services-tab-${active}`}
              className="mt-6"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.ul key={active} variants={listVariants} initial="hidden" animate="show" exit="exit" className="grid grid-cols-1 gap-3">
                  {visible.map((service) => (
                    <motion.li key={service.id} variants={itemVariants}>
                      <ServiceCard service={service} />
                    </motion.li>
                  ))}
                </motion.ul>
              </AnimatePresence>
            </div>
            <p className="mt-6 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-ash/80">
              <span aria-hidden="true" className="h-px w-6 bg-gold/50" />
              All prices in {shopConfig.currency.symbol} · No booking fee
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
