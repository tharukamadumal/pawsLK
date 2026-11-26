import { render, screen } from "@testing-library/react";
import { details } from "@/test/helpers";
import ListingInfo from "./ListingInfo";

const monday10am = new Date("2026-11-02T10:00:00");
const hours = { mon: { open: "09:00", close: "17:00" }, tue: null };
const view = (over = {}, props = {}) => render(<ListingInfo name="City Vet" d={details(over) as any} now={monday10am} {...props} />);

describe("ListingInfo", () => {
  it("shows the photo gallery or a placeholder", () => {
    view({ photos: ["/uploads/a.jpg"] });
    expect(screen.getByRole("img", { name: /City Vet photo 1 of 1/ })).toBeInTheDocument();
  });
  it("can hide the gallery", () => {
    view({}, { showGallery: false });
    expect(screen.queryByText("No photos yet")).not.toBeInTheDocument();
  });
  it("links to the listing's social pages and skips the empty ones", () => {
    view({ socialLinks: { facebook: "https://facebook.com/cityvet", instagram: "https://instagram.com/cityvet", tiktok: "" } });
    expect(screen.getByRole("link", { name: /Facebook/ })).toHaveAttribute("href", "https://facebook.com/cityvet");
    expect(screen.getByRole("link", { name: /Facebook/ })).toHaveAttribute("rel", expect.stringContaining("noopener"));
    expect(screen.getByRole("link", { name: /Instagram/ })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /TikTok/ })).not.toBeInTheDocument();
    expect(screen.queryByText("No contact details added yet.")).not.toBeInTheDocument();
  });
  it("shows an Open now badge during opening hours", () => {
    view({ openingHours: hours });
    expect(screen.getByText("Open now")).toBeInTheDocument();
  });
  it("shows Closed now outside hours", () => {
    render(<ListingInfo name="X" d={details({ openingHours: hours }) as any} now={new Date("2026-11-02T20:00:00")} />);
    expect(screen.getByText("Closed now")).toBeInTheDocument();
  });
  it("explains a holiday closure", () => {
    view({ openingHours: hours, holidays: [{ date: "2026-11-02", label: "Poya day" }] });
    expect(screen.getByText("Closed today · Poya day")).toBeInTheDocument();
  });
  it("shows no open/closed badge when hours are not set", () => {
    view();
    expect(screen.queryByText(/Open now|Closed now/)).not.toBeInTheDocument();
  });
  it("says whether an appointment is needed", () => {
    view({ appointmentRequired: true });
    expect(screen.getByText("Appointment required")).toBeInTheDocument();
  });
  it("says walk-ins are welcome otherwise", () => {
    view();
    expect(screen.getByText("Walk-ins welcome")).toBeInTheDocument();
  });
  it("lists address and callable phone numbers", () => {
    view({ address: "12 Main St", phones: ["+94 11 234 5678", "077 123 4567"] });
    expect(screen.getByText("12 Main St")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "+94 11 234 5678" })).toHaveAttribute("href", "tel:+94112345678");
    expect(screen.getByRole("link", { name: "077 123 4567" })).toHaveAttribute("href", "tel:0771234567");
  });
  it("opens the exact location in Google Maps in a new tab", () => {
    view({ lat: 6.9271, lng: 79.8612 });
    const link = screen.getByRole("link", { name: /Open in Google Maps/ });
    expect(link).toHaveAttribute("href", "https://www.google.com/maps/search/?api=1&query=6.9271,79.8612");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });
  it("falls back to an address search when there are no coordinates", () => {
    view({ address: "12 Main St" });
    expect(screen.getByRole("link", { name: /Open in Google Maps/ })).toHaveAttribute("href", expect.stringContaining("City%20Vet%2012%20Main%20St"));
  });
  it("shows a note when there are no contact details", () => {
    view();
    expect(screen.getByText("No contact details added yet.")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Google Maps/ })).not.toBeInTheDocument();
  });
  it("shows a weekly hours table and upcoming holidays only", () => {
    view({ openingHours: hours, holidays: [{ date: "2026-10-01", label: "Past" }, { date: "2026-12-25", label: "Christmas" }] });
    expect(screen.getByText("9:00 AM – 5:00 PM")).toBeInTheDocument();
    expect(screen.getAllByText("Closed").length).toBeGreaterThanOrEqual(6);
    expect(screen.getByText("25 Dec · Christmas")).toBeInTheDocument();
    expect(screen.queryByText(/Past/)).not.toBeInTheDocument();
  });
  it("omits the hours card when none are set", () => {
    view();
    expect(screen.queryByText("Opening hours")).not.toBeInTheDocument();
  });
});
