import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Carousel from "./Carousel";

describe("Carousel", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders nothing when items is empty", () => {
    const { container } = render(<Carousel items={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it("navigates with Next, Previous, dot buttons, and item clicks", async () => {
    render(<Carousel label="Reviews" autoPlayMs={0} items={[<p key="1">One</p>, <p key="2">Two</p>, <p key="3">Three</p>]} />);
    expect(screen.getByRole("button", { name: "Reviews slide 1" })).toHaveAttribute("aria-current", "true");

    await userEvent.click(screen.getByRole("button", { name: "Next Reviews" }));
    expect(screen.getByRole("button", { name: "Reviews slide 2" })).toHaveAttribute("aria-current", "true");

    await userEvent.click(screen.getByRole("button", { name: "Previous Reviews" }));
    expect(screen.getByRole("button", { name: "Reviews slide 1" })).toHaveAttribute("aria-current", "true");

    await userEvent.click(screen.getByRole("button", { name: "Reviews slide 3" }));
    expect(screen.getByRole("button", { name: "Reviews slide 3" })).toHaveAttribute("aria-current", "true");

    await userEvent.click(screen.getByText("Two"));
    expect(screen.getByRole("button", { name: "Reviews slide 2" })).toHaveAttribute("aria-current", "true");
  });

  it("auto-advances slides and pauses on hover", () => {
    vi.useFakeTimers();
    render(<Carousel label="Featured" autoPlayMs={2000} items={[<p key="1">A</p>, <p key="2">B</p>]} />);
    const region = screen.getByRole("region", { name: "Featured" });

    act(() => { vi.advanceTimersByTime(2100); });
    expect(screen.getByRole("button", { name: "Featured slide 2" })).toHaveAttribute("aria-current", "true");

    // Pause on mouseEnter
    act(() => { region.dispatchEvent(new MouseEvent("mouseover", { bubbles: true })); });
    act(() => { vi.advanceTimersByTime(4000); });
    expect(screen.getByRole("button", { name: "Featured slide 2" })).toHaveAttribute("aria-current", "true");

    // Resume on mouseLeave
    act(() => { region.dispatchEvent(new MouseEvent("mouseout", { bubbles: true })); });
    act(() => { vi.advanceTimersByTime(2100); });
    expect(screen.getByRole("button", { name: "Featured slide 1" })).toHaveAttribute("aria-current", "true");
  });
});
