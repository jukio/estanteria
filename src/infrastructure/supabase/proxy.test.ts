import { describe, expect, it } from "vitest";
import { getAuthRedirect } from "./proxy";

describe("getAuthRedirect", () => {
  it.each(["/libros", "/libros/anything"])("sends guests away from %s", (path) => {
    expect(getAuthRedirect(path, false)).toBe("/login");
  });

  it.each(["/login", "/registro"])("sends signed-in users away from %s", (path) => {
    expect(getAuthRedirect(path, true)).toBe("/libros");
  });

  it("lets everyone else through", () => {
    expect(getAuthRedirect("/", false)).toBeNull();
    expect(getAuthRedirect("/", true)).toBeNull();
    expect(getAuthRedirect("/login", false)).toBeNull();
    expect(getAuthRedirect("/libros", true)).toBeNull();
    expect(getAuthRedirect("/librosx", false)).toBeNull();
  });
});
