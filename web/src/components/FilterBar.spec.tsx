import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { nav } from "@/test/setup";
import FilterBar, { type FilterField } from "./FilterBar";

const fields: FilterField[] = [
  { kind: "search", name: "q", label: "City or name", placeholder: "City or name" },
  { kind: "select", name: "kind", label: "Kind", options: [{ value: "clinic", label: "Clinics" }, "Shops"], anyLabel: "Any kind" },
  { kind: "chips", name: "type", label: "Service", options: ["Boarding", "Daycare"], anyLabel: "All services" },
  { kind: "toggle", name: "open", label: "Open now" },
];

describe("FilterBar", () => {
  it("submits the typed search into the URL, trimming blanks", async () => {
    nav.path = "/providers";
    render(<FilterBar fields={fields} />);
    await userEvent.type(screen.getByRole("textbox", { name: "City or name" }), " galle ");
    await userEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(nav.push).toHaveBeenCalledWith("/providers?q=galle");
  });
  it("goes to the bare path when nothing is set", async () => {
    nav.path = "/providers";
    render(<FilterBar fields={fields} submitLabel="Filter" />);
    await userEvent.click(screen.getByRole("button", { name: "Filter" }));
    expect(nav.push).toHaveBeenCalledWith("/providers");
  });
  it("applies a select straight away and keeps the chosen chip", async () => {
    nav.path = "/places";
    nav.search = new URLSearchParams("type=Daycare");
    render(<FilterBar fields={fields} />);
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Kind" }), "Shops");
    expect(nav.push).toHaveBeenCalledWith("/places?kind=Shops&type=Daycare");
  });
  it("applies the toggle immediately", async () => {
    nav.path = "/places";
    render(<FilterBar fields={fields} />);
    await userEvent.click(screen.getByRole("checkbox", { name: "Open now" }));
    expect(nav.push).toHaveBeenCalledWith("/places?open=1");
  });
  it("renders chips as links that set or clear the filter", () => {
    nav.path = "/providers";
    nav.search = new URLSearchParams("q=x&type=Daycare");
    render(<FilterBar fields={fields} />);
    const nav_ = screen.getByRole("navigation", { name: "Service" });
    expect(nav_.querySelector("a[aria-current='true']")).toHaveTextContent("Daycare");
    expect(screen.getByRole("link", { name: "Boarding" })).toHaveAttribute("href", "/providers?q=x&type=Boarding");
    expect(screen.getByRole("link", { name: "All services" })).toHaveAttribute("href", "/providers?q=x");
  });
  it("lists active filters with remove links and a clear-all link", () => {
    nav.path = "/places";
    nav.search = new URLSearchParams("q=kandy&kind=clinic&open=1&type=Daycare");
    render(<FilterBar fields={fields} />);
    expect(screen.getByRole("link", { name: "Remove filter “kandy”" })).toHaveAttribute("href", "/places?kind=clinic&open=1&type=Daycare");
    expect(screen.getByRole("link", { name: "Remove filter Clinics" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Remove filter Open now" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Remove filter Daycare" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Clear all" })).toHaveAttribute("href", "/places");
  });
  it("shows no active-filter row when nothing is set, and falls back to the raw value for unknown options", () => {
    nav.path = "/places";
    const { rerender } = render(<FilterBar fields={fields} />);
    expect(screen.queryByText("Clear all")).not.toBeInTheDocument();
    nav.search = new URLSearchParams("kind=weird");
    rerender(<FilterBar fields={[...fields]} />);
    expect(screen.getByRole("link", { name: "Remove filter weird" })).toBeInTheDocument();
  });
});
