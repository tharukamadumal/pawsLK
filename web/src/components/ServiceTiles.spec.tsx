import { render, screen } from "@testing-library/react";
import ServiceTiles from "./ServiceTiles";

describe("ServiceTiles", () => {
  it("renders a link for each main service", () => {
    render(<ServiceTiles />);
    expect(screen.getAllByRole("link").map((a) => a.getAttribute("aria-label"))).toEqual(["Pet Boarding", "Pet Daycare", "Pet Training", "Animal Clinic", "Pet Shops"]);
    expect(screen.getByRole("link", { name: "Pet Shops" })).toHaveAttribute("href", "/places?kind=shop");
  });
  it("draws the boarding icon from an image and the others as emoji", () => {
    const { container } = render(<ServiceTiles />);
    expect(container.querySelectorAll("img")).toHaveLength(1);
    expect(container.querySelector("img")).toHaveAttribute("src", "/icons/boarding.svg");
  });
  it("hides descriptions in compact mode", () => {
    const { rerender } = render(<ServiceTiles />);
    expect(screen.getByText(/Food, shampoo, belts, gifts, medicine/)).toBeInTheDocument();
    rerender(<ServiceTiles compact />);
    expect(screen.queryByText(/Food, shampoo/)).not.toBeInTheDocument();
  });
});
