import { motion, useReducedMotion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useEffect } from 'react';
import { shopConfig, type Barber } from '../../data/shopConfig';
import { useBookingState } from '../../hooks/useBooking';
import { cn } from '../../lib/cn';
import { formatDuration, formatPrice, initialsOf } from '../../lib/format';
import { ANY_BARBER } from '../../lib/slots';
import { CrownMark } from '../ui/CrownMark';
import { SmartImage } from '../ui/SmartImage';
import { fieldLabel, focusWithin } from './styles';

interface MasterOption {
  id: string;
  title: string;
  subtitle: string;
  barber?: Barber;
}

const MASTER_OPTIONS: MasterOption[] = [
  { id: ANY_BARBER, title: 'First Available', subtitle: 'Fastest slot' },
  ...shopConfig.barbers.map((barber) => ({
    id: barber.id,
    title: barber.firstName,
    subtitle: barber.specialty,
    barber,
  })),
];

function MasterAvatar({ barber }: { barber?: Barber }) {
  if (!barber) {
    return (
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gold/40 bg-gold/10">
        <CrownMark className="h-5 w-5" />
      </span>
    );
  }
  return (
    <SmartImage
      src={barber.image}
      alt=""
      widths={[96, 160]}
      sizes="40px"
      wrapperClassName="h-10 w-10 shrink-0 rounded-full border border-white/10"
      style={{ objectPosition: barber.imagePosition ?? '50% 30%' }}
      fallback={
        <span className="bg-fallback absolute inset-0 grid place-items-center text-[12px] font-bold text-gold">
          {initialsOf(barber.name)}
        </span>
      }
    />
  );
}

export function StepServices() {
  const { draft, dispatch } = useBookingState();
  const reduce = useReducedMotion();
  const highlight = draft.highlightServiceId;

  // A service added from the menu is scrolled into view and briefly outlined in gold.
  useEffect(() => {
    if (!highlight) return;
    const id = window.setTimeout(() => {
      const el = document.getElementById(`booking-service-${highlight}`);
      const container = el?.closest<HTMLElement>('[data-sheet-scroll]');
      if (!el || !container) return;
      const top =
        el.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop;
      container.scrollTo({
        top: Math.max(0, top - container.clientHeight / 2 + el.offsetHeight / 2),
        behavior: reduce ? 'auto' : 'smooth',
      });
    }, 420);
    return () => window.clearTimeout(id);
  }, [highlight, reduce]);

  return (
    <div>
      <div role="radiogroup" aria-labelledby="booking-master-label">
        <p id="booking-master-label" className={fieldLabel}>
          Your master
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {MASTER_OPTIONS.map((option) => {
            const checked = draft.barberId === option.id;
            return (
              <motion.label
                key={option.id}
                whileTap={{ scale: 0.97 }}
                className={cn(
                  'relative flex min-h-[64px] cursor-pointer flex-col items-start gap-2.5 rounded-2xl border p-3 transition-colors duration-200 sm:flex-row sm:items-center sm:gap-3 sm:pr-7',
                  focusWithin,
                  checked ? 'border-gold/60 bg-gold/[0.08]' : 'border-white/[0.08] bg-white/[0.02] hover:border-white/20',
                )}
              >
                <input
                  type="radio"
                  name="booking-master"
                  value={option.id}
                  checked={checked}
                  onChange={() => dispatch({ type: 'selectBarber', barberId: option.id })}
                  className="sr-only"
                />
                <MasterAvatar barber={option.barber} />
                <span className="w-full min-w-0">
                  <span className="block truncate text-[14px] font-semibold text-ivory">{option.title}</span>
                  <span className="block truncate text-[11.5px] text-ash">{option.subtitle}</span>
                </span>
                {checked && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute right-2.5 top-2.5 grid h-4 w-4 place-items-center rounded-full bg-gold text-obsidian"
                  >
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </motion.span>
                )}
              </motion.label>
            );
          })}
        </div>
      </div>

      {shopConfig.categories.map((category) => {
        const items = shopConfig.services.filter((service) => service.category === category.id);
        if (items.length === 0) return null;
        return (
          <fieldset key={category.id} className="mt-8 min-w-0">
            <legend className={fieldLabel}>{category.label}</legend>
            <div className="mt-3 grid grid-cols-1 gap-2.5">
              {items.map((service) => {
                const checked = draft.serviceIds.includes(service.id);
                return (
                  <motion.label
                    key={service.id}
                    id={`booking-service-${service.id}`}
                    whileTap={{ scale: 0.98 }}
                    className={cn(
                      'relative flex min-h-[72px] cursor-pointer items-center gap-3.5 rounded-2xl border px-4 py-3.5 transition-colors duration-200',
                      focusWithin,
                      checked ? 'border-gold/60 bg-gold/[0.07]' : 'border-white/[0.08] bg-white/[0.02] hover:border-white/20',
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => dispatch({ type: 'toggleService', serviceId: service.id })}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={cn(
                        'grid h-6 w-6 shrink-0 place-items-center rounded-lg border transition-colors duration-200',
                        checked ? 'border-transparent bg-foil text-obsidian' : 'border-white/20',
                      )}
                    >
                      {checked && (
                        <motion.span initial={{ scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }}>
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        </motion.span>
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-[15px] font-semibold leading-snug text-ivory">{service.name}</span>
                        {service.badge && (
                          <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.14em] text-gold">
                            {service.badge}
                          </span>
                        )}
                      </span>
                      <span className="mt-1 block font-mono text-[11.5px] text-ash">
                        {formatDuration(service.duration)}
                        {service.includes && ` · ${service.includes.join(' + ')}`}
                      </span>
                    </span>
                    <span className="shrink-0 text-[15px] font-bold text-ivory">{formatPrice(service.price)}</span>
                    {highlight === service.id && (
                      <motion.span
                        aria-hidden="true"
                        initial={{ opacity: 1 }}
                        animate={{ opacity: 0 }}
                        transition={{ delay: 1.1, duration: 1.6 }}
                        className="pointer-events-none absolute -inset-px rounded-2xl ring-2 ring-gold shadow-[0_0_30px_-6px_rgba(212,175,99,0.7)]"
                      />
                    )}
                  </motion.label>
                );
              })}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
