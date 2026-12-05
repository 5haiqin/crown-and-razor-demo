import { motion, useAnimationFrame, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { useRef, type PointerEvent } from 'react';
import { paymentLabel, type ConfirmedBooking } from '../../lib/booking';
import { formatDuration, formatPrice } from '../../lib/format';
import { formatClock, formatDateLabel } from '../../lib/time';
import { BrandName } from '../ui/BrandName';
import { CrownMark } from '../ui/CrownMark';
import { GoldRing } from '../ui/GoldRing';
import { QrPattern } from '../ui/QrPattern';

const TILT = { stiffness: 140, damping: 18, mass: 0.7 };
const STUB_HEIGHT = 128;

function Field({ label, value, mono, accent }: { label: string; value: string; mono?: boolean; accent?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="font-mono text-[9.5px] uppercase tracking-[0.26em] text-ash">{label}</dt>
      <dd
        className={[
          'mt-1 truncate text-[15px] font-semibold',
          mono ? 'font-mono tracking-[0.02em]' : '',
          accent ? 'text-gold-light' : 'text-ivory',
        ].join(' ')}
      >
        {value}
      </dd>
    </div>
  );
}

/** Holographic VIP appointment pass: tilts with touch, sways when idle, foil + shimmer. */
export function BookingPass({ booking }: { booking: ConfirmedBooking }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const interacting = useRef(false);
  const rotateX = useSpring(0, TILT);
  const rotateY = useSpring(0, TILT);
  const foilX = useTransform(rotateY, [-14, 14], ['-16%', '16%']);
  const foilY = useTransform(rotateX, [-12, 12], ['12%', '-12%']);
  const glareX = useTransform(rotateY, [-14, 14], ['-35%', '35%']);
  const glareY = useTransform(rotateX, [-12, 12], ['30%', '-30%']);

  // Gentle idle sway so the foil keeps catching the light.
  useAnimationFrame((time) => {
    if (reduce || interacting.current) return;
    rotateY.set(Math.sin(time / 1700) * 7);
    rotateX.set(Math.cos(time / 2300) * 4);
  });

  const handleMove = (event: PointerEvent<HTMLElement>) => {
    const el = ref.current;
    if (reduce || !el) return;
    interacting.current = true;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    rotateY.set(px * 26);
    rotateX.set(-py * 22);
  };

  const release = () => {
    interacting.current = false;
  };

  return (
    <div className="relative mx-auto w-full max-w-[360px] [perspective:1100px]">
      <div aria-hidden="true" className="absolute inset-x-10 -bottom-5 h-14 rounded-full bg-black/70 blur-2xl" />
      <motion.article
        ref={ref}
        onPointerMove={handleMove}
        onPointerDown={handleMove}
        onPointerUp={release}
        onPointerLeave={release}
        onPointerCancel={release}
        style={{ rotateX, rotateY, ['--stub' as string]: `${STUB_HEIGHT}px` }}
        className="pass-notches relative touch-pan-y select-none overflow-hidden rounded-[26px] bg-[linear-gradient(155deg,#2a2419_0%,#17161b_38%,#101013_100%)]"
        aria-label={`Appointment pass ${booking.id}`}
      >
        {/* Holographic foil */}
        <motion.div
          aria-hidden="true"
          style={{ x: foilX, y: foilY }}
          className="pointer-events-none absolute -inset-1/2 bg-[conic-gradient(from_210deg_at_50%_50%,#f1dca0,#8fd8c8,#b8a6f2,#f2b9a2,#f1dca0,#9fd2f0,#f1dca0)] opacity-[0.18] mix-blend-screen"
        />
        {/* Light glare that follows the tilt */}
        <motion.div
          aria-hidden="true"
          style={{ x: glareX, y: glareY }}
          className="pointer-events-none absolute -inset-1/4 bg-[radial-gradient(circle_at_50%_45%,rgba(255,242,210,0.16),transparent_42%)]"
        />
        {/* Diagonal shimmer sweep */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -inset-y-1/2 left-0 w-1/3 animate-shimmer bg-[linear-gradient(90deg,transparent,rgba(255,246,222,0.18),transparent)]" />
        </div>
        <CrownMark className="pointer-events-none absolute -right-8 top-16 h-48 w-48 rotate-[-14deg] opacity-[0.06]" />

        {/* Body */}
        <div className="relative px-6 pb-6 pt-6">
          <div className="flex items-center justify-between gap-3">
            <span className="flex min-w-0 items-center gap-2">
              <CrownMark className="h-6 w-6 shrink-0" />
              <BrandName className="truncate font-display text-[14px] font-semibold uppercase tracking-[0.14em] text-ivory" />
            </span>
            <span className="shrink-0 rounded-full border border-gold/45 bg-gold/10 px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.24em] text-gold-light">
              VIP Pass
            </span>
          </div>

          <p className="mt-6 font-mono text-[9.5px] uppercase tracking-[0.26em] text-ash">Guest</p>
          <p className="mt-1 truncate font-display text-[2.05rem] font-medium leading-[1.05] text-ivory">{booking.name}</p>

          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4">
            <Field label="Date" value={formatDateLabel(booking.dateKey)} mono />
            <Field label="Time" value={formatClock(booking.minutes)} mono accent />
            <Field label={booking.barberAssigned ? 'Master · Assigned' : 'Master'} value={booking.barberName} />
            <Field label="Chair" value={booking.chair} mono />
          </dl>

          <div className="mt-5 border-t border-white/10 pt-4">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.26em] text-ash">Services</p>
            <p className="mt-1 line-clamp-2 text-[13.5px] font-semibold leading-snug text-ivory/90">
              {booking.services.map((service) => service.name).join(' + ')}
            </p>
            <div className="mt-3 flex items-end justify-between gap-3">
              <p className="font-mono text-[11.5px] text-ash">
                {formatDuration(booking.totalDuration)} · {paymentLabel(booking.payment)}
              </p>
              <p className="text-foil text-[1.65rem] font-extrabold leading-none">{formatPrice(booking.totalPrice)}</p>
            </div>
          </div>
        </div>

        {/* Perforation */}
        <div aria-hidden="true" className="relative mx-5 border-t-2 border-dashed border-white/15" />

        {/* Stub */}
        <div className="relative flex items-center gap-4 px-6" style={{ height: STUB_HEIGHT }}>
          <div className="shrink-0 rounded-xl bg-ivory p-1.5 shadow-[0_10px_24px_-10px_rgba(212,175,99,0.55)]">
            <QrPattern seed={booking.id} className="h-[78px] w-[78px] text-obsidian" />
          </div>
          <div className="min-w-0">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.26em] text-ash">Booking ID</p>
            <p className="mt-1 font-mono text-[1.6rem] font-semibold leading-none tracking-[0.04em] text-ivory">#{booking.id}</p>
            <p className="mt-2 text-[11.5px] text-ash">Show this pass at the front desk</p>
          </div>
        </div>

        <GoldRing sheen className="opacity-90" />
      </motion.article>
    </div>
  );
}
