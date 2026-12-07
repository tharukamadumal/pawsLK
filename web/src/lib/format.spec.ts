import { countByDay, fmtDate, fmtRange, fmtTime, localDay } from "./format";

describe("format", () => {
  it("fmtDate formats YYYY-MM-DD", () => expect(fmtDate("2026-11-02")).toBe("02 Nov"));
  it("fmtDate ignores a time part", () => expect(fmtDate("2026-01-09T10:00:00Z")).toBe("09 Jan"));
  it("fmtRange collapses same-day ranges", () => {
    expect(fmtRange("2026-11-02", "2026-11-02")).toBe("02 Nov");
    expect(fmtRange("2026-11-02", "2026-11-05")).toBe("02 Nov – 05 Nov");
  });
  it("fmtTime returns HH:MM", () => expect(fmtTime("2026-11-02T08:05:00")).toBe("08:05"));
  it("localDay pads month and day", () => expect(localDay(new Date(2026, 0, 5))).toBe("2026-01-05"));
  it("countByDay buckets dates over the next days", () => {
    const start = new Date(2026, 11, 1);
    expect(countByDay(["2026-12-01", "2026-12-01T09:00:00Z", "2026-12-03", "2027-01-01"], start, 4)).toEqual([2, 0, 1, 0]);
    expect(countByDay([], start)).toHaveLength(7);
  });
});
