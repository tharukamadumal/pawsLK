/** Common setup for page/component specs: stubbed fetch + mocked useAuth. */
import { authState } from "./helpers";

export const fetchMock = vi.fn();
export const auth = { current: authState("owner") as ReturnType<typeof authState> };

export function setup() {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  auth.current = authState("owner");
}
export const teardown = () => vi.unstubAllGlobals();
