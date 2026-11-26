import { render, screen } from "@testing-library/react";
import SocialLinkIcons from "./SocialLinkIcons";

describe("SocialLinkIcons", () => {
  it("renders an icon link per filled network, opening in a new tab", () => {
    render(<SocialLinkIcons name="City Vet" links={{ facebook: "https://facebook.com/cv", instagram: "https://instagram.com/cv", tiktok: "https://tiktok.com/@cv", website: "https://cv.lk" }} />);
    expect(screen.getAllByRole("link")).toHaveLength(4);
    const fb = screen.getByRole("link", { name: "City Vet on Facebook" });
    expect(fb).toHaveAttribute("href", "https://facebook.com/cv");
    expect(fb).toHaveAttribute("target", "_blank");
    expect(fb).toHaveAttribute("rel", expect.stringContaining("noopener"));
    expect(screen.getByRole("link", { name: "City Vet on TikTok" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "City Vet on Website" })).toBeInTheDocument();
  });
  it("skips blank networks", () => {
    render(<SocialLinkIcons links={{ facebook: "https://facebook.com/cv", instagram: "" }} />);
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Facebook" })).toBeInTheDocument();
  });
  it("renders nothing without links", () => {
    const { container } = render(<><SocialLinkIcons /><SocialLinkIcons links={{}} /></>);
    expect(container).toBeEmptyDOMElement();
  });
});
