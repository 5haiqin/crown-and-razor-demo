import { useSyncExternalStore } from 'react';
import { getShopClock, type ShopClock } from '../lib/time';

// One shared ticking clock for every component (open status, next slot, slot picker).
let current: ShopClock = getShopClock();
const listeners = new Set<() => void>();
let timer: number | undefined;

function refresh() {
  const next = getShopClock();
  if (next.minutes !== current.minutes || next.dateKey !== current.dateKey) {
    current = next;
    listeners.forEach((listener) => listener());
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (timer === undefined) {
    refresh();
    timer = window.setInterval(refresh, 15_000);
    document.addEventListener('visibilitychange', refresh);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer !== undefined) {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
      timer = undefined;
    }
  };
}

const getSnapshot = () => current;

export function useShopClock(): ShopClock {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
