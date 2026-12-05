import { createContext, type Dispatch } from 'react';
import type { BookingAction, BookingDraft, BookingPreset } from '../lib/bookingDraft';

export interface BookingActions {
  openBooking: (preset?: BookingPreset) => void;
  closeBooking: () => void;
}

export interface BookingState {
  isOpen: boolean;
  draft: BookingDraft;
  dispatch: Dispatch<BookingAction>;
}

/** Stable actions: sections that only open the sheet never re-render on draft changes. */
export const BookingActionsContext = createContext<BookingActions | null>(null);
export const BookingStateContext = createContext<BookingState | null>(null);
