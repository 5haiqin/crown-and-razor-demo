import { AnimatePresence, motion, useDragControls, type Variants } from 'framer-motion';
import { ArrowLeft, ArrowRight, LoaderCircle, RotateCcw, X } from 'lucide-react';
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { useBookingActions, useBookingState } from '../../hooks/useBooking';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useShopClock } from '../../hooks/useShopClock';
import { buildBookingMessage, whatsappUrl } from '../../lib/booking';
import type { BookingStep } from '../../lib/bookingDraft';
import { summarizeServices } from '../../lib/catalog';
import { createBooking, isDetailsValid, isScheduleValid } from '../../lib/createBooking';
import { formatPrice, pluralize } from '../../lib/format';
import { EASE_IN, EASE_LUXE, SPRING_SHEET } from '../../lib/motion';
import { AnimatedNumber } from '../ui/AnimatedNumber';
import { WhatsAppIcon } from '../ui/BrandIcons';
import { Button, ButtonLink } from '../ui/Button';
import { RichText } from '../ui/RichText';
import { BookingSuccess } from './BookingSuccess';
import { DETAILS_FORM_ID, StepDetails } from './StepDetails';
import { StepSchedule } from './StepSchedule';
import { StepServices } from './StepServices';
import { iconButton } from './styles';

const STEPS: Record<BookingStep, { eyebrow: string; title: string }> = {
  1: { eyebrow: 'Step 1 of 3 · Services', title: 'Choose your *ritual.*' },
  2: { eyebrow: 'Step 2 of 3 · Date & Time', title: 'Pick your *time.*' },
  3: { eyebrow: 'Step 3 of 3 · Your Details', title: 'Almost *there.*' },
  4: { eyebrow: 'Confirmed', title: 'You’re *booked.*' },
};

const stepVariants: Variants = {
  enter: (direction: number) => ({ opacity: 0, x: direction * 36 }),
  center: { opacity: 1, x: 0, transition: { duration: 0.4, ease: EASE_LUXE } },
  exit: (direction: number) => ({ opacity: 0, x: direction * -36, transition: { duration: 0.16, ease: EASE_IN } }),
};

const formatCount = (value: number) => String(value);
const stopDrag = (event: ReactPointerEvent) => event.stopPropagation();

function StepIndicator({ step }: { step: BookingStep }) {
  return (
    <div aria-hidden="true" className="flex gap-1.5 px-5 sm:px-7">
      {([1, 2, 3] as const).map((index) => (
        <span key={index} className="relative h-1 flex-1 overflow-hidden rounded-full bg-white/10">
          <motion.span
            className="absolute inset-0 origin-left rounded-full bg-foil"
            initial={false}
            animate={{ scaleX: step >= index ? 1 : 0 }}
            transition={{ duration: 0.55, ease: EASE_LUXE }}
          />
        </span>
      ))}
    </div>
  );
}

