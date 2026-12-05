import { generateBookingId, type ConfirmedBooking } from './booking';
import type { BookingDraft } from './bookingDraft';
import { assignFirstAvailable, getBarber, summarizeServices } from './catalog';
import { isValidIndianMobile } from './format';
import { ANY_BARBER, getSlotsForDay, isBookable, type TimeSlot } from './slots';
import { isClosedDay, weekdayOf, type ShopClock } from './time';

export const isNameValid = (name: string) => name.trim().length >= 2;

export const isDetailsValid = (draft: BookingDraft) => isNameValid(draft.name) && isValidIndianMobile(draft.phone);

/** The slot currently picked in the draft, re-evaluated against the live clock. */
export function findSelectedSlot(draft: BookingDraft, clock: ShopClock): TimeSlot | null {
  const { dateKey, slotMinutes } = draft;
  if (!dateKey || slotMinutes === null) return null;
  if (dateKey < clock.dateKey || isClosedDay(weekdayOf(dateKey))) return null;
  const duration = summarizeServices(draft.serviceIds).duration || 30;
  return (
    getSlotsForDay(dateKey, { clock, barberId: draft.barberId, durationMin: duration }).find(
      (slot) => slot.minutes === slotMinutes,
    ) ?? null
  );
}

export function isScheduleValid(draft: BookingDraft, clock: ShopClock): boolean {
  const slot = findSelectedSlot(draft, clock);
  return slot !== null && isBookable(slot);
}

/** Turns a completed draft into a confirmed booking (frontend only: nothing is sent anywhere). */
export function createBooking(draft: BookingDraft): ConfirmedBooking | null {
  const { dateKey, slotMinutes } = draft;
  if (!dateKey || slotMinutes === null) return null;
  const summary = summarizeServices(draft.serviceIds);
  if (summary.count === 0) return null;
  const chosen = draft.barberId === ANY_BARBER ? undefined : getBarber(draft.barberId);
  const barber = chosen ?? assignFirstAvailable(dateKey, slotMinutes);
  return {
    id: generateBookingId(),
    name: draft.name.trim().replace(/\s+/g, ' '),
    phone: draft.phone,
    services: summary.list.map(({ id, name, price, duration }) => ({ id, name, price, duration })),
    barberName: barber.name,
    barberAssigned: !chosen,
    chair: barber.chair,
    dateKey,
    minutes: slotMinutes,
    totalPrice: summary.price,
    totalDuration: summary.duration,
    payment: draft.payment,
    createdAt: Date.now(),
  };
}
