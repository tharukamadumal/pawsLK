import { SERVICES } from "./services";

describe("SERVICES", () => {
  it("lists the five main services in display order", () => {
    expect(SERVICES.map((s) => s.label)).toEqual(["Pet Boarding", "Pet Daycare", "Pet Training", "Animal Clinic", "Pet Shops"]);
  });
  it("links each service to a search page", () => {
    expect(SERVICES.map((s) => s.href)).toEqual(["/providers?type=Boarding", "/providers?type=Daycare", "/trainers", "/places?kind=clinic", "/places?kind=shop"]);
  });
});
