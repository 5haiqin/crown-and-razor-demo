import { useEffect, useRef, useState, type ImgHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { buildSrcSet, imageAtWidth } from '../../lib/images';
import { CrownMark } from './CrownMark';

type ImageStatus = 'loading' | 'loaded' | 'error';

interface SmartImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'onLoad' | 'onError' | 'className' | 'alt'> {
  src: string;
  alt: string;
  /** Widths (px) for responsive Unsplash srcset. */
  widths?: readonly number[];
  /** Classes for the <img>. */
  className?: string;
  /** Classes for the wrapper (size it here). */
  wrapperClassName?: string;
  /** Small caption shown in the gold fallback. */
  fallbackLabel?: string;
  /** Fully custom fallback content (e.g. initials). */
  fallback?: ReactNode;
  /** Above-the-fold image: load eagerly with high priority. */
  priority?: boolean;
}

const DEFAULT_WIDTHS = [480, 768, 1080, 1440] as const;
const POSITIONED = /(^|\s)(absolute|fixed|sticky)(\s|$)/;

/** Dark champagne gradient shown while loading and if an image ever fails. */
export function ImageFallback({ label }: { label?: string }) {
  return (
    <div className="bg-fallback absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
        <CrownMark className="h-9 w-9 opacity-45" />
        {label && (
          <span className="px-4 text-center font-mono text-[10px] uppercase tracking-[0.3em] text-gold/60">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}

function SmartImageInner({
  src,
  alt,
  widths = DEFAULT_WIDTHS,
  sizes = '100vw',
  className,
  wrapperClassName,
  fallbackLabel,
  fallback,
  priority = false,
  ...rest
}: SmartImageProps) {
  const [status, setStatus] = useState<ImageStatus>('loading');
  const imgRef = useRef<HTMLImageElement>(null);

  // Catch images that finished (or failed) before React attached its listeners.
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete) setStatus(img.naturalWidth > 0 ? 'loaded' : 'error');
  }, []);

  const largest = widths[widths.length - 1] ?? 1080;

  return (
    <div className={cn(!POSITIONED.test(wrapperClassName ?? '') && 'relative', 'overflow-hidden', wrapperClassName)}>
      <div
        aria-hidden="true"
        className={cn(
          'absolute inset-0 transition-opacity duration-700',
          status === 'loaded' ? 'opacity-0' : 'opacity-100',
        )}
      >
        {fallback ?? <ImageFallback label={fallbackLabel} />}
      </div>
      {status !== 'error' ? (
        <img
          ref={imgRef}
          src={imageAtWidth(src, Math.min(largest, 1080))}
          srcSet={buildSrcSet(src, widths)}
          sizes={sizes}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          draggable={false}
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          className={cn(
            'relative h-full w-full object-cover transition-opacity duration-700 ease-out',
            status === 'loaded' ? 'opacity-100' : 'opacity-0',
            className,
          )}
          {...rest}
        />
      ) : (
        alt && <span className="sr-only">{alt}</span>
      )}
    </div>
  );
}

/** <img> that can never show a broken-image icon: it falls back to a gold gradient. */
export function SmartImage(props: SmartImageProps) {
  return <SmartImageInner key={props.src} {...props} />;
}
