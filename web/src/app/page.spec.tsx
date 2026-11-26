import { render, screen } from "@testing-library/react";
import { provider, routeFetch, trainer } from "@/test/helpers";
import { fetchMock, setup, teardown } from "@/test/page";
import Landing from "./page";

vi.mock("@/lib/auth", () => ({ useAuth: () => ({ guest: vi.fn() }), homeFor: () => "/owner" }));

beforeEach(setup); afterEach(teardown);

describe("Landing page", () => {
  it("shows live providers and sends sign-up links to /register", async () => {
    routeFetch(fetchMock, { "/providers": [provider({ name: "Happy Tails" })], "/trainers": [trainer({ name: "Pawfect Academy" })] });
    render(<Landing />);
    expect(await screen.findByText("Happy Tails")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Get started" })).toHaveAttribute("href", "/register");
    expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: "Try it as an owner" })).toHaveAttribute("href", "/register?role=owner");
    expect(screen.getByRole("link", { name: "Become a provider" })).toHaveAttribute("href", "/register?role=provider");
  });
  it("puts the five main services up front", () => {
    routeFetch(fetchMock, { "/providers": [], "/trainers": [] });
    render(<Landing />);
    const hrefs = ["Pet Boarding", "Pet Daycare", "Pet Training", "Animal Clinic", "Pet Shops"].map((n) => screen.getByRole("link", { name: n }).getAttribute("href"));
    expect(hrefs).toEqual(["/providers?type=Boarding", "/providers?type=Daycare", "/trainers", "/places?kind=clinic", "/places?kind=shop"]);
  });
  it("offers guest access next to log in and get started", () => {
    routeFetch(fetchMock, { "/providers": [], "/trainers": [] });
    render(<Landing />);
    expect(screen.getAllByRole("button", { name: /View as Guest/ }).length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: "Log in" })).toBeInTheDocument();
  });
  it("links WatchMyPaws social pages and has no app-store buttons", () => {
    routeFetch(fetchMock, { "/providers": [], "/trainers": [] });
    render(<Landing />);
    expect(screen.getByRole("link", { name: "WatchMyPaws on Facebook" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "WatchMyPaws on Instagram" })).toBeInTheDocument();
  });
  it("offers the app downloads between the closing call to action and the footer, not in the footer", () => {
    routeFetch(fetchMock, { "/providers": [], "/trainers": [] });
    const { container } = render(<Landing />);
    expect(screen.getAllByRole("button", { name: "Download the Android app" })).toHaveLength(1);
    expect(screen.getAllByRole("button", { name: "Download the iOS app" })).toHaveLength(1);
    const footer = container.querySelector("footer")!;
    expect(footer.querySelector("button")).toBeNull();
    const cta = screen.getByRole("heading", { name: "Ready for stress-free pet care?" });
    const apps = screen.getByRole("heading", { name: /Get the WatchMyPaws app/ });
    expect(cta.compareDocumentPosition(apps) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(apps.compareDocumentPosition(footer) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it("shows the closing call to action in white", () => {
    routeFetch(fetchMock, { "/providers": [], "/trainers": [] });
    render(<Landing />);
    expect(screen.getByRole("heading", { name: "Ready for stress-free pet care?" })).toHaveClass("text-white");
  });
  it("describes what pet shops sell", () => {
    routeFetch(fetchMock, { "/providers": [], "/trainers": [] });
    render(<Landing />);
    expect(screen.getByText(/Pet food, shampoo, belts, gifts, medicine/)).toBeInTheDocument();
  });
  it("promotes pet training with live trainers and links", async () => {
    routeFetch(fetchMock, { "/providers": [], "/trainers": [trainer({ name: "Pawfect Academy" })] });
    render(<Landing />);
    expect(await screen.findByText("Pawfect Academy")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Find a trainer →" })).toHaveAttribute("href", "/trainers");
    expect(screen.getByRole("link", { name: "Become a trainer →" })).toHaveAttribute("href", "/register?role=trainer");
    expect(screen.getByRole("link", { name: "Pet training" })).toHaveAttribute("href", "#training");
  });
  it("links to clinic and shop browsing and to business registration", async () => {
    routeFetch(fetchMock, { "/providers": [], "/trainers": [] });
    render(<Landing />);
    expect(screen.getByRole("link", { name: "Find an animal clinic" })).toHaveAttribute("href", "/places?kind=clinic");
    expect(screen.getByRole("link", { name: "Find a pet shop" })).toHaveAttribute("href", "/places?kind=shop");
    expect(screen.getByRole("link", { name: "List your clinic or shop →" })).toHaveAttribute("href", "/register?role=business");
    expect(screen.getByRole("link", { name: "Clinics & shops" })).toHaveAttribute("href", "/places");
  });
});
