import { ArrowRight } from 'lucide-react';
import { shopConfig, type Barber } from '../../data/shopConfig';
import { useBookingActions } from '../../hooks/useBooking';
import { initialsOf } from '../../lib/format';
import { Button } from '../ui/Button';
import { GoldRing } from '../ui/GoldRing';
import { Reveal } from '../ui/Reveal';
import { SectionHeading } from '../ui/SectionHeading';
import { SmartImage } from '../ui/SmartImage';
import { TiltCard } from '../ui/TiltCard';

function PortraitFallback({ name }: { name: string }) {
  return (
    <div className="bg-fallback absolute inset-0 grid place-items-center">
      <span className="text-foil font-display text-[5.5rem] font-medium italic leading-none opacity-60">
        {initialsOf(name)}
      </span>
    </div>
  );
}

function BarberCard({ barber }: { barber: Barber }) {
  const { openBooking } = useBookingActions();
  return (
    <TiltCard className="h-full rounded-[26px]" max={8}>
      <article className="relative flex h-full flex-col overflow-hidden rounded-[26px] border border-white/10 bg-surface shadow-[0_34px_70px_-40px_rgba(0,0,0,0.95)]">
        <div className="relative aspect-[4/5]">
          <SmartImage
            src={barber.image}
            alt={`Portrait of ${barber.name}, ${barber.role}`}
            widths={[400, 640, 900]}
            sizes="(min-width: 1024px) 360px, 80vw"
            wrapperClassName="absolute inset-0"
            style={{ objectPosition: barber.imagePosition ?? '50% 30%' }}
            fallback={<PortraitFallback name={barber.name} />}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,11,13,0.45)_0%,transparent_26%,transparent_48%,rgba(20,20,24,0.75)_76%,#141418_100%)]"
          />
          <span className="absolute left-4 top-4 font-mono text-[10px] uppercase tracking-[0.3em] text-ivory/85">
            Chair {barber.chair}
          </span>
        </div>

        <div className="relative -mt-24 flex flex-1 flex-col px-5 pb-5 sm:px-6 sm:pb-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-gold">{barber.role}</p>
          <h3 className="mt-2 font-display text-[2.15rem] font-medium leading-none text-ivory">{barber.name}</h3>

          <div className="mb-5 mt-5 flex flex-1 items-center gap-4 border-y border-hairline py-4">
            <p className="flex items-baseline gap-1.5">
              <span className="text-foil font-display text-[2.6rem] font-semibold leading-none">
                {barber.experienceYears}
              </span>
              <span className="font-mono text-[10px] uppercase leading-tight tracking-[0.2em] text-ash">
                Yrs
                <br />
                Experience
              </span>
            </p>
            <span aria-hidden="true" className="h-10 w-px bg-hairline" />
            <ul aria-label="Signature work" className="flex min-w-0 flex-wrap gap-1.5">
              {barber.signatures.map((signature) => (
                <li
                  key={signature}
                  className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] leading-none text-ivory/80"
                >
                  {signature}
                </li>
              ))}
            </ul>
          </div>

          <Button
            variant="outline"
            className="mt-auto w-full"
            onClick={() => openBooking({ barberId: barber.id })}
          >
            Book with {barber.firstName}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
        <GoldRing className="opacity-80" />
      </article>

      <span
        className="pointer-events-none absolute right-4 top-4 rounded-full bg-foil px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-obsidian shadow-[0_12px_26px_-10px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.55)]"
        style={{ transform: 'translateZ(42px)' }}
      >
        {barber.specialty}
      </span>
    </TiltCard>
  );
}

export function Barbers() {
  return (
    <section id="barbers" aria-labelledby="barbers-title" className="relative py-16 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          index="03"
          eyebrow="The Masters"
          id="barbers-title"
          title="Meet the *master barbers.*"
          intro="Pick the hands you trust, or let us seat you with the first available master. Every chair, same standard."
        />
      </div>

      <ul
        aria-label="Master barbers"
        className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-px-5 px-5 pb-8 pt-6 sm:scroll-px-8 sm:px-8 lg:mx-auto lg:grid lg:max-w-6xl lg:grid-cols-3 lg:gap-6 lg:overflow-visible"
      >
        {shopConfig.barbers.map((barber, index) => (
          <li key={barber.id} className="w-[80vw] max-w-[340px] shrink-0 snap-center sm:snap-start lg:w-auto lg:max-w-none">
            <Reveal delay={index * 0.08} className="h-full">
              <BarberCard barber={barber} />
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
