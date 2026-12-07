import { render, screen } from "@testing-library/react";
import { calls, provider, routeFetch } from "@/test/helpers";
import { fetchMock, setup, teardown } from "@/test/page";
import { nav } from "@/test/setup";
import Search from "./page";

beforeEach(setup); afterEach(teardown);

describe("Providers search page", () => {
  it("lists providers from the API", async () => {
    routeFetch(fetchMock, { "/providers": [provider({ id: "a", name: "A" }), provider({ id: "b", name: "B" })] });
    render(<Search />);
    expect(await screen.findByText("2 providers found")).toBeInTheDocument();
  });
  it("passes URL filters to the API", async () => {
    nav.search = new URLSearchParams("q=galle&type=Daycare&species=Dogs");
    routeFetch(fetchMock, { "/providers?q=galle&type=Daycare&species=Dogs": [provider()] });
    render(<Search />);
    expect(await screen.findByText("1 provider found")).toBeInTheDocument();
    expect(calls(fetchMock)).toContain("GET /providers?q=galle&type=Daycare&species=Dogs");
    expect(screen.getByPlaceholderText("City or name")).toHaveValue("galle");
  });
  it("shows an empty state", async () => {
    routeFetch(fetchMock, { "/providers": [] });
    render(<Search />);
    expect(await screen.findByText(/No providers match/)).toBeInTheDocument();
  });
});

describe("Providers search page states", () => {
  it("shows a skeleton while loading", () => {
    fetchMock.mockImplementation(() => new Promise(() => {}));
    render(<Search />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading providers…");
  });
  it("offers quick service chips and a way to clear filters when empty", async () => {
    nav.path = "/providers";
    nav.search = new URLSearchParams("type=Daycare");
    routeFetch(fetchMock, { "/providers?type=Daycare": [] });
    render(<Search />);
    expect(screen.getByRole("link", { name: "Boarding" })).toHaveAttribute("href", "/providers?type=Boarding");
    expect(await screen.findByText("No providers match")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Clear filters" })).toHaveAttribute("href", "/providers");
  });
});
