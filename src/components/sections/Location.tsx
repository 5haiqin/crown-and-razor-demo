import { ArrowUpRight, Navigation, Phone } from 'lucide-react';
import { shopConfig, type WeekdayIndex } from '../../data/shopConfig';
import { useShopClock } from '../../hooks/useShopClock';
import { cn } from '../../lib/cn';
import { CLOSE_MINUTES, formatClock, getShopStatus, isClosedDay, OPEN_MINUTES, weekdayName } from '../../lib/time';
import { WhatsAppIcon } from '../ui/BrandIcons';
import { ButtonLink } from '../ui/Button';
import { LiveDot } from '../ui/LiveDot';
import { Reveal } from '../ui/Reveal';
import { SectionHeading } from '../ui/SectionHeading';
import { StylizedMap } from './StylizedMap';

const WEEK: WeekdayIndex[] = [1, 2, 3, 4, 5, 6, 0];
const HOURS_LABEL = `${formatClock(OPEN_MINUTES, true)} – ${formatClock(CLOSE_MINUTES, true)}`;

export function Location() {
  const clock = useShopClock();
  const status = getShopStatus(clock);
  const { address, contact } = shopConfig;
  const whatsapp = `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(contact.whatsappGreeting)}`;

  return (
    <section id="visit" aria-labelledby="visit-title" className="relative py-16 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          index="06"
          eyebrow="Visit the Studio"
          id="visit-title"
          title="Find your *chair.*"
          intro={`${address.line1}, ${address.line2}, ${address.city}. Arrive at your slot time and your chair is ready.`}
        />

        <Reveal className="mt-12">
          <div className="overflow-hidden rounded-[28px] border border-white/10 bg-surface lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
            <a
              href={address.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open the studio location in Google Maps"
              className="group relative block aspect-[4/3] lg:aspect-auto lg:min-h-[520px]"
            >
              <StylizedMap />
              <span className="absolute bottom-4 right-4 inline-flex h-10 items-center gap-1.5 rounded-full border border-white/12 bg-obsidian/75 px-4 text-[12.5px] font-semibold text-ivory transition-colors group-hover:border-gold/60 group-hover:text-gold">
                Tap to open in Maps
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
              </span>
            </a>

            <div className="p-6 sm:p-8 lg:p-10">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[12.5px] font-medium text-ivory/90">
                <LiveDot live={status.isOpen} />
                {status.label}
              </p>

              <p className="mt-7 font-mono text-[10px] uppercase tracking-[0.28em] text-gold/85">Address</p>
              <address className="mt-2.5 not-italic">
                <span className="block font-display text-[1.7rem] font-medium leading-[1.1] text-ivory">{address.line1}</span>
                <span className="mt-1.5 block text-[14.5px] leading-relaxed text-ash">
                  {address.line2}, {address.city}, {address.state} – {address.pincode}
                </span>
              </address>

              <p className="mt-7 font-mono text-[10px] uppercase tracking-[0.28em] text-gold/85">Studio Hours</p>
              <ul className="mt-3 divide-y divide-hairline rounded-2xl border border-hairline">
                {WEEK.map((day) => {
                  const today = day === clock.weekday;
                  const closed = isClosedDay(day);
                  return (
                    <li
                      key={day}
                      className={cn(
                        'flex items-center justify-between gap-3 px-4 py-2.5 text-[13.5px]',
                        today && 'bg-gold/[0.07]',
                      )}
                    >
                      <span className={cn('flex items-center gap-2', today ? 'font-semibold text-ivory' : 'text-ash')}>
                        {weekdayName(day)}
                        {today && (
                          <span className="rounded-full bg-gold/15 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-gold">
                            Today
                          </span>
                        )}
                      </span>
                      <span
                        className={cn(
                          'whitespace-nowrap font-mono text-[12px]',
                          closed ? 'text-ash/60' : today ? 'text-ivory' : 'text-ivory/75',
                        )}
                      >
                        {closed ? 'Closed' : HOURS_LABEL}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <ButtonLink href={`tel:${contact.phoneDial}`}>
                  <Phone className="h-4 w-4" />
                  Call Studio
                </ButtonLink>
                <ButtonLink href={whatsapp} target="_blank" rel="noopener noreferrer" variant="glass">
                  <WhatsAppIcon className="h-4 w-4" />
                  WhatsApp Us
                </ButtonLink>
                <ButtonLink
                  href={address.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="outline"
                  className="sm:col-span-2"
                >
                  <Navigation className="h-4 w-4" />
                  Open in Google Maps
                </ButtonLink>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
