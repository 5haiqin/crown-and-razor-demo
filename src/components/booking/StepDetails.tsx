import { AnimatePresence, motion } from 'framer-motion';
import { Check, QrCode, Store } from 'lucide-react';
import { useRef, type ComponentType } from 'react';
import { shopConfig } from '../../data/shopConfig';
import { useBookingState } from '../../hooks/useBooking';
import type { PaymentPreference } from '../../lib/booking';
import { getBarber, summarizeServices } from '../../lib/catalog';
import { cn } from '../../lib/cn';
import { isNameValid } from '../../lib/createBooking';
import { formatDuration, formatPhone, formatPrice, isValidIndianMobile, sanitizeIndianMobile } from '../../lib/format';
import { ANY_BARBER } from '../../lib/slots';
import { formatClock, formatDateLabel } from '../../lib/time';
import { CrownMark } from '../ui/CrownMark';
import { QrPattern } from '../ui/QrPattern';
import { SmartImage } from '../ui/SmartImage';
import { fieldLabel, focusWithin } from './styles';

export const DETAILS_FORM_ID = 'booking-details-form';

interface PaymentOption {
  value: PaymentPreference;
  title: string;
  detail: string;
  badge?: string;
  icon: ComponentType<{ className?: string }>;
}

const PAYMENT_OPTIONS: PaymentOption[] = [
  { value: 'studio', title: 'Pay at Studio', detail: 'Pay after your service. Cash, card or UPI.', badge: '₹0 Now', icon: Store },
  { value: 'upi', title: 'Preview UPI QR', detail: 'See the scan-to-pay code for this booking.', icon: QrCode },
];

const inputBase =
  'w-full rounded-2xl border bg-white/[0.03] text-[16px] text-ivory outline-none transition-[border-color,background-color,box-shadow] duration-200 placeholder:text-ash/45 focus:bg-white/[0.05] focus-visible:outline-none';

function UpiPreview({ amount }: { amount: number }) {
  const { upiId, upiQrImage } = shopConfig.booking;
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3 }}
      className="mt-3 flex items-center gap-4 rounded-2xl border border-gold/25 bg-[linear-gradient(135deg,rgba(212,175,99,0.1),rgba(212,175,99,0.02))] p-4"
    >
      <div className="relative shrink-0 rounded-xl bg-ivory p-2 shadow-[0_12px_30px_-12px_rgba(212,175,99,0.6)]">
        {upiQrImage ? (
          <SmartImage src={upiQrImage} alt={`UPI QR code for ${upiId}`} wrapperClassName="h-24 w-24" className="object-contain" />
        ) : (
          <>
            <QrPattern seed={`${upiId}:${amount}`} className="h-24 w-24 text-obsidian" />
            <span className="absolute left-1/2 top-1/2 grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-md bg-obsidian">
              <CrownMark className="h-4 w-4" />
            </span>
            <span className="sr-only">Sample UPI QR code preview</span>
          </>
        )}
      </div>
      <div className="min-w-0">
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-gold">UPI · Scan to pay</p>
        <p className="mt-1 text-[1.5rem] font-extrabold leading-none text-ivory">{formatPrice(amount)}</p>
        <p className="mt-1.5 truncate font-mono text-[12px] text-ash">{upiId}</p>
        <p className="mt-2 text-[11.5px] leading-snug text-ash/80">
          Preview only. Nothing is charged now, and you can still pay at the studio.
        </p>
      </div>
    </motion.div>
  );
}

interface StepDetailsProps {
  showErrors: boolean;
  onSubmit: () => void;
}

