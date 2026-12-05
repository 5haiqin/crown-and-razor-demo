import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useMemo } from 'react';
import { useBookingActions } from '../../hooks/useBooking';
import { useShopClock } from '../../hooks/useShopClock';
import { getNextAvailableSlot, relativeDayLabel } from '../../lib/slots';
import { Button } from '../ui/Button';
import { LiveDot } from '../ui/LiveDot';

/** Thumb-zone booking bar, mobile only. */
export function MobileBookingBar() {
  const { openBooking } = useBookingActions();
  const clock = useShopClock();
  const next = useMemo(() => getNextAvailableSlot(clock), [clock]);

  return (
    <motion.div
      initial={{ y: '110%' }}
      animate={{ y: 0 }}
      transition={{ delay: 1.35, type: 'spring', stiffness: 260, damping: 32 }}
      className="fixed inset-x-0 bottom-0 z-40 md:hidden"
    >
      <div className="glass border-t border-white/10 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-24px_48px_-24px_rgba(0,0,0,0.9)]">
        <div className="mx-auto flex max-w-md items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-ash">Next Slot</p>
            <p className="mt-1 flex items-center gap-2 truncate text-[15px] font-semibold text-ivory">
              <LiveDot live={Boolean(next)} />
              {next ? `${relativeDayLabel(next.day)} ${next.slot.label}` : 'Call to book'}
            </p>
          </div>
          <Button
            shine
            className="shrink-0 px-6"
            onClick={() =>
              openBooking(next ? { dateKey: next.day.key, slotMinutes: next.slot.minutes } : undefined)
            }
          >
            Book Now
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
