import { render, screen } from "@testing-library/react";
import SocialIcons from "./SocialIcons";

describe("SocialIcons", () => {
  it("links to WatchMyPaws on Facebook and Instagram in a new tab", () => {
    render(<SocialIcons />);
    const fb = screen.getByRole("link", { name: "WatchMyPaws on Facebook" });
    const ig = screen.getByRole("link", { name: "WatchMyPaws on Instagram" });
    expect(fb.getAttribute("href")).toMatch(/facebook\.com/);
    expect(ig.getAttribute("href")).toMatch(/instagram\.com/);
    expect(fb).toHaveAttribute("target", "_blank");
    expect(fb).toHaveAttribute("rel", expect.stringContaining("noopener"));
  });
});
