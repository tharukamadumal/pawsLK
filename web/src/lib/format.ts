const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-11-02" → "02 Nov" */
export function fmtDate(d: string) {
  const [, m, day] = d.slice(0, 10).split("-");
  return `${day} ${MONTHS[Number(m) - 1]}`;
}

export const fmtRange = (from: string, to: string) => (from === to ? fmtDate(from) : `${fmtDate(from)} – ${fmtDate(to)}`);

/** ISO timestamp → local "HH:MM" */
export const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

/** Local date as YYYY-MM-DD (not UTC). */
export function localDay(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** How many of the YYYY-MM-DD `dates` fall on each of the `days` days starting at `start`. */
export function countByDay(dates: string[], start = new Date(), days = 7) {
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(start); d.setDate(d.getDate() + i);
    const key = localDay(d);
    return dates.filter((x) => x.slice(0, 10) === key).length;
  });
}
