import { AnimatePresence, motion } from 'framer-motion';
import { CalendarCheck, Info, Moon, Sun, Sunrise } from 'lucide-react';
import { useEffect, useMemo, useRef, type ComponentType } from 'react';
import { useBookingState } from '../../hooks/useBooking';
import { useShopClock } from '../../hooks/useShopClock';
import { getBarber, summarizeServices } from '../../lib/catalog';
import { cn } from '../../lib/cn';
import { formatDuration } from '../../lib/format';
import { SPRING_PILL } from '../../lib/motion';
import {
  ANY_BARBER,
  getBookingDays,
  getSlotsForDay,
  isBookable,
  PERIODS,
  type SlotPeriod,
  type SlotStatus,
} from '../../lib/slots';
import { formatClock, formatDateLabel } from '../../lib/time';
import { Button } from '../ui/Button';
import { fieldLabel, focusWithin } from './styles';

const PERIOD_ICONS: Record<SlotPeriod, ComponentType<{ className?: string }>> = {
  morning: Sunrise,
  afternoon: Sun,
  evening: Moon,
};

const STATUS_LABEL: Partial<Record<SlotStatus, string>> = {
  fast: 'Fast filling',
  booked: 'Booked',
  late: 'Ends late',
};

export function StepSchedule() {
  const { draft, dispatch } = useBookingState();
  const clock = useShopClock();
  const days = useMemo(() => getBookingDays(clock), [clock]);
  const { duration } = summarizeServices(draft.serviceIds);
  const length = duration || 30;
  const barber = draft.barberId === ANY_BARBER ? undefined : getBarber(draft.barberId);
  const selectedDay = days.find((day) => day.key === draft.dateKey && !day.isClosed) ?? null;
  const slots = useMemo(
    () => (selectedDay ? getSlotsForDay(selectedDay.key, { clock, barberId: draft.barberId, durationMin: length }) : []),
    [selectedDay, clock, draft.barberId, length],
  );
  const selectedSlot = slots.find((slot) => slot.minutes === draft.slotMinutes && isBookable(slot)) ?? null;
  // A pre-picked time can become unavailable (different master, longer ritual, time passed).
  const notice =
    selectedDay && draft.slotMinutes !== null && !selectedSlot
      ? `${formatClock(draft.slotMinutes)} is not available for this booking. Please choose another time.`
      : null;
  const dateScroller = useRef<HTMLDivElement>(null);

  // Start on the first open day when nothing (or an expired day) is selected.
  useEffect(() => {
    if (selectedDay) return;
    const firstOpen = days.find((day) => !day.isClosed);
    if (firstOpen) dispatch({ type: 'selectDate', dateKey: firstOpen.key });
  }, [selectedDay, days, dispatch]);

  // Keep the chosen date chip visible in the horizontal strip.
  useEffect(() => {
    const scroller = dateScroller.current;
    const chip = scroller?.querySelector<HTMLElement>('[data-checked="true"]');
    if (!scroller || !chip) return;
    const overflowRight = chip.offsetLeft + chip.offsetWidth - (scroller.scrollLeft + scroller.clientWidth);
    if (overflowRight > 0 || chip.offsetLeft < scroller.scrollLeft) {
      scroller.scrollLeft = chip.offsetLeft - (scroller.clientWidth - chip.offsetWidth) / 2;
    }
  }, [selectedDay]);

  const openCount = slots.filter(isBookable).length;

  return (
    <div>
      <div role="radiogroup" aria-labelledby="booking-date-label">
        <p id="booking-date-label" className={fieldLabel}>
          Date
        </p>
        <motion.div
          ref={dateScroller}
          layoutScroll
          className="no-scrollbar relative -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-7 sm:px-7"
        >
          {days.map((day) => {
            const checked = day.key === selectedDay?.key;
            return (
              <motion.label
                key={day.key}
                data-checked={checked}
                whileTap={day.isClosed ? undefined : { scale: 0.95 }}
                className={cn(
                  'relative flex h-[84px] w-[66px] shrink-0 flex-col items-center justify-center rounded-2xl border text-center transition-colors duration-200',
                  focusWithin,
                  day.isClosed
                    ? 'cursor-not-allowed border-white/[0.04] text-ash/35'
                    : checked
                      ? 'cursor-pointer border-transparent text-obsidian'
                      : 'cursor-pointer border-white/10 bg-white/[0.02] text-ivory hover:border-gold/40',
                )}
              >
                <input
                  type="radio"
                  name="booking-date"
                  value={day.key}
                  checked={checked}
                  disabled={day.isClosed}
                  onChange={() => dispatch({ type: 'selectDate', dateKey: day.key })}
                  className="sr-only"
                />
                {checked && (
                  <motion.span
                    layoutId="booking-date-pill"
                    transition={SPRING_PILL}
                    className="absolute inset-0 rounded-2xl bg-foil shadow-[0_10px_26px_-12px_rgba(212,175,99,0.85),inset_0_1px_0_rgba(255,255,255,0.5)]"
                  />
                )}
                <span
                  className={cn(
                    'relative font-mono text-[10px] uppercase tracking-[0.14em]',
                    checked ? 'text-obsidian/70' : day.isClosed ? '' : 'text-ash',
                  )}
                >
                  {day.isToday ? 'Today' : day.weekdayShort}
                </span>
                <span className="relative mt-1 font-display text-[1.8rem] font-semibold leading-none">{day.dayOfMonth}</span>
                <span className={cn('relative mt-1 text-[10.5px] font-medium', checked ? 'text-obsidian/70' : '')}>
                  {day.isClosed ? 'Closed' : day.monthShort}
                </span>
              </motion.label>
            );
          })}
        </motion.div>
      </div>

      <div aria-live="polite">
        <AnimatePresence initial={false}>
          {notice && (
            <motion.p
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#EBA65E]/30 bg-[#EBA65E]/[0.07] px-3.5 py-3 text-[12.5px] leading-relaxed text-ivory/85"
            >
              <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#EBA65E]" />
              {notice}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {selectedDay && openCount === 0 && (
        <p className="mt-7 rounded-2xl border border-white/[0.08] bg-white/[0.02] px-4 py-5 text-center text-[13.5px] text-ash">
          Fully booked on {formatDateLabel(selectedDay.key)}. Please try another day.
        </p>
      )}

      {PERIODS.map(({ id, label }) => {
        const group = slots.filter((slot) => slot.period === id);
        if (group.length === 0) return null;
        const Icon = PERIOD_ICONS[id];
        const labelId = `booking-period-${id}`;
        return (
          <div key={id} role="radiogroup" aria-labelledby={labelId} className="mt-7">
            <div className="flex items-center justify-between">
              <p id={labelId} className={cn(fieldLabel, 'flex items-center gap-2')}>
                <Icon className="h-3.5 w-3.5 text-gold/80" />
                {label}
              </p>
              <span className="font-mono text-[10.5px] text-ash/70">{group.filter(isBookable).length} open</span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {group.map((slot) => {
                const bookable = isBookable(slot);
                const checked = bookable && slot.minutes === draft.slotMinutes;
                const status = STATUS_LABEL[slot.status];
                return (
                  <motion.label
                    key={slot.minutes}
                    whileTap={bookable ? { scale: 0.96 } : undefined}
                    className={cn(
                      'relative flex h-[52px] flex-col items-center justify-center rounded-xl border text-center transition-colors duration-200',
                      focusWithin,
                      !bookable
                        ? 'cursor-not-allowed border-white/[0.05]'
                        : checked
                          ? 'cursor-pointer border-transparent'
                          : 'cursor-pointer border-white/10 bg-white/[0.03] hover:border-gold/50',
                    )}
                  >
                    <input
                      type="radio"
                      name="booking-slot"
                      value={slot.minutes}
                      checked={checked}
                      disabled={!bookable}
                      onChange={() => dispatch({ type: 'selectSlot', minutes: slot.minutes })}
                      className="sr-only"
                    />
                    {checked && (
                      <motion.span
                        layoutId="booking-slot-pill"
                        transition={SPRING_PILL}
                        className="absolute inset-0 rounded-xl bg-foil shadow-[0_10px_24px_-12px_rgba(212,175,99,0.85),inset_0_1px_0_rgba(255,255,255,0.5)]"
                      />
                    )}
                    <span
                      className={cn(
                        'relative font-mono text-[13.5px] font-semibold',
                        checked ? 'text-obsidian' : bookable ? 'text-ivory' : 'text-ash/40 line-through decoration-white/25',
                      )}
                    >
                      {slot.label}
                    </span>
                    {status && (
                      <span
                        className={cn(
                          'relative mt-0.5 text-[8.5px] font-bold uppercase tracking-[0.14em]',
                          checked ? 'text-obsidian/70' : slot.status === 'fast' ? 'text-[#EBA65E]' : 'text-ash/45',
                        )}
                      >
                        {status}
                      </span>
                    )}
                  </motion.label>
                );
              })}
            </div>
          </div>
        );
      })}

      {barber && (
        <div className="mt-7 flex items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.02] py-2 pl-4 pr-2">
          <p className="text-[12.5px] leading-snug text-ash">
            Showing <span className="text-ivory">{barber.firstName}</span>&rsquo;s chair only.
          </p>
          <Button
            variant="ghost"
            size="sm"
            className="shrink-0 text-gold"
            onClick={() => dispatch({ type: 'selectBarber', barberId: ANY_BARBER })}
          >
            Any master
          </Button>
        </div>
      )}

      <AnimatePresence initial={false}>
        {selectedDay && selectedSlot && (
          <motion.div
            key="selection"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-7 flex items-center gap-3.5 rounded-2xl border border-gold/30 bg-gold/[0.06] p-4"
          >
            <CalendarCheck aria-hidden="true" className="h-5 w-5 shrink-0 text-gold" />
            <div className="min-w-0">
              <p className="text-[14px] font-semibold text-ivory">
                {formatDateLabel(selectedDay.key)} ·{' '}
                <span className="font-mono">
                  {formatClock(selectedSlot.minutes)} – {formatClock(selectedSlot.minutes + length)}
                </span>
              </p>
              <p className="mt-0.5 text-[12.5px] text-ash">
                {barber ? `With ${barber.name}` : 'With the first available master'} · {formatDuration(length)}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
