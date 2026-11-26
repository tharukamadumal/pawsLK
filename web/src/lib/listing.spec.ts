import { csv, detailsBody, detailsFrom, emptyDetails, hasBadHours } from "./listing";

describe("listing helpers", () => {
  it("emptyDetails has no content", () => {
    expect(emptyDetails()).toEqual({ photos: [], phones: [], address: "", lat: null, lng: null, openingHours: {}, holidays: [], appointmentRequired: false, socialLinks: {} });
  });
  it("detailsFrom copies the shared fields and fills gaps", () => {
    expect(detailsFrom({ photos: ["/uploads/a.jpg"], lat: 6.9, name: "ignored" } as any)).toEqual({ ...emptyDetails(), photos: ["/uploads/a.jpg"], lat: 6.9 });
  });
  it("detailsBody trims social links and drops blank ones", () => {
    const body = detailsBody({ ...emptyDetails(), socialLinks: { facebook: " https://facebook.com/x ", instagram: "  ", website: "" } });
    expect(body.socialLinks).toEqual({ facebook: "https://facebook.com/x" });
  });
  it("detailsFrom defaults social links to none", () => {
    expect(detailsFrom({}).socialLinks).toEqual({});
    expect(detailsFrom({ socialLinks: { facebook: "https://f.com/a" } }).socialLinks).toEqual({ facebook: "https://f.com/a" });
  });
  it("detailsBody drops blank phones and incomplete holidays and labels unnamed ones", () => {
    const body = detailsBody({ ...emptyDetails(), phones: [" 0771234567 ", " ", ""], holidays: [{ date: "2026-12-25", label: " Xmas " }, { date: "", label: "none" }, { date: "2027-01-01", label: "" }] });
    expect(body.phones).toEqual(["0771234567"]);
    expect(body.holidays).toEqual([{ date: "2026-12-25", label: "Xmas" }, { date: "2027-01-01", label: "Closed" }]);
  });
  it("csv splits and trims", () => expect(csv("a, b ,, c")).toEqual(["a", "b", "c"]));
  it("hasBadHours flags open >= close but ignores closed days", () => {
    expect(hasBadHours({ mon: { open: "09:00", close: "17:00" }, sat: null })).toBe(false);
    expect(hasBadHours({ mon: { open: "17:00", close: "09:00" } })).toBe(true);
    expect(hasBadHours({ mon: { open: "09:00", close: "09:00" } })).toBe(true);
  });
});
