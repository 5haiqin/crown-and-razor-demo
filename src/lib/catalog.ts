import { shopConfig, type Barber, type Service } from '../data/shopConfig';
import { seededRng } from './random';

const SERVICE_BY_ID = new Map(shopConfig.services.map((s) => [s.id, s]));
const BARBER_BY_ID = new Map(shopConfig.barbers.map((b) => [b.id, b]));

export const getBarber = (id: string): Barber | undefined => BARBER_BY_ID.get(id);

export function getServices(ids: readonly string[]): Service[] {
  return ids.flatMap((id) => {
    const service = SERVICE_BY_ID.get(id);
    return service ? [service] : [];
  });
}

export function summarizeServices(ids: readonly string[]) {
  const list = getServices(ids);
  return {
    list,
    count: list.length,
    duration: list.reduce((total, s) => total + s.duration, 0),
    price: list.reduce((total, s) => total + s.price, 0),
  };
}

/** "First available master": a stable pick for a given slot. */
export function assignFirstAvailable(dateKey: string, minutes: number): Barber {
  const rng = seededRng(`${dateKey}:${minutes}:assign`);
  return shopConfig.barbers[Math.floor(rng() * shopConfig.barbers.length)];
}