export function StepDetails({ showErrors, onSubmit }: StepDetailsProps) {
  const { draft, dispatch } = useBookingState();
  const phoneRef = useRef<HTMLInputElement>(null);
  const summary = summarizeServices(draft.serviceIds);
  const barber = draft.barberId === ANY_BARBER ? undefined : getBarber(draft.barberId);
  const phoneValid = isValidIndianMobile(draft.phone);
  const nameError = showErrors && !isNameValid(draft.name) ? 'Please enter your name.' : null;
  const phoneError = showErrors && !phoneValid ? 'Enter a valid 10-digit mobile number.' : null;

  return (
    <form
      id={DETAILS_FORM_ID}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      {/* Order summary */}
      <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025]">
        <div className="flex items-center justify-between gap-3 py-1 pl-4 pr-1.5">
          <p className={fieldLabel}>When</p>
          <button
            type="button"
            onClick={() => dispatch({ type: 'goTo', step: 2 })}
            className="min-h-11 rounded-full px-3 text-[12.5px] font-semibold text-gold transition-colors hover:text-gold-light"
          >
            Change
          </button>
        </div>
        <div className="px-4 pb-4">
          <p className="text-[15px] font-semibold text-ivory">
            {draft.dateKey && formatDateLabel(draft.dateKey)}
            {draft.slotMinutes !== null && (
              <>
                {' · '}
                <span className="font-mono">{formatClock(draft.slotMinutes)}</span>
              </>
            )}
          </p>
          <p className="mt-0.5 text-[12.5px] text-ash">
            {barber ? `With ${barber.name}` : 'First available master'} · {formatDuration(summary.duration)}
          </p>
        </div>
        <div className="border-t border-hairline">
          <div className="flex items-center justify-between gap-3 py-1 pl-4 pr-1.5">
            <p className={fieldLabel}>Services</p>
            <button
              type="button"
              onClick={() => dispatch({ type: 'goTo', step: 1 })}
              className="min-h-11 rounded-full px-3 text-[12.5px] font-semibold text-gold transition-colors hover:text-gold-light"
            >
              Edit
            </button>
          </div>
          <ul className="space-y-1.5 px-4 pb-3">
            {summary.list.map((service) => (
              <li key={service.id} className="flex items-baseline justify-between gap-3 text-[13.5px]">
                <span className="text-ivory/90">{service.name}</span>
                <span className="shrink-0 font-semibold text-ivory">{formatPrice(service.price)}</span>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between border-t border-dashed border-white/10 px-4 py-3">
            <span className="text-[13px] font-semibold text-ash">Total</span>
            <span className="text-foil text-[1.25rem] font-extrabold">{formatPrice(summary.price)}</span>
          </div>
        </div>
      </div>

      {/* Guest details */}
      <div className="mt-7">
        <label htmlFor="booking-name" className={fieldLabel}>
          Full name
        </label>
        <input
          id="booking-name"
          type="text"
          autoComplete="name"
          autoCapitalize="words"
          enterKeyHint="next"
          maxLength={60}
          placeholder="e.g. Rahul Sharma"
          value={draft.name}
          onChange={(event) => dispatch({ type: 'setName', name: event.target.value })}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              phoneRef.current?.focus();
            }
          }}
          aria-invalid={nameError ? true : undefined}
          aria-describedby={nameError ? 'booking-name-error' : undefined}
          className={cn(
            inputBase,
            'mt-2 h-14 px-4 focus:border-gold/70 focus:shadow-[0_0_0_4px_rgba(212,175,99,0.12)]',
            nameError ? 'border-red-400/70' : 'border-white/10',
          )}
        />
        {nameError && (
          <p id="booking-name-error" className="mt-2 text-[12.5px] text-red-300">
            {nameError}
          </p>
        )}
      </div>

      <div className="mt-5">
        <label htmlFor="booking-phone" className={fieldLabel}>
          Mobile number
        </label>
        <div
          className={cn(
            'mt-2 flex h-14 items-center rounded-2xl border bg-white/[0.03] transition-[border-color,box-shadow] duration-200 focus-within:border-gold/70 focus-within:shadow-[0_0_0_4px_rgba(212,175,99,0.12)]',
            phoneError ? 'border-red-400/70' : 'border-white/10',
          )}
        >
          <span className="flex h-full items-center border-r border-white/10 px-4 font-mono text-[15px] text-ivory/85">
            {shopConfig.contact.customerCountryCode}
          </span>
          <input
            ref={phoneRef}
            id="booking-phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            enterKeyHint="done"
            placeholder="98765 43210"
            value={formatPhone(draft.phone)}
            onChange={(event) => dispatch({ type: 'setPhone', phone: sanitizeIndianMobile(event.target.value) })}
            aria-invalid={phoneError ? true : undefined}
            aria-describedby={phoneError ? 'booking-phone-error' : 'booking-phone-hint'}
            className="h-full min-w-0 flex-1 bg-transparent px-4 font-mono text-[16px] tracking-[0.06em] text-ivory outline-none placeholder:text-ash/40 focus-visible:outline-none"
          />
          {phoneValid && (
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="mr-4 grid h-6 w-6 place-items-center rounded-full bg-live/15 text-live">
              <Check aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={3} />
            </motion.span>
          )}
        </div>
        {phoneError ? (
          <p id="booking-phone-error" className="mt-2 text-[12.5px] text-red-300">
            {phoneError}
          </p>
        ) : (
          <p id="booking-phone-hint" className="mt-2 text-[12px] text-ash/75">
            We only use it to confirm your slot on WhatsApp.
          </p>
        )}
      </div>

      {/* Payment */}
      <div role="radiogroup" aria-labelledby="booking-payment-label" className="mt-7">
        <p id="booking-payment-label" className={fieldLabel}>
          Payment
        </p>
        <div className="mt-3 grid grid-cols-1 gap-2.5">
          {PAYMENT_OPTIONS.map((option) => {
            const checked = draft.payment === option.value;
            const Icon = option.icon;
            return (
              <motion.label
                key={option.value}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  'relative flex min-h-[68px] cursor-pointer items-center gap-3.5 rounded-2xl border px-4 py-3 transition-colors duration-200',
                  focusWithin,
                  checked ? 'border-gold/60 bg-gold/[0.07]' : 'border-white/[0.08] bg-white/[0.02] hover:border-white/20',
                )}
              >
                <input
                  type="radio"
                  name="booking-payment"
                  value={option.value}
                  checked={checked}
                  onChange={() => dispatch({ type: 'setPayment', payment: option.value })}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    'grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition-colors',
                    checked ? 'border-gold' : 'border-white/25',
                  )}
                >
                  {checked && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="h-2 w-2 rounded-full bg-gold" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-[14.5px] font-semibold text-ivory">
                    <Icon className="h-4 w-4 text-gold/85" />
                    {option.title}
                  </span>
                  <span className="mt-0.5 block text-[12px] leading-snug text-ash">{option.detail}</span>
                </span>
                {option.badge && (
                  <span className="shrink-0 rounded-full bg-live/12 px-2.5 py-1 font-mono text-[10.5px] font-semibold text-live">
                    {option.badge}
                  </span>
                )}
              </motion.label>
            );
          })}
        </div>
        <AnimatePresence initial={false}>
          {draft.payment === 'upi' && <UpiPreview key="upi" amount={summary.price} />}
        </AnimatePresence>
      </div>

      <p className="mt-6 text-center text-[12px] leading-relaxed text-ash/80">{shopConfig.booking.policyNote}</p>
    </form>
  );
}
