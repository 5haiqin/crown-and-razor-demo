import { useMotionValueEvent, useScroll } from 'framer-motion';
import { Phone } from 'lucide-react';
import { useState } from 'react';
import { shopConfig } from '../../data/shopConfig';
import { useBookingActions } from '../../hooks/useBooking';
import { cn } from '../../lib/cn';
import { BrandName } from '../ui/BrandName';
import { Button } from '../ui/Button';
import { CrownMark } from '../ui/CrownMark';

const NAV = [
  { href: '#services', label: 'Menu' },
  { href: '#lookbook', label: 'Lookbook' },
  { href: '#barbers', label: 'Masters' },
  { href: '#reviews', label: 'Reviews' },
  { href: '#visit', label: 'Visit' },
];

export function TopBar() {
  const { openBooking } = useBookingActions();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);

  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 24));

  return (
    <header className="fixed inset-x-0 top-0 z-40 pt-[env(safe-area-inset-top)]">
      <div
        className={cn(
          'border-b backdrop-blur-xl backdrop-saturate-150 transition-[background-color,border-color] duration-500',
          scrolled ? 'border-white/[0.07] bg-obsidian/75' : 'border-transparent bg-obsidian/20',
        )}
      >
        <nav aria-label="Primary" className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-8">
          <a href="#top" className="flex min-h-11 items-center gap-2.5" aria-label={`${shopConfig.brand.name}, back to top`}>
            <CrownMark className="h-7 w-7 shrink-0" />
            <span className="leading-none">
              <BrandName className="block font-display text-[15px] font-semibold uppercase tracking-[0.13em] text-ivory" />
              <span className="mt-1 block font-mono text-[8.5px] uppercase tracking-[0.28em] text-ash">
                {shopConfig.brand.descriptor}
              </span>
            </span>
          </a>

          <ul className="hidden items-center gap-8 lg:flex">
            {NAV.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="inline-flex h-11 items-center text-[13px] font-medium text-ash transition-colors duration-300 hover:text-ivory"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <a
              href={`tel:${shopConfig.contact.phoneDial}`}
              aria-label={`Call ${shopConfig.brand.name}`}
              className="glass-soft grid h-11 w-11 place-items-center rounded-full border border-white/12 text-ivory transition-colors hover:border-gold/50 hover:text-gold"
            >
              <Phone className="h-[17px] w-[17px]" />
            </a>
            <Button size="sm" className="px-5" onClick={() => openBooking()}>
              Book
            </Button>
          </div>
        </nav>
      </div>
    </header>
  );
}
