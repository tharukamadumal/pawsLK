import { render, screen } from "@testing-library/react";
import { calls, routeFetch, trainer } from "@/test/helpers";
import { fetchMock, setup, teardown } from "@/test/page";
import { nav } from "@/test/setup";
import TrainerSearch from "./page";

beforeEach(setup); afterEach(teardown);

describe("Trainer search page", () => {
  it("lists trainers from the API and links trainers to registration", async () => {
    routeFetch(fetchMock, { "/trainers": [trainer({ id: "a", name: "A" }), trainer({ id: "b", name: "B" })] });
    render(<TrainerSearch />);
    expect(await screen.findByText("2 trainers found")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Are you a trainer/ })).toHaveAttribute("href", "/register?role=trainer");
  });
  it("passes URL filters to the API", async () => {
    nav.search = new URLSearchParams("q=colombo&kind=company&specialty=Agility&mode=Online");
    routeFetch(fetchMock, { "/trainers?q=colombo&kind=company&specialty=Agility&mode=Online": [trainer()] });
    render(<TrainerSearch />);
    expect(await screen.findByText("1 trainer found")).toBeInTheDocument();
    expect(calls(fetchMock)).toContain("GET /trainers?q=colombo&kind=company&specialty=Agility&mode=Online");
    expect(screen.getByLabelText("Trainer type")).toHaveValue("company");
    expect(screen.getByLabelText("Programme")).toHaveValue("Agility");
  });
  it("shows an empty state", async () => {
    routeFetch(fetchMock, { "/trainers": [] });
    render(<TrainerSearch />);
    expect(await screen.findByText(/No trainers match/)).toBeInTheDocument();
  });
});
