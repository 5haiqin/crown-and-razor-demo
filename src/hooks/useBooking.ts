import { useContext } from 'react';
import { BookingActionsContext, BookingStateContext } from '../context/booking-context';

export function useBookingActions() {
  const context = useContext(BookingActionsContext);
  if (!context) throw new Error('useBookingActions must be used inside <BookingProvider>');
  return context;
}

export function useBookingState() {
  const context = useContext(BookingStateContext);
  if (!context) throw new Error('useBookingState must be used inside <BookingProvider>');
  return context;
}
