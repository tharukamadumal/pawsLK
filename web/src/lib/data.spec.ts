import { MAX_PHOTOS, offeringsLabel, placeKindLabel, TRAINING_MODES, TRAINING_SPECIALTIES, money, speciesEmoji, statusLabel, trainerKindLabel, trainingStatusLabel } from "./data";

describe("data helpers", () => {
  it("money formats LKR with separators", () => expect(money(17500)).toBe("LKR 17,500"));
  it("speciesEmoji falls back to a paw", () => {
    expect(speciesEmoji("Dog")).toBe("🐕");
    expect(speciesEmoji("Parrot")).toBe("🐾");
  });
  it("statusLabel covers snake_case statuses", () => expect(statusLabel.checked_in).toBe("Checked in"));
  it("training labels cover every status and kind", () => {
    expect(trainingStatusLabel.requested).toBe("Requested");
    expect(Object.keys(trainingStatusLabel)).toHaveLength(5);
    expect(trainerKindLabel).toEqual({ individual: "Individual trainer", company: "Training company" });
  });
  it("offers programme and session type options", () => {
    expect(TRAINING_SPECIALTIES).toContain("Obedience");
    expect(TRAINING_MODES).toEqual(["At centre", "At your home", "Online"]);
  });
  it("place labels and the photo limit", () => {
    expect(placeKindLabel).toEqual({ clinic: "Animal clinic", shop: "Pet shop" });
    expect(offeringsLabel).toEqual({ clinic: "Services", shop: "Items" });
    expect(MAX_PHOTOS).toBe(6);
  });
});
