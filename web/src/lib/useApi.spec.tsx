import { renderHook, waitFor } from "@testing-library/react";
import { useApi } from "./useApi";

import { reply } from "@/test/helpers";

const fetchMock = vi.fn();
beforeEach(() => { fetchMock.mockReset(); vi.stubGlobal("fetch", fetchMock); });
afterEach(() => vi.unstubAllGlobals());

describe("useApi", () => {
  it("loads data", async () => {
    fetchMock.mockResolvedValue(reply(200, [1, 2]));
    const { result } = renderHook(() => useApi<number[]>("/x"));
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.data).toEqual([1, 2]));
    expect(result.current.loading).toBe(false);
  });
  it("exposes errors", async () => {
    fetchMock.mockResolvedValue(reply(500, { message: "boom" }));
    const { result } = renderHook(() => useApi("/x"));
    await waitFor(() => expect(result.current.error).toBe("boom"));
  });
  it("skips the request when path is null", async () => {
    const { result } = renderHook(() => useApi(null));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("refetches on reload", async () => {
    fetchMock.mockResolvedValueOnce(reply(200, "a")).mockResolvedValueOnce(reply(200, "b"));
    const { result } = renderHook(() => useApi<string>("/x"));
    await waitFor(() => expect(result.current.data).toBe("a"));
    await result.current.reload();
    await waitFor(() => expect(result.current.data).toBe("b"));
  });
  it("refetches when the path changes", async () => {
    fetchMock.mockResolvedValue(reply(200, "ok"));
    const { rerender } = renderHook(({ p }) => useApi(p), { initialProps: { p: "/a" } });
    await waitFor(() => expect(fetchMock.mock.calls.map((c) => c[0]).some((u: string) => u.endsWith("/a"))).toBe(true));
    rerender({ p: "/b" });
    await waitFor(() => expect(fetchMock.mock.calls.map((c) => c[0]).some((u: string) => u.endsWith("/b"))).toBe(true));
  });
});
