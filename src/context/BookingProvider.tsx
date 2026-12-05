import { useCallback, useMemo, useReducer, type ReactNode } from 'react';
import { useOverlayHistory } from '../hooks/useOverlayHistory';
import { bookingReducer, initialDraft, type BookingPreset } from '../lib/bookingDraft';
import { BookingActionsContext, BookingStateContext } from './booking-context';

export function BookingProvider({ children }: { children: ReactNode }) {
  const [draft, dispatch] = useReducer(bookingReducer, initialDraft);
  // The Android / browser Back button closes the sheet instead of leaving the site.
  const { isOpen, open, close } = useOverlayHistory('crBookingSheet');

  const openBooking = useCallback(
    (preset?: BookingPreset) => {
      dispatch({ type: 'open', preset });
      open();
    },
    [open],
  );

  const actions = useMemo(() => ({ openBooking, closeBooking: close }), [openBooking, close]);
  const state = useMemo(() => ({ isOpen, draft, dispatch }), [isOpen, draft]);

  return (
    <BookingActionsContext value={actions}>
      <BookingStateContext value={state}>{children}</BookingStateContext>
    </BookingActionsContext>
  );
}
