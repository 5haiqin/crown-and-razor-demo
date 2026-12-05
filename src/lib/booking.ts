import { shopConfig } from '../data/shopConfig';
import { formatDuration, formatPhone, formatPrice } from './format';
import { formatClock, formatDateLong, shopTimeToDate } from './time';

export type PaymentPreference = 'studio' | 'upi';

export interface ConfirmedBooking {
  /** e.g. "CR-4821" (shown as "#CR-4821"). */
  id: string;
  name: string;
  /** 10 digits. */
  phone: string;
  services: { id: string; name: string; price: number; duration: number }[];
  barberName: string;
  barberAssigned: boolean;
  chair: string;
  dateKey: string;
  minutes: number;
  totalPrice: number;
  totalDuration: number;
  payment: PaymentPreference;
  createdAt: number;
}

export function generateBookingId(): string {
  return `${shopConfig.booking.bookingIdPrefix}-${Math.floor(1000 + Math.random() * 9000)}`;
}

export const paymentLabel = (payment: PaymentPreference) => (payment === 'upi' ? 'UPI QR' : 'Pay at Studio');

export function buildBookingMessage(booking: ConfirmedBooking): string {
  return [
    `Hi ${shopConfig.brand.name}! Please confirm my booking.`,
    '',
    `*Booking ID:* #${booking.id}`,
    `*Name:* ${booking.name}`,
    `*Mobile:* ${shopConfig.contact.customerCountryCode} ${formatPhone(booking.phone)}`,
    `*Services:* ${booking.services.map((s) => s.name).join(', ')}`,
    `*Master:* ${booking.barberName}`,
    `*When:* ${formatDateLong(booking.dateKey)} • ${formatClock(booking.minutes)}`,
    `*Duration:* ${formatDuration(booking.totalDuration)}`,
    `*Total:* ${formatPrice(booking.totalPrice)} (${paymentLabel(booking.payment)})`,
  ].join('\n');
}

export const whatsappUrl = (message: string) =>
  `https://wa.me/${shopConfig.contact.whatsapp}?text=${encodeURIComponent(message)}`;

const icsStamp = (date: Date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const icsEscape = (text: string) =>
  text.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');

export function buildIcs(booking: ConfirmedBooking): string {
  const { address, brand } = shopConfig;
  const start = shopTimeToDate(booking.dateKey, booking.minutes);
  const end = new Date(start.getTime() + booking.totalDuration * 60_000);
  const location = [address.line1, address.line2, address.city, `${address.state} ${address.pincode}`].join(', ');
  const details = [
    `Booking #${booking.id}`,
    `Master: ${booking.barberName}`,
    `Total: ${formatPrice(booking.totalPrice)} (${paymentLabel(booking.payment)})`,
  ].join('\n');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Crown and Razor//Booking//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${booking.id}-${booking.createdAt}@booking`,
    `DTSTAMP:${icsStamp(new Date())}`,
    `DTSTART:${icsStamp(start)}`,
    `DTEND:${icsStamp(end)}`,
    `SUMMARY:${icsEscape(`${brand.name}: ${booking.services.map((s) => s.name).join(' + ')}`)}`,
    `LOCATION:${icsEscape(location)}`,
    `DESCRIPTION:${icsEscape(details)}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT1H',
    'ACTION:DISPLAY',
    `DESCRIPTION:${icsEscape(`${brand.name} appointment in 1 hour`)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadIcs(booking: ConfirmedBooking): void {
  const blob = new Blob([buildIcs(booking)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `booking-${booking.id}.ics`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}
