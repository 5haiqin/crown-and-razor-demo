import { shopConfig } from '../../data/shopConfig';
import { cn } from '../../lib/cn';

/** Brand name with an italic gold ampersand, e.g. "Crown & Razor". */
export function BrandName({ className, ampClassName }: { className?: string; ampClassName?: string }) {
  const parts = shopConfig.brand.name.split('&');
  if (parts.length !== 2) return <span className={className}>{shopConfig.brand.name}</span>;
  return (
    <span className={className}>
      {parts[0].trim()} <span className={cn('font-display italic text-gold', ampClassName)}>&amp;</span>{' '}
      {parts[1].trim()}
    </span>
  );
}
