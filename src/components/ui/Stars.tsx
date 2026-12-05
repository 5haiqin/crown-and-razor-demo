import { Star } from 'lucide-react';
import { cn } from '../../lib/cn';

export function Stars({ rating = 5, className }: { rating?: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-0.5', className)}>
      <span className="sr-only">{`${rating} out of 5 stars`}</span>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          aria-hidden="true"
          className={cn('h-3.5 w-3.5', i < Math.round(rating) ? 'fill-gold text-gold' : 'fill-transparent text-white/20')}
        />
      ))}
    </span>
  );
}
