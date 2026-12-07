import { render, screen } from "@testing-library/react";
import { CardGridSkeleton, CardSkeleton, EmptyState, PageSkeleton, Skeleton, Spinner } from "./feedback";

describe("feedback", () => {
  it("Skeleton is decorative", () => {
    const { container } = render(<Skeleton className="h-4" />);
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
    expect(container.firstElementChild).toHaveClass("skeleton", "h-4");
  });
  it("CardSkeleton renders a card-shaped placeholder", () => {
    const { container } = render(<CardSkeleton />);
    expect(container.querySelectorAll(".skeleton").length).toBeGreaterThan(3);
  });
  it("CardGridSkeleton announces loading and renders the requested count", () => {
    const { container } = render(<CardGridSkeleton count={2} label="Loading things…" />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading things…");
    expect(container.querySelectorAll(".rounded-2xl.border")).toHaveLength(2);
  });
  it("CardGridSkeleton defaults to six cards", () => {
    const { container } = render(<CardGridSkeleton />);
    expect(container.querySelectorAll(".rounded-2xl.border")).toHaveLength(6);
  });
  it("Spinner spins", () => {
    const { container } = render(<Spinner />);
    expect(container.querySelector("svg")).toHaveClass("animate-spin");
  });
  it("EmptyState shows title, hint and action", () => {
    render(<EmptyState title="Nothing here" hint="Try again" action={<button>Reset</button>} />);
    expect(screen.getByRole("heading", { name: "Nothing here" })).toBeInTheDocument();
    expect(screen.getByText("Try again")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reset" })).toBeInTheDocument();
  });
  it("EmptyState works with only a title and accepts a custom icon", () => {
    render(<EmptyState title="Empty" icon={<span data-testid="ic" />} />);
    expect(screen.getByTestId("ic")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
  it("PageSkeleton announces loading", () => {
    render(<PageSkeleton />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading…");
  });
});
