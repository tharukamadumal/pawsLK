import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { fail, provider, routeFetch } from "@/test/helpers";
import { fetchMock, setup, teardown } from "@/test/page";
import Listing from "./page";

beforeEach(setup); afterEach(teardown);

/** The availability route includes a query string, so register it by prefix. */
function routes(extra: Record<string, unknown> = {}, days: { date: string; capacity: number }[] = []) {
  routeFetch(fetchMock, { "/provider/me": provider(), ...extra });
  const base = fetchMock.getMockImplementation()!;
  fetchMock.mockImplementation(async (url: string, init?: any) => (url.includes("/provider/me/availability?") ? { ok: true, status: 200, text: async () => JSON.stringify(days) } : base(url, init)));
}
const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const monthDays = () => { const t = new Date(); return Array.from({ length: new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate() }, (_, i) => ({ date: ymd(new Date(t.getFullYear(), t.getMonth(), i + 1)), capacity: 5 })); };

describe("Provider listing", () => {
  it("fills the form from the current listing", async () => {
    routes({}, monthDays());
    render(<Listing />);
    expect(await screen.findByLabelText("Business name")).toHaveValue("Happy Tails");
    expect(screen.getByLabelText(/Price per night/)).toHaveValue(3500);
    expect(screen.getByLabelText(/Services/)).toHaveValue("Overnight boarding");
  });
  it("saves edits with parsed lists and numbers", async () => {
    routes({ "PUT /provider/me": {} }, monthDays());
    render(<Listing />);
    const price = await screen.findByLabelText(/Price per night/);
    await userEvent.clear(price); await userEvent.type(price, "4200");
    const services = screen.getByLabelText(/Services/);
    await userEvent.clear(services); await userEvent.type(services, "Boarding, Grooming ,");
    await userEvent.click(screen.getByRole("button", { name: "Save listing" }));
    expect(await screen.findByText("Saved ✓")).toBeInTheDocument();
    const body = JSON.parse(fetchMock.mock.calls.find((c) => c[1]?.method === "PUT")![1].body);
    expect(body).toMatchObject({ price: 4200, services: ["Boarding", "Grooming"], species: ["Dogs"], capacity: 5 });
  });
  it("shows save errors", async () => {
    routes({ "PUT /provider/me": fail(400, "price must not be less than 0") }, monthDays());
    render(<Listing />);
    await userEvent.click(await screen.findByRole("button", { name: "Save listing" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("price must not be less than 0");
  });
  it("blocks a date and saves only the change", async () => {
    routes({ "PUT /provider/me/availability": {} }, monthDays());
    render(<Listing />);
    const save = await screen.findByRole("button", { name: "Save availability" });
    expect(save).toBeDisabled();
    await userEvent.click(await screen.findByRole("button", { name: "10" }));
    expect(screen.getByRole("button", { name: "10" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(save);
    expect(await screen.findByText("Availability saved ✓")).toBeInTheDocument();
    const body = JSON.parse(fetchMock.mock.calls.find((c) => c[1]?.method === "PUT" && c[0].includes("availability"))![1].body);
    expect(body.dates).toHaveLength(1);
    expect(body.dates[0]).toMatchObject({ capacity: 0 });
    expect(body.dates[0].date.endsWith("-10")).toBe(true);
  });
  it("unblocks a previously blocked date with the default capacity", async () => {
    const days = monthDays().map((d) => (d.date.endsWith("-12") ? { ...d, capacity: 0 } : d));
    routes({ "PUT /provider/me/availability": {} }, days);
    render(<Listing />);
    const day = await screen.findByRole("button", { name: "12" });
    await userEvent.click(day);
    await userEvent.click(screen.getByRole("button", { name: "Save availability" }));
    await screen.findByText("Availability saved ✓");
    const body = JSON.parse(fetchMock.mock.calls.find((c) => c[1]?.method === "PUT" && c[0].includes("availability"))![1].body);
    expect(body.dates[0]).toMatchObject({ capacity: 5 });
  });

  describe("shared listing details", () => {
    const withDetails = () => routes({ "PUT /provider/me": {} }, monthDays());
    it("loads photos, contact, location, hours and appointment rule from the listing", async () => {
      routeFetch(fetchMock, { "/provider/me": provider({ phones: ["+94 11 234 5678"], address: "14 Alexandra Place", lat: 6.9, lng: 79.8, appointmentRequired: true, openingHours: { mon: { open: "07:00", close: "19:00" } }, photos: ["/uploads/a.jpg"] }) });
      const base = fetchMock.getMockImplementation()!;
      fetchMock.mockImplementation(async (url: string, init?: any) => (url.includes("/provider/me/availability?") ? { ok: true, status: 200, text: async () => "[]" } : base(url, init)));
      render(<Listing />);
      expect(await screen.findByLabelText(/Contact numbers/)).toHaveValue("+94 11 234 5678");
      expect(screen.getByLabelText("Address")).toHaveValue("14 Alexandra Place");
      expect(screen.getByLabelText("Latitude")).toHaveValue(6.9);
      expect(screen.getByRole("checkbox", { name: /Appointment required/ })).toBeChecked();
      expect(screen.getByLabelText("Monday opens")).toHaveValue("07:00");
      expect(screen.getByText("1 / 6")).toBeInTheDocument();
    });
    it("saves the shared details together with the listing", async () => {
      withDetails();
      render(<Listing />);
      await userEvent.type(await screen.findByLabelText("Address"), "5 Beach Rd");
      await userEvent.click(screen.getByRole("checkbox", { name: /Appointment required/ }));
      await userEvent.click(screen.getByLabelText("Monday open"));
      await userEvent.click(screen.getByRole("button", { name: "Save listing" }));
      expect(await screen.findByText("Saved ✓")).toBeInTheDocument();
      const body = JSON.parse(fetchMock.mock.calls.find((c) => c[1]?.method === "PUT" && c[0].endsWith("/provider/me"))![1].body);
      expect(body).toMatchObject({ address: "5 Beach Rd", appointmentRequired: true, openingHours: { mon: { open: "09:00", close: "17:00" } }, photos: [], holidays: [] });
    });
    it("refuses to save invalid opening hours", async () => {
      routes({ "PUT /provider/me": {} }, monthDays());
      render(<Listing />);
      await userEvent.click(await screen.findByLabelText("Monday open"));
      fireEvent.change(screen.getByLabelText("Monday opens"), { target: { value: "18:00" } });
      await userEvent.click(screen.getByRole("button", { name: "Save listing" }));
      expect((await screen.findAllByRole("alert")).some((a) => /Fix the opening hours/.test(a.textContent!))).toBe(true);
      expect(fetchMock.mock.calls.some((c) => c[1]?.method === "PUT" && c[0].endsWith("/provider/me"))).toBe(false);
    });
  });
});
