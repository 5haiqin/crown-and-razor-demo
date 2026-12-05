import { cn } from '../../lib/cn';

/** Pulsing green "open now" dot (gold and still when closed). */
export function LiveDot({ live = true, className }: { live?: boolean; className?: string }) {
  return (
    <span className={cn('relative inline-flex h-2 w-2 shrink-0', className)} aria-hidden="true">
      {live && <span className="absolute inset-0 animate-pulse-ring rounded-full bg-live" />}
      <span
        className={cn(
          'relative h-2 w-2 rounded-full',
          live ? 'bg-live shadow-[0_0_10px_rgba(34,197,94,0.75)]' : 'bg-gold',
        )}
      />
    </span>
  );
}
