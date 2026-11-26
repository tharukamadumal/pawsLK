import { DAYS, defaultHours, fmtClock, openStatus, upcomingHolidays } from "./hours";

// 2026-11-02 is a Monday.
const at = (iso: string) => new Date(iso);
const hours = { mon: { open: "09:00", close: "17:00" }, tue: { open: "09:00", close: "17:00" }, sat: null };

describe("fmtClock", () => {
  it("formats 12-hour times", () => {
    expect([fmtClock("00:00"), fmtClock("09:05"), fmtClock("12:00"), fmtClock("13:30"), fmtClock("23:59")]).toEqual(["12:00 AM", "9:05 AM", "12:00 PM", "1:30 PM", "11:59 PM"]);
  });
});

describe("openStatus", () => {
  it("is null when no hours are set", () => expect(openStatus({}, [], at("2026-11-02T10:00:00"))).toBeNull());
  it("is open during opening hours", () => expect(openStatus(hours, [], at("2026-11-02T10:00:00"))).toEqual({ open: true, reason: "hours" }));
  it("includes the opening minute and excludes the closing minute", () => {
    expect(openStatus(hours, [], at("2026-11-02T09:00:00"))!.open).toBe(true);
    expect(openStatus(hours, [], at("2026-11-02T16:59:00"))!.open).toBe(true);
    expect(openStatus(hours, [], at("2026-11-02T17:00:00"))!.open).toBe(false);
  });
  it("is closed before opening", () => expect(openStatus(hours, [], at("2026-11-02T08:59:00"))).toEqual({ open: false, reason: "hours" }));
  it("is closed on days marked closed or missing", () => {
    expect(openStatus(hours, [], at("2026-11-07T10:00:00"))).toEqual({ open: false, reason: "closed-today" }); // Saturday: null
    expect(openStatus(hours, [], at("2026-11-04T10:00:00"))).toEqual({ open: false, reason: "closed-today" }); // Wednesday: missing
  });
  it("holidays override opening hours", () => {
    expect(openStatus(hours, [{ date: "2026-11-02", label: "Poya" }], at("2026-11-02T10:00:00"))).toEqual({ open: false, reason: "holiday", label: "Poya" });
  });
});

describe("upcomingHolidays", () => {
  const list = [{ date: "2026-12-25", label: "C" }, { date: "2026-10-01", label: "Past" }, { date: "2026-11-02", label: "Today" }, { date: "2027-01-01", label: "N" }];
  it("keeps today and later, sorted", () => expect(upcomingHolidays(list, at("2026-11-02T10:00:00")).map((h) => h.label)).toEqual(["Today", "C", "N"]));
  it("respects the limit", () => expect(upcomingHolidays(list, at("2026-11-02T10:00:00"), 1)).toHaveLength(1));
});

describe("defaults", () => {
  it("defaultHours is weekdays open, weekend closed", () => {
    const h = defaultHours();
    expect(h.mon).toEqual({ open: "09:00", close: "17:00" });
    expect([h.sat, h.sun]).toEqual([null, null]);
  });
  it("DAYS lists all seven days Monday first", () => {
    expect(DAYS.map((d) => d.key)).toEqual(["mon", "tue", "wed", "thu", "fri", "sat", "sun"]);
  });
});
