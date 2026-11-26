import { DayKey, Holiday, OpeningHours } from "./data";
import { localDay } from "./format";

export const DAYS: { key: DayKey; label: string }[] = [
  { key: "mon", label: "Monday" }, { key: "tue", label: "Tuesday" }, { key: "wed", label: "Wednesday" }, { key: "thu", label: "Thursday" },
  { key: "fri", label: "Friday" }, { key: "sat", label: "Saturday" }, { key: "sun", label: "Sunday" },
];
const BY_JS_DAY: DayKey[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

/** "13:30" → "1:30 PM" */
export function fmtClock(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

export type OpenStatus = { open: boolean; reason: "hours" | "closed-today" | "holiday"; label?: string };

/** Whether the place is open at `now`; null when no hours have been set. */
export function openStatus(hours: OpeningHours, holidays: Holiday[], now = new Date()): OpenStatus | null {
  if (!Object.keys(hours ?? {}).length) return null;
  const holiday = holidays.find((h) => h.date === localDay(now));
  if (holiday) return { open: false, reason: "holiday", label: holiday.label };
  const today = hours[BY_JS_DAY[now.getDay()]];
  if (!today) return { open: false, reason: "closed-today" };
  const t = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  return { open: t >= today.open && t < today.close, reason: "hours" };
}

/** Next holidays on or after today, soonest first. */
export function upcomingHolidays(holidays: Holiday[], now = new Date(), limit = 5) {
  const today = localDay(now);
  return holidays.filter((h) => h.date >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, limit);
}

/** Sensible starting point for the editor: weekdays open, weekend closed. */
export function defaultHours(): OpeningHours {
  const day = { open: "09:00", close: "17:00" };
  return { mon: day, tue: day, wed: day, thu: day, fri: day, sat: null, sun: null };
}