function SheetPanel() {
  const { isOpen, draft, dispatch } = useBookingState();
  const { closeBooking } = useBookingActions();
  const clock = useShopClock();
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const dragControls = useDragControls();
  const panelRef = useRef<HTMLDialogElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const firstStep = useRef(true);
  const [submitting, setSubmitting] = useState(false);
  const [attempted, setAttempted] = useState(false);

  useLockBodyScroll(isOpen);
  useFocusTrap(panelRef, isOpen, closeBooking);

  const { step } = draft;
  const meta = STEPS[step];
  const summary = summarizeServices(draft.serviceIds);
  const scheduleOk = isScheduleValid(draft, clock);
  const canContinue = step === 1 ? summary.count > 0 : step === 2 ? scheduleOk : true;

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (!isOpen) window.clearTimeout(timer.current);
  }, [isOpen]);

  // Move focus to the new step's heading so screen readers announce it.
  useEffect(() => {
    if (firstStep.current) {
      firstStep.current = false;
      return;
    }
    titleRef.current?.focus({ preventScroll: true });
  }, [step]);

  const goTo = (target: BookingStep) => dispatch({ type: 'goTo', step: target });

  const handleContinue = () => {
    if (step === 1 && summary.count > 0) goTo(2);
    else if (step === 2 && scheduleOk) goTo(3);
  };

  const handleConfirm = () => {
    if (submitting) return;
    if (!isDetailsValid(draft)) {
      setAttempted(true);
      return;
    }
    if (!scheduleOk) {
      goTo(2);
      return;
    }
    setSubmitting(true);
    const snapshot = draft;
    timer.current = window.setTimeout(() => {
      setSubmitting(false);
      const booking = createBooking(snapshot);
      if (!booking) return;
      dispatch({ type: 'confirm', booking });
      if ('vibrate' in navigator) navigator.vibrate([14, 50, 22]);
    }, 1100);
  };

  const hint =
    step === 1 && summary.count === 0
      ? 'Select a service to begin'
      : step === 2 && !scheduleOk
        ? 'Pick a time to continue'
        : null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6">
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-black/70 backdrop-blur-[3px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35 }}
        onClick={closeBooking}
      />

      <motion.dialog
        ref={panelRef}
        open
        aria-modal="true"
        aria-labelledby="booking-title"
        tabIndex={-1}
        className="relative flex h-[92dvh] max-h-none w-full max-w-none flex-col overflow-hidden rounded-t-[28px] border-t border-white/10 bg-[#111114] text-ivory shadow-[0_-30px_80px_-20px_rgba(0,0,0,0.9)] outline-none md:h-[min(860px,calc(100dvh-3rem))] md:max-w-[560px] md:rounded-[28px] md:border"
        initial={isDesktop ? { opacity: 0, y: 28, scale: 0.98 } : { y: '100%' }}
        animate={isDesktop ? { opacity: 1, y: 0, scale: 1 } : { y: 0 }}
        exit={
          isDesktop
            ? { opacity: 0, y: 20, scale: 0.98, transition: { duration: 0.22, ease: EASE_IN } }
            : { y: '100%', transition: { type: 'spring', stiffness: 380, damping: 42 } }
        }
        transition={SPRING_SHEET}
        drag={isDesktop ? false : 'y'}
        dragControls={dragControls}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.7 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 110 || info.velocity.y > 520) closeBooking();
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent"
        />

        {/* Header (also the drag handle on phones) */}
        <div
          onPointerDown={(event) => {
            if (!isDesktop) dragControls.start(event);
          }}
          className="shrink-0 touch-none select-none md:touch-auto"
        >
          <div className="flex justify-center pb-1 pt-2.5 md:hidden">
            <span className="h-1.5 w-11 rounded-full bg-white/20" />
          </div>
          <div className="flex items-start gap-3 px-5 pb-4 pt-2 sm:px-7 md:pt-6">
            {(step === 2 || step === 3) && (
              <button
                type="button"
                onPointerDown={stopDrag}
                onClick={() => goTo((step - 1) as BookingStep)}
                aria-label="Back to the previous step"
                className={iconButton}
              >
                <ArrowLeft className="h-[18px] w-[18px]" />
              </button>
            )}
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-gold">{meta.eyebrow}</p>
              <h2
                id="booking-title"
                ref={titleRef}
                tabIndex={-1}
                className="display-em mt-2 font-display text-[2rem] font-medium leading-none text-ivory outline-none"
              >
                <RichText text={meta.title} />
              </h2>
            </div>
            <button
              type="button"
              onPointerDown={stopDrag}
              onClick={closeBooking}
              aria-label="Close booking"
              className={iconButton}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          {step < 4 && <StepIndicator step={step} />}
        </div>

        {/* Body */}
        <motion.div
          ref={bodyRef}
          layoutScroll
          data-sheet-scroll
          className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain"
        >
          <AnimatePresence
            mode="wait"
            initial={false}
            custom={draft.direction}
            onExitComplete={() => bodyRef.current?.scrollTo({ top: 0 })}
          >
            <motion.div
              key={step}
              custom={draft.direction}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="px-5 pb-10 pt-6 sm:px-7"
            >
              {step === 1 && <StepServices />}
              {step === 2 && <StepSchedule />}
              {step === 3 && <StepDetails showErrors={attempted} onSubmit={handleConfirm} />}
              {step === 4 && draft.confirmed && <BookingSuccess booking={draft.confirmed} />}
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Footer */}
        <div className="shrink-0 border-t border-white/[0.07] bg-[#111114] px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:px-7">
          {step === 4 && draft.confirmed ? (
            <div className="grid grid-cols-1 gap-2.5">
              <ButtonLink
                href={whatsappUrl(buildBookingMessage(draft.confirmed))}
                target="_blank"
                rel="noopener noreferrer"
                size="lg"
                shine
                className="w-full"
              >
                <WhatsAppIcon className="h-5 w-5" />
                Send Pass on WhatsApp
              </ButtonLink>
              <Button variant="glass" size="lg" className="w-full" onClick={() => dispatch({ type: 'reset' })}>
                <RotateCcw className="h-4 w-4" />
                Book Another Slot
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <div className="min-w-0 flex-1">
                <p aria-hidden="true" className="truncate text-[12px] font-medium text-ash">
                  {hint ?? (
                    <>
                      <AnimatedNumber value={summary.count} format={formatCount} />{' '}
                      {pluralize(summary.count, 'Service')} • <AnimatedNumber value={summary.duration} format={formatCount} /> min
                    </>
                  )}
                </p>
                <p aria-hidden="true" className="mt-1 text-[1.45rem] font-extrabold leading-none tracking-[-0.01em] text-ivory">
                  <AnimatedNumber value={summary.price} format={formatPrice} />
                </p>
                <p className="sr-only" aria-live="polite">
                  {summary.count} {pluralize(summary.count, 'service')}, {summary.duration} minutes, total{' '}
                  {formatPrice(summary.price)}
                </p>
              </div>
              {step < 3 ? (
                <Button size="lg" shine={canContinue} disabled={!canContinue} onClick={handleContinue} className="px-6">
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  form={DETAILS_FORM_ID}
                  size="lg"
                  shine={!submitting}
                  aria-busy={submitting || undefined}
                  className="px-6"
                >
                  {submitting ? (
                    <>
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                      Confirming
                    </>
                  ) : (
                    'Confirm Booking'
                  )}
                </Button>
              )}
            </div>
          )}
        </div>
      </motion.dialog>
    </div>
  );
}

/** Slide-up booking sheet on phones, centred modal on larger screens. */
export default function BookingSheet() {
  const { isOpen } = useBookingState();
  return <AnimatePresence>{isOpen && <SheetPanel key="booking-sheet" />}</AnimatePresence>;
}
