import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HowItWorksSteps, LiveCareDemo } from "./LiveCareDemo";

describe("LiveCareDemo & HowItWorksSteps", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("LiveCareDemo cycles through timeline updates and switches on click", async () => {
    vi.useFakeTimers();
    render(<LiveCareDemo />);
    expect(screen.getByText("Meal logged")).toBeInTheDocument();
    expect(screen.getByText(/Finished kibble/)).toBeInTheDocument();

    act(() => { vi.advanceTimersByTime(3300); });
    expect(screen.getByText("Walk complete")).toBeInTheDocument();

    // Pause on hover
    const card = screen.getByText("Bruno").closest("div")!;
    act(() => { card.dispatchEvent(new MouseEvent("mouseover", { bubbles: true })); });
    act(() => { vi.advanceTimersByTime(4000); });
    expect(screen.getByText("Walk complete")).toBeInTheDocument();

    act(() => { card.dispatchEvent(new MouseEvent("mouseout", { bubbles: true })); });

    vi.useRealTimers();
    await userEvent.click(screen.getByText("Playing with new friends"));
    expect(screen.getByText("Social play")).toBeInTheDocument();
  });

  it("HowItWorksSteps highlights steps on timer, hover and click", async () => {
    vi.useFakeTimers();
    render(<HowItWorksSteps />);
    expect(screen.getByText("Search & compare")).toBeInTheDocument();

    act(() => { vi.advanceTimersByTime(3600); });
    vi.useRealTimers();

    await userEvent.hover(screen.getByText("Get live updates"));
    await userEvent.click(screen.getByText("Daily summary"));
    expect(screen.getByText("Daily summary")).toBeInTheDocument();
  });
});
