import { render } from "@testing-library/react";
import { ICONS, Icon } from "./icons";

describe("Icon", () => {
  it.each(Object.keys(ICONS) as (keyof typeof ICONS)[])("renders the %s icon as a decorative svg", (name) => {
    const { container } = render(<Icon name={name} />);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });
  it("accepts a custom size", () => {
    const { container } = render(<Icon name="home" className="h-8 w-8" />);
    expect(container.querySelector("svg")).toHaveClass("h-8");
  });
});
