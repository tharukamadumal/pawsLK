import { render, screen } from "@testing-library/react";
import { fail, routeFetch, trainer } from "@/test/helpers";
import { fetchMock, setup, teardown } from "@/test/page";
import FeaturedTrainers from "./FeaturedTrainers";

beforeEach(setup); afterEach(teardown);

describe("FeaturedTrainers", () => {
  it("shows the first N trainers", async () => {
    routeFetch(fetchMock, { "/trainers": [1, 2, 3, 4].map((n) => trainer({ id: `t${n}`, name: `Trainer ${n}` })) });
    render(<FeaturedTrainers />);
    expect(await screen.findByText("Trainer 1")).toBeInTheDocument();
    expect(screen.getByText("Trainer 3")).toBeInTheDocument();
    expect(screen.queryByText("Trainer 4")).not.toBeInTheDocument();
  });
  it("shows an error when the API fails", async () => {
    routeFetch(fetchMock, { "/trainers": fail(500, "down") });
    render(<FeaturedTrainers />);
    expect(await screen.findByText(/Couldn.t load trainers/)).toBeInTheDocument();
  });
});
