import { act, render, screen } from "@testing-library/react";
import { Suspense } from "react";
import { authState, fail, provider, routeFetch } from "@/test/helpers";
import { auth, fetchMock, setup, teardown } from "@/test/page";
import ProviderPage from "./page";

vi.mock("@/lib/auth", () => ({ useAuth: () => auth.current }));
beforeEach(() => { setup(); auth.current = authState(null); }); afterEach(teardown);
const view = () => act(async () => { render(<Suspense fallback="…"><ProviderPage params={Promise.resolve({ id: "p1" })} /></Suspense>); });

describe("Provider detail page", () => {
  it("shows the provider profile", async () => {
    routeFetch(fetchMock, { "/providers/p1": provider() });
    await view();
    expect(await screen.findByRole("heading", { name: "Happy Tails" })).toBeInTheDocument();
    expect(screen.getByText("Nice place")).toBeInTheDocument();
    expect(screen.getByText("Free up to 48h")).toBeInTheDocument();
    expect(screen.getByText("Overnight boarding")).toBeInTheDocument();
    expect(screen.getByText(/Accepts: Dogs/)).toBeInTheDocument();
  });
  it("prompts visitors to log in instead of showing the form", async () => {
    routeFetch(fetchMock, { "/providers/p1": provider() });
    await view();
    expect(await screen.findByRole("link", { name: "Log in or register" })).toBeInTheDocument();
  });
  it("shows not found for unknown providers", async () => {
    routeFetch(fetchMock, { "/providers/p1": fail(404, "Provider not found") });
    await view();
    expect(await screen.findByText("Provider not found.")).toBeInTheDocument();
  });

  it("shows hours, phone and the Google Maps link", async () => {
    routeFetch(fetchMock, { "/providers/p1": provider({ phones: ["+94 11 234 5678"], address: "14 Alexandra Place", lat: 6.9, lng: 79.8, openingHours: { mon: { open: "07:00", close: "19:00" } }, appointmentRequired: true }) });
    await view();
    expect(await screen.findByText("7:00 AM – 7:00 PM")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "+94 11 234 5678" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Open in Google Maps/ })).toHaveAttribute("href", expect.stringContaining("6.9,79.8"));
    expect(screen.getByText("Appointment required")).toBeInTheDocument();
  });
  it("shows the photo gallery instead of the stock illustration when photos exist", async () => {
    routeFetch(fetchMock, { "/providers/p1": provider({ photos: ["/uploads/a.jpg", "/uploads/b.jpg"] }) });
    await view();
    expect(await screen.findByRole("img", { name: /Happy Tails photo 1 of 2/ })).toBeInTheDocument();
    expect(screen.queryByAltText("Boarding illustration")).not.toBeInTheDocument();
  });
  it("uses the stock illustration when there are no photos", async () => {
    routeFetch(fetchMock, { "/providers/p1": provider() });
    await view();
    expect(await screen.findByAltText("Boarding illustration")).toBeInTheDocument();
  });
});
