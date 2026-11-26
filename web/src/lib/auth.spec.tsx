import { act, renderHook, waitFor } from "@testing-library/react";
import { UNAUTHORIZED_EVENT, getToken, setToken } from "./api";
import { AuthProvider, homeFor, useAuth } from "./auth";

import { reply } from "@/test/helpers";

const fetchMock = vi.fn();
beforeEach(() => { fetchMock.mockReset(); vi.stubGlobal("fetch", fetchMock); });
afterEach(() => vi.unstubAllGlobals());
const urls = () => fetchMock.mock.calls.map((c) => c[0] as string);

const wrapper = ({ children }: { children: React.ReactNode }) => <AuthProvider>{children}</AuthProvider>;
const session = (role: string) => ({ accessToken: "tok", user: { id: "u1", name: "Sam", email: "s@x.com", role } });

describe("AuthProvider", () => {
  it("is ready and signed out without a token", async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.ready).toBe(true));
    expect(result.current.user).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("restores the session from a stored token", async () => {
    setToken("tok");
    fetchMock.mockResolvedValue(reply(200, { id: "u1", name: "Sam", email: "s@x.com", role: "provider" }));
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.user?.role).toBe("provider"));
    expect(urls()[0]).toMatch(/\/auth\/me$/);
  });
  it("drops a stale token", async () => {
    setToken("stale");
    fetchMock.mockResolvedValue(reply(401, { message: "Unauthorized" }));
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.ready).toBe(true));
    expect(result.current.user).toBeNull();
    expect(getToken()).toBeNull();
  });

  describe("login", () => {
    it("stores the token and user", async () => {
      fetchMock.mockResolvedValue(reply(200, session("owner")));
      const { result } = renderHook(() => useAuth(), { wrapper });
      await waitFor(() => expect(result.current.ready).toBe(true));
      await act(() => result.current.login("s@x.com", "pw", "owner"));
      expect(urls()[0]).toMatch(/\/auth\/login$/);
      expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ email: "s@x.com", password: "pw" });
      expect(getToken()).toBe("tok");
      expect(result.current.user?.role).toBe("owner");
    });
    it("rejects an account used on the wrong tab, without keeping the session", async () => {
      fetchMock.mockResolvedValue(reply(200, session("owner")));
      const { result } = renderHook(() => useAuth(), { wrapper });
      await waitFor(() => expect(result.current.ready).toBe(true));
      await expect(act(() => result.current.login("s@x.com", "pw", "provider"))).rejects.toThrow("pet owner account");
      expect(getToken()).toBeNull();
      expect(result.current.user).toBeNull();
    });
    it("accepts any role when none is expected", async () => {
      fetchMock.mockResolvedValue(reply(200, session("admin")));
      const { result } = renderHook(() => useAuth(), { wrapper });
      await waitFor(() => expect(result.current.ready).toBe(true));
      await act(() => result.current.login("a@x.com", "pw"));
      expect(result.current.user?.role).toBe("admin");
    });
  });

  it("register posts the form and signs in", async () => {
    fetchMock.mockResolvedValue(reply(200, session("provider")));
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.ready).toBe(true));
    await act(() => result.current.register({ role: "provider", name: "R", email: "r@x.com", password: "password1", acceptTos: true }));
    expect(urls()[0]).toMatch(/\/auth\/register$/);
    expect(result.current.user?.role).toBe("provider");
  });
  it("login on the wrong tab names the pet trainer account type", async () => {
    fetchMock.mockResolvedValue(reply(200, session("trainer")));
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.ready).toBe(true));
    await expect(act(() => result.current.login("t@x.com", "pw", "owner"))).rejects.toThrow("pet trainer account");
  });
  it("login on the wrong tab names the clinic / shop account type", async () => {
    fetchMock.mockResolvedValue(reply(200, session("business")));
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.ready).toBe(true));
    await expect(act(() => result.current.login("b@x.com", "pw", "owner"))).rejects.toThrow("clinic / shop account");
  });
  it("guest starts a read-only session", async () => {
    fetchMock.mockResolvedValue(reply(200, session("guest")));
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.ready).toBe(true));
    await act(() => result.current.guest());
    expect(urls()[0]).toMatch(/\/auth\/guest$/);
    expect(result.current.readOnly).toBe(true);
  });
  it("logout clears the token and user", async () => {
    fetchMock.mockResolvedValue(reply(200, session("owner")));
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.ready).toBe(true));
    await act(() => result.current.login("s@x.com", "pw"));
    act(() => result.current.logout());
    expect(result.current.user).toBeNull();
    expect(getToken()).toBeNull();
  });
  it("signs out when the API reports an expired session", async () => {
    fetchMock.mockResolvedValue(reply(200, session("owner")));
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.ready).toBe(true));
    await act(() => result.current.login("s@x.com", "pw"));
    act(() => { window.dispatchEvent(new Event(UNAUTHORIZED_EVENT)); });
    expect(result.current.user).toBeNull();
  });
});

describe("helpers", () => {
  it("homeFor maps roles to their area", () => {
    expect([homeFor("owner"), homeFor("guest"), homeFor("provider"), homeFor("trainer"), homeFor("business"), homeFor("admin")]).toEqual(["/owner", "/owner", "/provider", "/trainer", "/business", "/admin"]);
  });
  it("useAuth throws outside the provider", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => renderHook(() => useAuth())).toThrow("inside <AuthProvider>");
  });
});
