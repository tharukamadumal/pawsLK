import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { authState, calls, fail, pet, routeFetch, trainer } from "@/test/helpers";
import { auth, fetchMock, setup, teardown } from "@/test/page";
import TrainingRequestForm from "./TrainingRequestForm";

vi.mock("@/lib/auth", () => ({ useAuth: () => auth.current }));
beforeEach(setup); afterEach(teardown);
const t = trainer() as any;

async function fill() {
  await screen.findByRole("option", { name: /Bruno/ });
  await userEvent.type(screen.getByLabelText("Start date"), "2026-12-01");
}

describe("TrainingRequestForm", () => {
  it("asks anonymous visitors to log in", () => {
    auth.current = authState(null);
    render(<TrainingRequestForm t={t} />);
    expect(screen.getByRole("link", { name: "Log in or register" })).toHaveAttribute("href", "/login");
  });
  it("tells guests they cannot book", () => {
    auth.current = authState("guest");
    render(<TrainingRequestForm t={t} />);
    expect(screen.getByText(/Guests can browse but not book/)).toBeInTheDocument();
  });
  it("tells trainers and providers to use an owner account", () => {
    auth.current = authState("trainer");
    render(<TrainingRequestForm t={t} />);
    expect(screen.getByText(/Sign in as a pet owner/)).toBeInTheDocument();
  });
  it("prompts owners without pets to add one", async () => {
    routeFetch(fetchMock, { "/pets": [] });
    render(<TrainingRequestForm t={t} />);
    expect(await screen.findByText(/Add a pet first/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send request" })).toBeDisabled();
  });
  it("offers the trainer's programmes and session types", async () => {
    routeFetch(fetchMock, { "/pets": [pet()] });
    render(<TrainingRequestForm t={t} />);
    await screen.findByRole("option", { name: /Bruno/ });
    expect(screen.getByRole("option", { name: "Puppy training" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Online" })).toBeInTheDocument();
  });
  it("needs a start date before submitting", async () => {
    routeFetch(fetchMock, { "/pets": [pet()] });
    render(<TrainingRequestForm t={t} />);
    await screen.findByRole("option", { name: /Bruno/ });
    expect(screen.getByRole("button", { name: "Send request" })).toBeDisabled();
  });
  it("updates the estimated total with the number of sessions", async () => {
    routeFetch(fetchMock, { "/pets": [pet()] });
    render(<TrainingRequestForm t={t} />);
    await fill();
    expect(screen.getByText("LKR 4,500")).toBeInTheDocument();
    const n = screen.getByLabelText("Sessions");
    await userEvent.clear(n); await userEvent.type(n, "4");
    expect(screen.getByText("LKR 18,000")).toBeInTheDocument();
  });
  it("submits the request and shows confirmation", async () => {
    routeFetch(fetchMock, { "/pets": [pet()], "POST /training-bookings": { id: "tb1" } });
    render(<TrainingRequestForm t={t} />);
    await fill();
    await userEvent.selectOptions(screen.getByLabelText("Programme"), "Puppy training");
    await userEvent.selectOptions(screen.getByLabelText("Session type"), "Online");
    await userEvent.click(screen.getByRole("button", { name: "Send request" }));
    expect(await screen.findByText("Request sent!")).toBeInTheDocument();
    const body = JSON.parse(fetchMock.mock.calls.find((c) => c[1]?.method === "POST")![1].body);
    expect(body).toMatchObject({ trainerId: "t1", petId: "pet1", programme: "Puppy training", mode: "Online", startDate: "2026-12-01", sessions: 1 });
    expect(calls(fetchMock)).toContain("POST /training-bookings");
  });
  it("shows API errors", async () => {
    routeFetch(fetchMock, { "/pets": [pet()], "POST /training-bookings": fail(400, "Programme not offered by this trainer") });
    render(<TrainingRequestForm t={t} />);
    await fill();
    await userEvent.click(screen.getByRole("button", { name: "Send request" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Programme not offered");
  });
});
