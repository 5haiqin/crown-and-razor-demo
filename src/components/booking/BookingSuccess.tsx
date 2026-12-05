import { motion } from 'framer-motion';
import { CalendarPlus, Check } from 'lucide-react';
import { downloadIcs, type ConfirmedBooking } from '../../lib/booking';
import { EASE_LUXE } from '../../lib/motion';
import { formatClock, formatDateLabel } from '../../lib/time';
import { Button } from '../ui/Button';
import { BookingPass } from './BookingPass';
import { CelebrationBurst } from './CelebrationBurst';

export function BookingSuccess({ booking }: { booking: ConfirmedBooking }) {
  const firstName = booking.name.split(' ')[0];

  return (
    <div className="relative pt-1">
      <div className="relative mx-auto grid h-16 w-16 place-items-center">
        <CelebrationBurst seed={booking.id} />
        <motion.span
          initial={{ scale: 0, rotate: -40 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 16, delay: 0.08 }}
          className="relative grid h-16 w-16 place-items-center rounded-full bg-foil text-obsidian shadow-[0_0_0_8px_rgba(212,175,99,0.12),0_18px_40px_-12px_rgba(212,175,99,0.75)]"
        >
          <Check className="h-7 w-7" strokeWidth={2.75} />
        </motion.span>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.7, ease: EASE_LUXE }}
        className="mt-5 text-center"
      >
        <p className="font-mono text-[10.5px] uppercase tracking-[0.3em] text-gold">Booking Confirmed</p>
        <p className="display-em mt-3 font-display text-[2.35rem] font-medium leading-[0.98] text-ivory">
          See you soon, <em>{firstName}.</em>
        </p>
        <p className="mx-auto mt-3 max-w-[19rem] text-balance text-[14px] leading-relaxed text-ash">
          Your chair is reserved for {formatDateLabel(booking.dateKey)} at {formatClock(booking.minutes)}.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 46, rotateX: 28 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ delay: 0.3, duration: 1, ease: EASE_LUXE }}
        className="mt-8 [perspective:1100px]"
      >
        <BookingPass booking={booking} />
      </motion.div>

      <div className="mt-8 flex justify-center">
        <Button variant="ghost" className="text-gold" onClick={() => downloadIcs(booking)}>
          <CalendarPlus className="h-4 w-4" />
          Add to Calendar
        </Button>
      </div>
    </div>
  );
}
