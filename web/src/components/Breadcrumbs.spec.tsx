import { render, screen } from "@testing-library/react";
import Breadcrumbs from "./Breadcrumbs";

const nav = [{ href: "/owner", label: "Home", icon: "home" as const }, { href: "/owner/bookings", label: "Bookings", icon: "calendar" as const }, { href: "/providers?type=Boarding", label: "Boarding", icon: "boarding" as const }];

describe("Breadcrumbs", () => {
  it("shows just the role on the home page", () => {
    render(<Breadcrumbs role="Pet owner" nav={nav} path="/owner" />);
    expect(screen.getByText("Pet owner")).not.toHaveAttribute("href");
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
  it("adds the section for a nav page", () => {
    render(<Breadcrumbs role="Pet owner" nav={nav} path="/owner/bookings" />);
    expect(screen.getByRole("link", { name: "Pet owner" })).toHaveAttribute("href", "/owner");
    expect(screen.getByText("Bookings")).toHaveAttribute("aria-current", "page");
  });
  it("adds a details crumb for pages below a section, and matches query-style nav hrefs by path", () => {
    const { rerender } = render(<Breadcrumbs role="Pet owner" nav={nav} path="/owner/bookings/42" />);
    expect(screen.getByRole("link", { name: "Bookings" })).toHaveAttribute("href", "/owner/bookings");
    expect(screen.getByText("Details")).toHaveAttribute("aria-current", "page");
    rerender(<Breadcrumbs role="Pet owner" nav={nav} path="/providers" />);
    expect(screen.getByText("Boarding")).toBeInTheDocument();
  });
  it("falls back to the role for unknown paths", () => {
    render(<Breadcrumbs role="Pet owner" nav={nav} path="/elsewhere" />);
    expect(screen.getByText("Pet owner")).toBeInTheDocument();
  });
});
