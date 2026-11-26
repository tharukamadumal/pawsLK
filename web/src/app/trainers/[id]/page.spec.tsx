import { act, render, screen } from "@testing-library/react";
import { Suspense } from "react";
import { authState, fail, routeFetch, trainer } from "@/test/helpers";
import { auth, fetchMock, setup, teardown } from "@/test/page";
import TrainerPage from "./page";

vi.mock("@/lib/auth", () => ({ useAuth: () => auth.current }));
beforeEach(() => { setup(); auth.current = authState(null); }); afterEach(teardown);
const view = () => act(async () => { render(<Suspense fallback="…"><TrainerPage params={Promise.resolve({ id: "t1" })} /></Suspense>); });

describe("Trainer detail page", () => {
  it("shows the trainer's profile and credentials", async () => {
    routeFetch(fetchMock, { "/trainers/t1": trainer() });
    await view();
    expect(await screen.findByRole("heading", { name: "Pawfect Academy" })).toBeInTheDocument();
    expect(screen.getByText("Training company")).toBeInTheDocument();
    expect(screen.getByText("Great training")).toBeInTheDocument();
    expect(screen.getByText("12 years")).toBeInTheDocument();
    expect(screen.getByText("CPDT-KA")).toBeInTheDocument();
    expect(screen.getByText("English, Sinhala")).toBeInTheDocument();
    expect(screen.getByText("42 Havelock Rd")).toBeInTheDocument();
    expect(screen.getByText(/At centre, Online · 60 min each/)).toBeInTheDocument();
  });
  it("uses singular wording for one year and handles missing details", async () => {
    routeFetch(fetchMock, { "/trainers/t1": trainer({ experienceYears: 1, certifications: "", languages: [], address: "", about: "" }) });
    await view();
    expect(await screen.findByText("1 year")).toBeInTheDocument();
    expect(screen.getByText("No description yet.")).toBeInTheDocument();
  });
  it("prompts visitors to log in instead of showing the form", async () => {
    routeFetch(fetchMock, { "/trainers/t1": trainer() });
    await view();
    expect(await screen.findByRole("link", { name: "Log in or register" })).toBeInTheDocument();
  });
  it("shows not found for unknown trainers", async () => {
    routeFetch(fetchMock, { "/trainers/t1": fail(404, "Trainer not found") });
    await view();
    expect(await screen.findByText("Trainer not found.")).toBeInTheDocument();
  });

  it("shows hours, phone and the Google Maps link", async () => {
    routeFetch(fetchMock, { "/trainers/t1": trainer({ phones: ["+94 11 258 7711"], lat: 6.89, lng: 79.85, openingHours: { mon: { open: "08:00", close: "19:00" } } }) });
    await view();
    expect(await screen.findByText("8:00 AM – 7:00 PM")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "+94 11 258 7711" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Open in Google Maps/ })).toHaveAttribute("href", expect.stringContaining("6.89,79.85"));
  });
  it("shows the photo gallery when photos exist", async () => {
    routeFetch(fetchMock, { "/trainers/t1": trainer({ photos: ["/uploads/a.jpg"] }) });
    await view();
    expect(await screen.findByRole("img", { name: /Pawfect Academy photo 1 of 1/ })).toBeInTheDocument();
  });
});
