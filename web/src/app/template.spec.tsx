import { render, screen } from "@testing-library/react";
import Template from "./template";

describe("Template", () => {
  it("fades each page in", () => {
    render(<Template><p>page</p></Template>);
    expect(screen.getByText("page").parentElement).toHaveClass("animate-fade-in");
  });
});
