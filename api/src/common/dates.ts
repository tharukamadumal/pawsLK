/** Dates are exchanged as `YYYY-MM-DD` strings (Postgres `date`). */
export const DAY = 864e5;

export const toDay = (d: Date | string) => (typeof d === 'string' ? d : d.toISOString()).slice(0, 10);

export const diffDays = (from: string, to: string) => Math.round((+new Date(to) - +new Date(from)) / DAY);

/** Nights of a stay; a same-day booking (daycare/visit) counts as one unit. */
export const units = (from: string, to: string) => Math.max(1, diffDays(from, to));

/** Dates occupied by a stay: [from, to) — or just `from` for a same-day booking. */
export function occupiedDates(from: string, to: string): string[] {
  const n = units(from, to);
  return Array.from({ length: n }, (_, i) => toDay(new Date(+new Date(from) + i * DAY)));
}
