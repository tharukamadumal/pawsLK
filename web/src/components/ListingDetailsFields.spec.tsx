import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Details, emptyDetails } from "@/lib/listing";
import ListingDetailsFields from "./ListingDetailsFields";

/** Keeps state like a real parent so typed input accumulates. */
function Harness({ initial = emptyDetails(), onValue }: { initial?: Details; onValue: (d: Details) => void }) {
  const [d, setD] = useState(initial);
  return <ListingDetailsFields value={d} onChange={(n) => { setD(n); onValue(n); }} name="City Vet" />;
}
const last = (fn: ReturnType<typeof vi.fn>) => fn.mock.calls.at(-1)![0] as Details;

describe("ListingDetailsFields", () => {
  it("edits phone numbers as a list", async () => {
    const onValue = vi.fn();
    render(<Harness onValue={onValue} />);
    await userEvent.type(screen.getByLabelText(/Contact numbers/), "0771234567, 011 2345678");
    expect(last(onValue).phones).toEqual(["0771234567", "011 2345678"]);
  });
  it("edits social links per network", async () => {
    const onValue = vi.fn();
    render(<Harness onValue={onValue} />);
    await userEvent.type(screen.getByLabelText("Facebook"), "https://facebook.com/cityvet");
    await userEvent.type(screen.getByLabelText("Instagram"), "https://instagram.com/cityvet");
    expect(last(onValue).socialLinks).toEqual({ facebook: "https://facebook.com/cityvet", instagram: "https://instagram.com/cityvet" });
  });
  it("edits the address", async () => {
    const onValue = vi.fn();
    render(<Harness onValue={onValue} />);
    await userEvent.type(screen.getByLabelText("Address"), "12 Main St");
    expect(last(onValue).address).toBe("12 Main St");
  });
  it("sets latitude and longitude manually and can clear them", () => {
    const onValue = vi.fn();
    render(<Harness onValue={onValue} />);
    fireEvent.change(screen.getByLabelText("Latitude"), { target: { value: "6.9271" } });
    fireEvent.change(screen.getByLabelText("Longitude"), { target: { value: "79.8612" } });
    expect(last(onValue)).toMatchObject({ lat: 6.9271, lng: 79.8612 });
    fireEvent.change(screen.getByLabelText("Latitude"), { target: { value: "" } });
    expect(last(onValue).lat).toBeNull();
  });
  it("fills coordinates from a pasted Google Maps link", async () => {
    const onValue = vi.fn();
    render(<Harness onValue={onValue} />);
    fireEvent.change(screen.getByLabelText(/Paste a Google Maps link/), { target: { value: "https://www.google.com/maps/place/X/@7.2906,80.6337,17z" } });
    expect(last(onValue)).toMatchObject({ lat: 7.2906, lng: 80.6337 });
    expect(screen.getByLabelText("Latitude")).toHaveValue(7.2906);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
  it("explains when pasted text has no coordinates and keeps the old values", () => {
    const onValue = vi.fn();
    render(<Harness initial={{ ...emptyDetails(), lat: 1, lng: 2 }} onValue={onValue} />);
    fireEvent.change(screen.getByLabelText(/Paste a Google Maps link/), { target: { value: "not a link" } });
    expect(screen.getByRole("alert")).toHaveTextContent("Couldn't find coordinates");
    expect(onValue).not.toHaveBeenCalled();
  });
  it("offers a Google Maps check link once there is a location or address", async () => {
    render(<Harness onValue={() => {}} />);
    expect(screen.queryByRole("link", { name: /Check on Google Maps/ })).not.toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Address"), "12 Main St");
    const link = screen.getByRole("link", { name: /Check on Google Maps/ });
    expect(link).toHaveAttribute("href", expect.stringContaining("google.com/maps/search"));
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"));
  });
  it("toggles the appointment rule", async () => {
    const onValue = vi.fn();
    render(<Harness onValue={onValue} />);
    await userEvent.click(screen.getByRole("checkbox", { name: /Appointment required/ }));
    expect(last(onValue).appointmentRequired).toBe(true);
  });
  it("includes hours, holidays and photos editors wired to the value", async () => {
    const onValue = vi.fn();
    render(<Harness onValue={onValue} />);
    await userEvent.click(screen.getByLabelText("Monday open"));
    expect(last(onValue).openingHours).toEqual({ mon: { open: "09:00", close: "17:00" } });
    await userEvent.click(screen.getByRole("button", { name: "+ Add holiday" }));
    expect(last(onValue).holidays).toEqual([{ date: "", label: "" }]);
    expect(screen.getByText("0 / 6")).toBeInTheDocument();
  });
});
