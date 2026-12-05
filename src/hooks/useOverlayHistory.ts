import { useCallback, useEffect, useRef, useState } from 'react';

const hasEntry = (key: string) => Boolean((window.history.state as Record<string, unknown> | null)?.[key]);

/**
 * Open / close state for an overlay that the phone's Back button (or the
 * browser Back button) closes, instead of leaving the site. Focus returns to
 * the element that opened the overlay.
 */
export function useOverlayHistory(key: string) {
  const [isOpen, setOpen] = useState(false);
  const isOpenRef = useRef(false);
  const returnFocus = useRef<HTMLElement | null>(null);

  const finishClose = useCallback(() => {
    isOpenRef.current = false;
    setOpen(false);
    const el = returnFocus.current;
    returnFocus.current = null;
    if (el) window.setTimeout(() => el.focus({ preventScroll: true }), 0);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      if (isOpenRef.current) finishClose();
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [finishClose]);

  const open = useCallback(() => {
    if (!isOpenRef.current) {
      returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }
    isOpenRef.current = true;
    setOpen(true);
    if (!hasEntry(key)) window.history.pushState({ [key]: true }, '');
  }, [key]);

  const close = useCallback(() => {
    if (!isOpenRef.current) return;
    if (hasEntry(key)) window.history.back(); // popstate finishes the close
    else finishClose();
  }, [key, finishClose]);

  return { isOpen, open, close };
}
