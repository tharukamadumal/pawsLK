import { act, render } from "@testing-library/react";
import ScrollProgress from "./ScrollProgress";

describe("ScrollProgress", () => {
  const set = (scrollHeight: number, scrollY: number) => {
    Object.defineProperty(document.documentElement, "scrollHeight", { value: scrollHeight, configurable: true });
    Object.defineProperty(window, "innerHeight", { value: 500, configurable: true });
    Object.defineProperty(window, "scrollY", { value: scrollY, configurable: true });
  };
  it("fills with the scroll position and clamps at 100%", () => {
    set(1500, 0);
    const { container } = render(<ScrollProgress />);
    const bar = container.firstElementChild!.firstElementChild as HTMLElement;
    expect(bar.style.width).toBe("0%");
    set(1500, 500);
    act(() => { window.dispatchEvent(new Event("scroll")); });
    expect(bar.style.width).toBe("50%");
    set(1500, 5000);
    act(() => { window.dispatchEvent(new Event("scroll")); });
    expect(bar.style.width).toBe("100%");
  });
  it("stays empty when the page doesn't scroll", () => {
    set(400, 0);
    const { container } = render(<ScrollProgress />);
    expect((container.firstElementChild!.firstElementChild as HTMLElement).style.width).toBe("0%");
  });
});
