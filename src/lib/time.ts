import { shopConfig, type WeekdayIndex } from '../data/shopConfig';

/** The shop's local wall clock, independent of the visitor's time zone. */
export interface ShopClock {
  /** YYYY-MM-DD in the shop's time zone. */
  dateKey: string;
  weekday: WeekdayIndex;
  /** Minutes since local midnight. */
  minutes: number;
}

const clockFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: shopConfig.hours.timezone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

function zonedParts(date: Date) {
  const map: Record<string, string> = {};
  for (const part of clockFormatter.formatToParts(date)) map[part.type] = part.value;
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour: Number(map.hour) % 24,
    minute: Number(map.minute),
    second: Number(map.second),
  };
}

export function toDateKey(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function keyToDate(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function addDays(key: string, days: number): string {
  const date = keyToDate(key);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function weekdayOf(key: string): WeekdayIndex {
  return keyToDate(key).getUTCDay() as WeekdayIndex;
}

export function getShopClock(now: Date = new Date()): ShopClock {
  const p = zonedParts(now);
  const dateKey = toDateKey(p.year, p.month, p.day);
  return { dateKey, weekday: weekdayOf(dateKey), minutes: p.hour * 60 + p.minute };
}

/** "HH:MM" (24h) → minutes since midnight. */
export function parseTime(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

/** Minutes since midnight → "4:30 PM" (or "10 AM" when compact and on the hour). */
export function formatClock(minutes: number, compact = false): string {
  const h24 = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  if (compact && m === 0) return `${h12} ${suffix}`;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

const utcFormat = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-IN', { ...options, timeZone: 'UTC' });
const weekdayShortFormat = utcFormat({ weekday: 'short' });
const monthShortFormat = utcFormat({ month: 'short' });

export const weekdayShort = (key: string) => weekdayShortFormat.format(keyToDate(key));
export const monthShort = (key: string) => monthShortFormat.format(keyToDate(key));
export const dayOfMonth = (key: string) => key.slice(8, 10);

/** "Sat, 06 Dec" */
export const formatDateLabel = (key: string) => `${weekdayShort(key)}, ${dayOfMonth(key)} ${monthShort(key)}`;
/** "Sat, 06 Dec 2026" */
export const formatDateLong = (key: string) => `${formatDateLabel(key)} ${key.slice(0, 4)}`;

const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
export const weekdayName = (day: WeekdayIndex, short = false) =>
  short ? WEEKDAY_NAMES[day].slice(0, 3) : WEEKDAY_NAMES[day];

export const OPEN_MINUTES = parseTime(shopConfig.hours.opens);
export const CLOSE_MINUTES = parseTime(shopConfig.hours.closes);

export const isClosedDay = (weekday: WeekdayIndex) => shopConfig.hours.closedDays.includes(weekday);

export type ShopStatusState = 'open' | 'closing-soon' | 'opens-later' | 'closed';

export interface ShopStatus {
  state: ShopStatusState;
  isOpen: boolean;
  label: string;
}

export function getShopStatus(clock: ShopClock): ShopStatus {
  const closedToday = isClosedDay(clock.weekday);
  if (!closedToday && clock.minutes >= OPEN_MINUTES && clock.minutes < CLOSE_MINUTES) {
    const closingSoon = CLOSE_MINUTES - clock.minutes <= 45;
    return {
      state: closingSoon ? 'closing-soon' : 'open',
      isOpen: true,
      label: closingSoon ? `Closing Soon · ${formatClock(CLOSE_MINUTES)}` : `Open Till ${formatClock(CLOSE_MINUTES)}`,
    };
  }
  if (!closedToday && clock.minutes < OPEN_MINUTES) {
    return { state: 'opens-later', isOpen: false, label: `Opens Today ${formatClock(OPEN_MINUTES, true)}` };
  }
  for (let offset = 1; offset <= 7; offset++) {
    const day = ((clock.weekday + offset) % 7) as WeekdayIndex;
    if (isClosedDay(day)) continue;
    const when = offset === 1 ? 'Tomorrow' : weekdayName(day, true);
    return {
      state: 'closed',
      isOpen: false,
      label: `${closedToday ? 'Closed Today · ' : ''}Opens ${when} ${formatClock(OPEN_MINUTES, true)}`,
    };
  }
  return { state: 'closed', isOpen: false, label: 'Temporarily Closed' };
}

/** A wall-clock time at the shop → the real instant (used for calendar files). */
export function shopTimeToDate(dateKey: string, minutes: number): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  const guess = Date.UTC(y, m - 1, d, Math.floor(minutes / 60), minutes % 60);
  const p = zonedParts(new Date(guess));
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return new Date(guess - (asUtc - guess));
}
