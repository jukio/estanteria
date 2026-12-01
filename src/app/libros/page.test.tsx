import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const getLibraryContext = vi.hoisted(() => vi.fn());
const getLibrary = vi.hoisted(() => vi.fn());
const redirect = vi.hoisted(() =>
  vi.fn((path: string) => {
    throw new Error(`REDIRECT:${path}`);
  }),
);

vi.mock("next/navigation", () => ({
  redirect,
  usePathname: () => "/libros",
  useRouter: () => ({ replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("./library-context", () => ({ getLibraryContext }));
vi.mock("./actions", () => ({
  addBookAction: vi.fn(),
  changeStatusAction: vi.fn(),
  deleteBookAction: vi.fn(),
  rateBookAction: vi.fn(),
}));
vi.mock("../auth/actions", () => ({ signOutAction: vi.fn() }));
vi.mock("@/application", async (original) => ({
  ...(await original<typeof import("@/application")>()),
  getLibrary,
}));

import LibrosPage from "./page";

const props = (params: Record<string, string> = {}) =>
  ({ searchParams: Promise.resolve(params) }) as unknown as Parameters<typeof LibrosPage>[0];

describe("LibrosPage", () => {
  beforeEach(() => {
    getLibraryContext.mockReset();
    getLibrary.mockReset();
  });

  it("redirects to /login without a verified session, before reading any data", async () => {
    getLibraryContext.mockResolvedValue(null);

    await expect(LibrosPage(props())).rejects.toThrow("REDIRECT:/login");
    expect(getLibrary).not.toHaveBeenCalled();
  });

  it("throws (error boundary) when the library cannot be loaded", async () => {
    getLibraryContext.mockResolvedValue({ user: { email: "a@b.c" }, repo: {} });
    getLibrary.mockResolvedValue({ ok: false, error: { message: "No se pudo cargar." } });

    await expect(LibrosPage(props())).rejects.toThrow("No se pudo cargar.");
  });

  it("loads the library with the parsed filter and renders the page", async () => {
    getLibraryContext.mockResolvedValue({ user: { email: "ana@example.com" }, repo: {} });
    getLibrary.mockResolvedValue({
      ok: true,
      value: {
        books: [],
        stats: {
          total: 0,
          byStatus: { pending: 0, reading: 0, read: 0 },
          averageRating: null,
          readThisYear: 0,
        },
      },
    });

    render(await LibrosPage(props({ estado: "read", q: " mar " })));

    expect(getLibrary.mock.calls[0]?.[2]).toEqual({ status: "read", query: "mar" });
    expect(screen.getByRole("heading", { level: 1, name: "Mi estantería" })).toBeInTheDocument();
  });
});
