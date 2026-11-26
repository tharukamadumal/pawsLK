import { render, screen } from "@testing-library/react";
import { fail, provider, routeFetch } from "@/test/helpers";
import { fetchMock, setup, teardown } from "@/test/page";
import FeaturedProviders from "./FeaturedProviders";

beforeEach(setup); afterEach(teardown);

describe("FeaturedProviders", () => {
  it("shows the first N providers from the API", async () => {
    routeFetch(fetchMock, { "/providers": [provider({ id: "a", name: "A" }), provider({ id: "b", name: "B" }), provider({ id: "c", name: "C" }), provider({ id: "d", name: "D" })] });
    render(<FeaturedProviders />);
    expect(await screen.findByText("A")).toBeInTheDocument();
    expect(screen.getByText("C")).toBeInTheDocument();
    expect(screen.queryByText("D")).not.toBeInTheDocument();
  });
  it("shows an error message when the API fails", async () => {
    routeFetch(fetchMock, { "/providers": fail(500, "down") });
    render(<FeaturedProviders />);
    expect(await screen.findByText(/Couldn.t load providers/)).toBeInTheDocument();
  });
});
