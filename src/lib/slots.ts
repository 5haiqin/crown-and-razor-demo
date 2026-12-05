import { shopConfig, type WeekdayIndex } from '../data/shopConfig';
import { seededRng, weightedSample } from './random';
import {
  addDays,
  CLOSE_MINUTES,
  dayOfMonth,
  formatClock,
  isClosedDay,
  monthShort,
  parseTime,
  weekdayOf,
  weekdayShort,
  type ShopClock,
} from './time';

export type SlotPeriod = 'morning' | 'afternoon' | 'evening';
/** available · fast (filling) · booked · late (would end after closing) */
export type SlotStatus = 'available' | 'fast' | 'booked' | 'late';

export interface TimeSlot {
  minutes: number;
  label: string;
  period: SlotPeriod;
  status: SlotStatus;
}

export interface BookingDay {
  key: string;
  weekday: WeekdayIndex;
  weekdayShort: string;
  dayOfMonth: string;
  monthShort: string;
  isToday: boolean;
  isTomorrow: boolean;
  isClosed: boolean;
}

export const ANY_BARBER = 'any';

export const PERIODS: { id: SlotPeriod; label: string }[] = [
  { id: 'morning', label: 'Morning' },
  { id: 'afternoon', label: 'Afternoon' },
  { id: 'evening', label: 'Evening' },
];

interface SlotDefinition {
  minutes: number;
  period: SlotPeriod;
}

const SLOT_DEFINITIONS: SlotDefinition[] = PERIODS.flatMap(({ id }) =>
  shopConfig.booking.slots[id].map((time) => ({ minutes: parseTime(time), period: id })),
).sort((a, b) => a.minutes - b.minutes);

/** Evenings fill up first, which keeps the pre-booked pattern realistic. */
const DEMAND: Record<SlotPeriod, number> = { morning: 1, afternoon: 1.5, evening: 2.6 };

const LAST_SLOT = SLOT_DEFINITIONS.length ? SLOT_DEFINITIONS[SLOT_DEFINITIONS.length - 1].minutes : 0;

export const isBookable = (slot: TimeSlot) => slot.status === 'available' || slot.status === 'fast';

/**
 * Slots for one day. Booked / fast-filling slots are seeded by date (and
 * barber), so the same day always looks the same across visits.
 */
export function getSlotsForDay(
  dayKey: string,
  options: { clock: ShopClock; barberId?: string; durationMin?: number },
): TimeSlot[] {
  const { clock, barberId = ANY_BARBER, durationMin = 30 } = options;
  const rng = seededRng(`${dayKey}:${barberId}`);
  const indexes = SLOT_DEFINITIONS.map((_, i) => i);
  const demand = (i: number) => DEMAND[SLOT_DEFINITIONS[i].period];
  const booked = new Set(weightedSample(rng, indexes, demand, shopConfig.booking.bookedSlotsPerDay));
  const free = indexes.filter((i) => !booked.has(i));
  const fast = new Set(weightedSample(rng, free, demand, shopConfig.booking.fastFillingSlotsPerDay));
  const earliest = dayKey === clock.dateKey ? clock.minutes + shopConfig.booking.minLeadMinutes : -1;

  return SLOT_DEFINITIONS.flatMap((slot, i): TimeSlot[] => {
    if (slot.minutes < earliest) return [];
    const status: SlotStatus = booked.has(i)
      ? 'booked'
      : slot.minutes + durationMin > CLOSE_MINUTES
        ? 'late'
        : fast.has(i)
          ? 'fast'
          : 'available';
    return [{ minutes: slot.minutes, label: formatClock(slot.minutes), period: slot.period, status }];
  });
}

/** The next N open days (closed days are included so the strip reads honestly). */
export function getBookingDays(clock: ShopClock): BookingDay[] {
  const days: BookingDay[] = [];
  let openDays = 0;
  for (let offset = 0; openDays < shopConfig.booking.bookableDays && offset < 21; offset++) {
    const key = addDays(clock.dateKey, offset);
    const weekday = weekdayOf(key);
    const isClosed = isClosedDay(weekday);
    const nothingLeftToday = offset === 0 && clock.minutes + shopConfig.booking.minLeadMinutes > LAST_SLOT;
    if (nothingLeftToday && !isClosed) continue;
    days.push({
      key,
      weekday,
      weekdayShort: weekdayShort(key),
      dayOfMonth: dayOfMonth(key),
      monthShort: monthShort(key),
      isToday: offset === 0,
      isTomorrow: offset === 1,
      isClosed,
    });
    if (!isClosed) openDays++;
  }
  return days;
}

export function getNextAvailableSlot(clock: ShopClock): { day: BookingDay; slot: TimeSlot } | null {
  for (const day of getBookingDays(clock)) {
    if (day.isClosed) continue;
    const slot = getSlotsForDay(day.key, { clock }).find(isBookable);
    if (slot) return { day, slot };
  }
  return null;
}

export const relativeDayLabel = (day: BookingDay) =>
  day.isToday ? 'Today' : day.isTomorrow ? 'Tomorrow' : day.weekdayShort;
