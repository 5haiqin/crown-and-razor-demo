import type { ConfirmedBooking, PaymentPreference } from './booking';
import { ANY_BARBER } from './slots';

export type BookingStep = 1 | 2 | 3 | 4;

export interface BookingDraft {
  step: BookingStep;
  /** Slide direction for step transitions. */
  direction: 1 | -1;
  serviceIds: string[];
  barberId: string;
  dateKey: string | null;
  slotMinutes: number | null;
  name: string;
  phone: string;
  payment: PaymentPreference;
  confirmed: ConfirmedBooking | null;
  /** Service that was just added from the menu (briefly highlighted). */
  highlightServiceId: string | null;
}

export interface BookingPreset {
  serviceId?: string;
  barberId?: string;
  dateKey?: string;
  slotMinutes?: number;
}

export type BookingAction =
  | { type: 'open'; preset?: BookingPreset }
  | { type: 'toggleService'; serviceId: string }
  | { type: 'selectBarber'; barberId: string }
  | { type: 'selectDate'; dateKey: string }
  | { type: 'selectSlot'; minutes: number | null }
  | { type: 'setName'; name: string }
  | { type: 'setPhone'; phone: string }
  | { type: 'setPayment'; payment: PaymentPreference }
  | { type: 'goTo'; step: BookingStep }
  | { type: 'confirm'; booking: ConfirmedBooking }
  | { type: 'reset' };

export const initialDraft: BookingDraft = {
  step: 1,
  direction: 1,
  serviceIds: [],
  barberId: ANY_BARBER,
  dateKey: null,
  slotMinutes: null,
  name: '',
  phone: '',
  payment: 'studio',
  confirmed: null,
  highlightServiceId: null,
};

/** A fresh draft that remembers the guest's name and number. */
const freshDraft = (state: BookingDraft): BookingDraft => ({ ...initialDraft, name: state.name, phone: state.phone });

export function bookingReducer(state: BookingDraft, action: BookingAction): BookingDraft {
  switch (action.type) {
    case 'open': {
      let next: BookingDraft = state.step === 4 ? freshDraft(state) : { ...state, highlightServiceId: null };
      const preset = action.preset;
      if (!preset) return next;
      if (preset.serviceId) {
        const serviceIds = next.serviceIds.includes(preset.serviceId)
          ? next.serviceIds
          : [...next.serviceIds, preset.serviceId];
        next = { ...next, serviceIds, highlightServiceId: preset.serviceId, step: 1, direction: -1 };
      }
      if (preset.barberId) next = { ...next, barberId: preset.barberId, step: 1, direction: -1 };
      if (preset.dateKey) {
        next = { ...next, dateKey: preset.dateKey, slotMinutes: preset.slotMinutes ?? null };
      }
      return next;
    }
    case 'toggleService': {
      const selected = state.serviceIds.includes(action.serviceId);
      return {
        ...state,
        serviceIds: selected
          ? state.serviceIds.filter((id) => id !== action.serviceId)
          : [...state.serviceIds, action.serviceId],
        highlightServiceId: null,
      };
    }
    case 'selectBarber':
      return { ...state, barberId: action.barberId };
    case 'selectDate':
      return {
        ...state,
        dateKey: action.dateKey,
        slotMinutes: state.dateKey === action.dateKey ? state.slotMinutes : null,
      };
    case 'selectSlot':
      return { ...state, slotMinutes: action.minutes };
    case 'setName':
      return { ...state, name: action.name };
    case 'setPhone':
      return { ...state, phone: action.phone };
    case 'setPayment':
      return { ...state, payment: action.payment };
    case 'goTo':
      return { ...state, step: action.step, direction: action.step >= state.step ? 1 : -1 };
    case 'confirm':
      return { ...state, step: 4, direction: 1, confirmed: action.booking };
    case 'reset':
      return { ...freshDraft(state), direction: -1 };
  }
}
