import { act, render, screen } from "@testing-library/react";
import { Suspense } from "react";
import { fail, place, routeFetch } from "@/test/helpers";
import { fetchMock, setup, teardown } from "@/test/page";
import PlacePage from "./page";

beforeEach(setup); afterEach(teardown);
const view = () => act(async () => { render(<Suspense fallback="…"><PlacePage params={Promise.resolve({ id: "pl1" })} /></Suspense>); });

describe("Place detail page", () => {
  it("shows a clinic's details, services, photos, contact and map link", async () => {
    routeFetch(fetchMock, { "/places/pl1": place({ photos: ["/uploads/a.jpg", "/uploads/b.jpg"] }) });
    await view();
    expect(await screen.findByRole("heading", { name: "City Vet" })).toBeInTheDocument();
    expect(screen.getByText("Animal clinic")).toBeInTheDocument();
    expect(screen.getByText("Friendly clinic")).toBeInTheDocument();
    expect(screen.getByText("Services")).toBeInTheDocument();
    expect(screen.getByText("Vaccinations")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /City Vet photo 1 of 2/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "+94 11 234 5678" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Open in Google Maps/ })).toHaveAttribute("target", "_blank");
  });
  it("calls shop offerings items", async () => {
    routeFetch(fetchMock, { "/places/pl1": place({ kind: "shop", offerings: ["Dog food"] }) });
    await view();
    expect(await screen.findByText("Items")).toBeInTheDocument();
    expect(screen.getByText("Pet shop")).toBeInTheDocument();
  });
  it("handles missing description and offerings", async () => {
    routeFetch(fetchMock, { "/places/pl1": place({ about: "", offerings: [] }) });
    await view();
    expect(await screen.findByText("No description yet.")).toBeInTheDocument();
    expect(screen.getByText("Nothing listed yet.")).toBeInTheDocument();
  });
  it("shows not found for unknown or inactive places", async () => {
    routeFetch(fetchMock, { "/places/pl1": fail(404, "Place not found") });
    await view();
    expect(await screen.findByText("Place not found.")).toBeInTheDocument();
  });
});
