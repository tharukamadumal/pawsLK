import { render, screen } from "@testing-library/react";
import { Badge, Button, Card, Field, Logo, PageTitle, Stars, inputCls, statusTone } from "./ui";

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
    expect(save).toHaveClass("btn-sheen", "hover:scale-[1.02]", "active:scale-[0.98]");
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
  it("Field labels its input and includes floating label and animated focus control", () => {
    const { container } = render(<Field label="Name"><input className={inputCls} /></Field>);
    const input = screen.getByLabelText("Name");
    expect(input).toBeInTheDocument();
    expect(input).toHaveClass("input-interactive");
    expect(container.querySelector(".field-label")).toBeInTheDocument();
    expect(container.querySelector(".field-control")).toBeInTheDocument();
  });
  it("Card and Badge render children and track mouse position for spotlight", () => {
    const { container } = render(<Card><Badge tone="green">ok</Badge><Badge>default</Badge></Card>);
    expect(screen.getByText("ok")).toBeInTheDocument();
    expect(screen.getByText("default")).toBeInTheDocument();
    const card = container.firstElementChild as HTMLElement;
    expect(card).toHaveClass("spotlight-card", "hover:-translate-y-1", "hover:border-brand-500/40", "hover:shadow-pop");
    card.dispatchEvent(new MouseEvent("mousemove", { bubbles: true, clientX: 40, clientY: 50 }));
    expect(card.style.getPropertyValue("--mouse-x")).toBe("40px");
  });
});
