import { MotionConfig } from 'framer-motion';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Footer } from './components/layout/Footer';
import { MobileBookingBar } from './components/layout/MobileBookingBar';
import { TopBar } from './components/layout/TopBar';
import { AuthorityStrip } from './components/sections/AuthorityStrip';
import { Barbers } from './components/sections/Barbers';
import { Hero } from './components/sections/Hero';
import { Location } from './components/sections/Location';
import { Lookbook } from './components/sections/Lookbook';
import { Marquee } from './components/sections/Marquee';
import { Reviews } from './components/sections/Reviews';
import { ServiceMenu } from './components/sections/ServiceMenu';
import { WhySwitch } from './components/sections/WhySwitch';
import { BookingProvider } from './context/BookingProvider';
import { useBookingState } from './hooks/useBooking';

const loadBookingSheet = () => import('./components/booking/BookingSheet');
const BookingSheet = lazy(loadBookingSheet);

/** Mounts the (code-split) booking sheet the first time it is opened. */
function BookingSheetGate() {
  const { isOpen } = useBookingState();
  const [mounted, setMounted] = useState(false);

  if (isOpen && !mounted) setMounted(true);

  // Prefetch the booking chunk while the visitor is still reading the hero.
  useEffect(() => {
    const prefetch = () => void loadBookingSheet();
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(prefetch, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = globalThis.setTimeout(prefetch, 2500);
    return () => globalThis.clearTimeout(id);
  }, []);

  if (!mounted) return null;
  return (
    <Suspense fallback={null}>
      <BookingSheet />
    </Suspense>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BookingProvider>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ivory focus:px-5 focus:py-3 focus:text-[14px] focus:font-semibold focus:text-obsidian"
        >
          Skip to content
        </a>
        <TopBar />
        <main id="main">
          <Hero />
          <AuthorityStrip />
          <Marquee />
          <ServiceMenu />
          <Lookbook />
          <Barbers />
          <WhySwitch />
          <Reviews />
          <Location />
        </main>
        <Footer />
        <MobileBookingBar />
        <BookingSheetGate />
        <div className="film-grain" aria-hidden="true" />
      </BookingProvider>
    </MotionConfig>
  );
}
