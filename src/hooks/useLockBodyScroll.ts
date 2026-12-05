import { useEffect } from 'react';

let locks = 0;
let saved: { html: string; body: string } | null = null;

/** Locks page scrolling while an overlay is open (supports stacked overlays). */
export function useLockBodyScroll(locked: boolean): void {
  useEffect(() => {
    if (!locked) return;
    const html = document.documentElement;
    const { body } = document;
    if (locks === 0) {
      saved = { html: html.style.overflow, body: body.style.overflow };
      html.style.overflow = 'hidden';
      body.style.overflow = 'hidden';
    }
    locks++;
    return () => {
      locks--;
      if (locks === 0 && saved) {
        html.style.overflow = saved.html;
        body.style.overflow = saved.body;
        saved = null;
      }
    };
  }, [locked]);
}
