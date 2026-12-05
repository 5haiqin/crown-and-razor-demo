import { cn } from '../../lib/cn';

/** 1px brushed-gold border with a glint that travels around it (transform-only animation). */
export function GoldRing({ sheen = true, className }: { sheen?: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn('ring-mask pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] p-px', className)}
      style={{
        backgroundImage:
          'linear-gradient(150deg, rgba(246,228,173,0.8), rgba(212,175,99,0.25) 26%, rgba(255,255,255,0.06) 50%, rgba(212,175,99,0.22) 74%, rgba(246,228,173,0.65))',
      }}
    >
      {sheen && (
        <span className="absolute -top-1/2 left-0 h-[200%] w-1/5 animate-sheen bg-[linear-gradient(90deg,transparent,rgba(255,244,214,0.95),transparent)]" />
      )}
    </span>
  );
}
