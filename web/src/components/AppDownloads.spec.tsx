import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const site = vi.hoisted(() => ({ androidApp: "", iosApp: "" }));
vi.mock("@/lib/site", () => ({ SITE: site }));
import AppDownloads from "./AppDownloads";

beforeEach(() => { site.androidApp = ""; site.iosApp = ""; });

describe("AppDownloads", () => {
  it("says the app is coming soon while no store link is configured", async () => {
    render(<AppDownloads />);
    await userEvent.click(screen.getByRole("button", { name: "Download the Android app" }));
    expect(screen.getByRole("status")).toHaveTextContent("The Android app is coming soon.");
    await userEvent.click(screen.getByRole("button", { name: "Download the iOS app" }));
    expect(screen.getByRole("status")).toHaveTextContent("The iOS app is coming soon.");
  });
  it("links straight to the store once a URL is configured", () => {
    site.androidApp = "https://play.google.com/store/apps/details?id=lk.pawslk";
    render(<AppDownloads />);
    expect(screen.getByRole("link", { name: "Download the Android app" })).toHaveAttribute("href", site.androidApp);
    expect(screen.getByRole("button", { name: "Download the iOS app" })).toBeInTheDocument();
  });
});
