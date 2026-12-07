import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Badge, Button, Card, Field, Input, Logo, PageTitle, Select, Sparkline, StatCard, Stars, Stepper, Textarea, inputCls, statusTone } from "./ui";

describe("ui", () => {
  it("statusTone maps booking statuses to colours", () => {
    expect([statusTone("requested"), statusTone("confirmed"), statusTone("checked_in"), statusTone("completed"), statusTone("cancelled"), statusTone("?")])
      .toEqual(["amber", "blue", "green", "gray", "red", "gray"]);
  });
  it("Button renders a link when href is given", () => {
    render(<Button href="/x">Go</Button>);
    expect(screen.getByRole("link", { name: "Go" })).toHaveAttribute("href", "/x");
  });
  it("Button renders a button otherwise and supports variants", () => {
    render(<><Button disabled>Save</Button><Button variant="secondary">Cancel</Button><Button variant="danger">Delete</Button></>);
    const save = screen.getByRole("button", { name: "Save" });
    expect(save).toBeDisabled();
    expect(save).toHaveClass("active:scale-[0.98]");
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
  });
  it("Logo renders compact and full variants", () => {
    const { rerender } = render(<Logo />);
    expect(screen.getByText("Paws")).toBeInTheDocument();
    rerender(<Logo full href="/home" />);
    expect(screen.getByRole("img", { name: "WatchMyPaws" })).toBeInTheDocument();
  });
  it("Stars shows rating and review count", () => {
    render(<Stars rating={4.5} reviews={10} />);
    expect(screen.getByText("4.5")).toBeInTheDocument();
    expect(screen.getByText("(10)")).toBeInTheDocument();
  });
  it("PageTitle renders title, subtitle and action", () => {
    render(<PageTitle title="T" sub="S" action={<button>A</button>} />);
    expect(screen.getByRole("heading", { name: "T" })).toBeInTheDocument();
    expect(screen.getByText("S")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "A" })).toBeInTheDocument();
  });
  it("Button shows a spinner and disables itself while loading", async () => {
    const onClick = vi.fn();
    render(<Button loading onClick={onClick}>Save</Button>);
    const b = screen.getByRole("button", { name: "Save" });
    expect(b).toBeDisabled();
    expect(b).toHaveAttribute("aria-busy", "true");
    expect(b.querySelector("svg.animate-spin")).toBeInTheDocument();
    await userEvent.click(b);
    expect(onClick).not.toHaveBeenCalled();
  });
  it("Field labels its input", () => {
    render(<Field label="Name"><input className={inputCls} /></Field>);
    expect(screen.getByLabelText("Name")).toBeInTheDocument();
  });
  it("Input and Select apply the shared field style and pass props through", () => {
    render(<><Input aria-label="city" className="extra" placeholder="City" /><Select aria-label="kind"><option>A</option></Select></>);
    expect(screen.getByLabelText("city")).toHaveClass("extra", "focus:ring-brand-500/15");
    expect(screen.getByPlaceholderText("City")).toBeInTheDocument();
    expect(screen.getByLabelText("kind")).toHaveClass("rounded-xl");
  });
  it("Card and Badge render children on a token-based surface", () => {
    const { container } = render(<Card><Badge tone="green">ok</Badge><Badge>default</Badge></Card>);
    expect(screen.getByText("ok")).toBeInTheDocument();
    expect(screen.getByText("default")).toBeInTheDocument();
    expect(container.firstElementChild).toHaveClass("bg-surface", "hover:shadow-pop");
  });
  it("Textarea shares the field style", () => {
    render(<Textarea aria-label="notes" />);
    expect(screen.getByLabelText("notes")).toHaveClass("rounded-xl");
  });
  it("Sparkline draws one point per value and copes with a flat series", () => {
    const { container, rerender } = render(<Sparkline values={[0, 2, 1]} />);
    expect(container.querySelector("polyline")!.getAttribute("points")!.split(" ")).toHaveLength(3);
    rerender(<Sparkline values={[0, 0]} />);
    expect(container.querySelector("polyline")).toBeInTheDocument();
    rerender(<Sparkline values={[3]} />);
    expect(container.querySelector("polyline")!.getAttribute("points")).toMatch(/^50,/);
  });
  it("StatCard shows value, label, hint and a trend only when there are enough points", () => {
    const { container, rerender } = render(<StatCard label="Upcoming" value={4} hint="next 7 days" spark={[1, 2, 3]} />);
    expect(screen.getByText("4")).toBeInTheDocument();
    expect(screen.getByText("Upcoming")).toBeInTheDocument();
    expect(screen.getByText("next 7 days")).toBeInTheDocument();
    expect(container.querySelector("svg")).toBeInTheDocument();
    rerender(<StatCard label="Upcoming" value={4} spark={[1]} />);
    expect(container.querySelector("svg")).not.toBeInTheDocument();
  });
  it("Stepper marks finished steps and the current one", () => {
    render(<Stepper label="Progress" steps={[{ label: "A", done: true }, { label: "B", done: false }, { label: "C", done: false }]} />);
    const items = screen.getAllByRole("listitem");
    expect(items[0]).not.toHaveAttribute("aria-current");
    expect(items[1]).toHaveAttribute("aria-current", "step");
    expect(items[2]).not.toHaveAttribute("aria-current");
    expect(screen.getByText("(done)", { exact: false })).toBeInTheDocument();
  });
});
