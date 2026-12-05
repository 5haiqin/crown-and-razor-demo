import { useMemo } from 'react';
import { qrPatternPath } from '../../lib/qr';

/** Decorative (non-scannable) QR-style pattern, seeded so each pass is unique. */
export function QrPattern({ seed, className }: { seed: string; className?: string }) {
  const path = useMemo(() => qrPatternPath(seed), [seed]);
  return (
    <svg viewBox="-2 -2 29 29" className={className} shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      <path d={path} fill="currentColor" />
    </svg>
  );
}
