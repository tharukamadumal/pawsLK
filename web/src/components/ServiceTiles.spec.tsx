import { render, screen } from "@testing-library/react";
import ServiceTiles from "./ServiceTiles";

describe("ServiceTiles", () => {
  it("renders a link for each main service", () => {
    render(<ServiceTiles />);
    expect(screen.getAllByRole("link").map((a) => a.getAttribute("aria-label"))).toEqual(["Pet Boarding", "Pet Daycare", "Pet Training", "Animal Clinic", "Pet Shops"]);
    expect(screen.getByRole("link", { name: "Pet Shops" })).toHaveAttribute("href", "/places?kind=shop");
  });
  it("draws every service with a line icon instead of emoji or images", () => {
    const { container } = render(<ServiceTiles />);
    expect(container.querySelectorAll("img")).toHaveLength(0);
    expect(container.querySelectorAll("svg[aria-hidden='true']").length).toBeGreaterThanOrEqual(5);
  });
  it("hides descriptions in compact mode", () => {
    const { rerender } = render(<ServiceTiles />);
    expect(screen.getByText(/Food, shampoo, belts, gifts, medicine/)).toBeInTheDocument();
    rerender(<ServiceTiles compact />);
    expect(screen.queryByText(/Food, shampoo/)).not.toBeInTheDocument();
  });
});
