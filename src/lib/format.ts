import { shopConfig } from '../data/shopConfig';

const numberFormat = new Intl.NumberFormat(shopConfig.currency.locale, { maximumFractionDigits: 0 });

export const formatNumber = (value: number) => numberFormat.format(value);
export const formatPrice = (amount: number) => `${shopConfig.currency.symbol}${numberFormat.format(amount)}`;

export function formatDuration(minutes: number): string {
  if (minutes < 120) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} hr ${m} min` : `${h} hr`;
}

/** "9832100412" → "98321 00412" */
export const formatPhone = (digits: string) => (digits.length > 5 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits);

/** Accepts pasted numbers like "+91 98321-00412" or "098321 00412" and keeps 10 digits. */
export function sanitizeIndianMobile(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (digits.length > 10 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length > 10 && digits.startsWith('0')) digits = digits.slice(1);
  return digits.slice(0, 10);
}

export const isValidIndianMobile = (digits: string) => /^[6-9]\d{9}$/.test(digits);

export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

export const pluralize = (count: number, one: string, many = `${one}s`) => (count === 1 ? one : many);
